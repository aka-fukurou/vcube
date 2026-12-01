#!/usr/bin/env node
// Expands the compact raw Figma dumps in src/figma/raw/ into the committed snapshot:
//   src/figma/variables.json, src/figma/styles.json, src/figma/meta.json
//
// The raw files are produced by running scripts/figma-snapshot.plugin.js.txt through the Figma
// MCP `use_figma` tool (read-only). Figma cannot be queried from plain Node without a REST
// token, so this two-step flow keeps the repo reproducible from the Figma file itself.
//
// Usage: node scripts/snapshot.mjs [--keep-timestamp]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const rawDir = join(root, 'src/figma/raw');
const outDir = join(root, 'src/figma');
const read = (f) => JSON.parse(readFileSync(join(rawDir, f), 'utf8'));

const collections = read('collections.json');
const rawByCol = new Map();
for (const f of ['primitives.json', 'semantic.json', 'component.json']) {
  const d = read(f);
  rawByCol.set(d.col, d);
}
for (const d of read('small.json')) rawByCol.set(d.col, d);

const TYPE = { C: 'COLOR', FL: 'FLOAT', ST: 'STRING', BO: 'BOOLEAN' };
const decodeValue = (v) => (typeof v === 'string' && v.startsWith('@') ? { alias: v.slice(1) } : v);

const out = [];
const counts = {};
for (const col of collections.cols) {
  const raw = rawByCol.get(col.name);
  if (!raw) throw new Error(`Missing raw dump for collection ${col.name}`);
  if (raw.id !== col.id) throw new Error(`Collection id mismatch for ${col.name}`);
  const variables = raw.rows.map((r) => {
    const [id, name, t, scopes, vals, hidden, description, codeSyntaxJson] = r;
    if (vals.length !== col.modes.length) throw new Error(`Mode count mismatch for ${name}`);
    const valuesByMode = {};
    col.modes.forEach((m, i) => (valuesByMode[m.name] = decodeValue(vals[i])));
    return {
      id: `VariableID:${id}`,
      name,
      resolvedType: TYPE[t],
      scopes,
      codeSyntax: codeSyntaxJson
        ? JSON.parse(codeSyntaxJson)
        : { WEB: `var(--vc-${name.replace(/\//g, '-')})` },
      description,
      hiddenFromPublishing: hidden === 1,
      valuesByMode,
    };
  });
  counts[col.name] = variables.length;
  out.push({
    id: col.id,
    name: col.name,
    hiddenFromPublishing: col.hiddenFromPublishing,
    modes: col.modes.map((m) => ({
      id: m.modeId,
      name: m.name,
      default: m.modeId === col.defaultModeId,
    })),
    variables,
  });
}
writeFileSync(join(outDir, 'variables.json'), JSON.stringify({ collections: out }, null, 2) + '\n');

// ---- styles ----
const rawStyles = read('styles.json');
const WEIGHT = {
  Thin: 100,
  'Extra Light': 200,
  Light: 300,
  Regular: 400,
  Medium: 500,
  'Semi Bold': 600,
  Bold: 700,
  'Extra Bold': 800,
  Black: 900,
};
const to255 = (c) => Math.round(c * 255);
const round = (n, p = 4) => Math.round(n * 10 ** p) / 10 ** p;
const textStyles = rawStyles.texts.map((s) => {
  if (!(s.fontStyle in WEIGHT)) throw new Error(`Unknown font style ${s.fontStyle}`);
  const bv = s.boundVariables ?? {};
  const bound = {};
  for (const [k, arr] of Object.entries(bv)) bound[k] = arr[0];
  return {
    id: s.id,
    name: s.name,
    description: s.description,
    fontFamily: s.fontFamily,
    fontStyle: s.fontStyle,
    fontWeight: WEIGHT[s.fontStyle],
    fontSize: s.fontSize,
    lineHeight: s.lineHeight.unit === 'PIXELS' ? s.lineHeight.value : s.lineHeight,
    letterSpacing: s.letterSpacing,
    textCase: s.textCase,
    textDecoration: s.textDecoration,
    boundVariables: bound,
  };
});
const effectStyles = rawStyles.effects.map((s) => ({
  id: s.id,
  name: s.name,
  description: s.description,
  effects: s.effects.map((e) => ({
    type: e.type,
    color: { r: to255(e.color.r), g: to255(e.color.g), b: to255(e.color.b), a: round(e.color.a) },
    offset: e.offset,
    radius: e.radius,
    spread: e.spread,
    visible: e.visible,
    boundVariables: e.bound ?? {},
  })),
}));
writeFileSync(
  join(outDir, 'styles.json'),
  JSON.stringify({ textStyles, effectStyles }, null, 2) + '\n',
);

// ---- meta ----
const metaPath = join(outDir, 'meta.json');
let snapshotAt = new Date().toISOString();
if (process.argv.includes('--keep-timestamp') && existsSync(metaPath)) {
  snapshotAt = JSON.parse(readFileSync(metaPath, 'utf8')).snapshotAt;
}
const meta = {
  fileKey: collections.fileKey,
  fileName: collections.file,
  snapshotAt,
  counts: {
    ...counts,
    total: Object.values(counts).reduce((a, b) => a + b, 0),
    textStyles: textStyles.length,
    effectStyles: effectStyles.length,
  },
};
writeFileSync(metaPath, JSON.stringify(meta, null, 2) + '\n');
console.log('snapshot written', meta.counts);
