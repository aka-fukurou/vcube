#!/usr/bin/env node
/**
 * Figma ↔ code parity check for VCube tokens.
 *
 * Prints a canonical checksum of every Figma variable implied by packages/ui/tokens/*.json
 * (collections Primitives, Brand, Semantic, Density, Responsive, Input, Component; typography is Figma text styles
 * and is excluded).
 * Run the matching snippet in docs/figma-sync.md inside the V2 Figma file (Plugin API / Figma MCP
 * `use_figma`, read-only). Equal count + hash = Figma and code hold identical tokens.
 *
 * Baseline after the Density & Responsive pilot (1 Dec 2026): see docs/figma-sync.md. Before it: 357, 0x79cc39f7.
 */
import { loadTokens, BRANDS, APPEARANCES, DIMENSIONS, DIMENSION_NAMES } from './build-tokens.mjs';

const t = loadTokens();
const ALIAS = /^\{([^}]+)\}$/;
const fig = (p) => p.replace(/\./g, '/');
const val = (tok) => {
  const m = typeof tok.value === 'string' && tok.value.match(ALIAS);
  if (m) return '@' + fig(m[1]);
  if (tok.type === 'color') return String(tok.value).toUpperCase();
  if (tok.type === 'dimension') return String(parseFloat(tok.value));
  return String(tok.value);
};
const MODE = { vcube: 'VCube', custom: 'Custom', light: 'Light', dark: 'Dark' };
const lines = [];
for (const [p, tok] of t.primitive) lines.push(`Primitives|${fig(p)}|Value=${val(tok)}`);
for (const p of t.brand.vcube.keys()) lines.push(`Brand|${fig(p)}|` + BRANDS.map((b) => [MODE[b], val(t.brand[b].get(p))]).sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([m, v]) => `${m}=${v}`).join(';'));
for (const p of t.semantic.light.keys()) lines.push(`Semantic|${fig(p)}|` + APPEARANCES.map((a) => [MODE[a], val(t.semantic[a].get(p))]).sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([m, v]) => `${m}=${v}`).join(';'));
for (const d of DIMENSION_NAMES) {
  const { modes, label, figma } = DIMENSIONS[d];
  for (const p of t[d][modes[0]].keys()) lines.push(`${figma}|${fig(p)}|` + modes.map((m) => [label[m], val(t[d][m].get(p))]).sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([m, v]) => `${m}=${v}`).join(';'));
}
for (const [p, tok] of t.component) lines.push(`Component|${fig(p)}|Value=${val(tok)}`);
lines.sort();
const s = lines.join('\n');
let h = 0x811c9dc5;
for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
console.log(JSON.stringify({ count: lines.length, fnv: '0x' + h.toString(16), len: s.length }));
