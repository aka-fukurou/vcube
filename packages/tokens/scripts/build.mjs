#!/usr/bin/env node
/**
 * VCube token build: Figma snapshot (src/figma/*.json) -> dist/tokens.css + dist/tokens.json.
 *
 * Why a plain Node script instead of Style Dictionary 5: SD resolves or preserves aliases one
 * token at a time and emits one flat file per platform. The required output needs the whole
 * alias graph: every token that (transitively) aliases a mode-dependent token must be
 * re-declared in every mode scope that can change it (see "cascade pitfall" below), and the
 * mode scopes are attribute/media selectors rather than SD "themes". Expressing that as an SD
 * format would mean re-implementing the graph walk inside a formatter, so the script owns it
 * and SD is not imported (it stays a devDependency for future per-platform outputs).
 *
 * Cascade pitfall: `--a: var(--b)` is computed where it is declared and descendants inherit
 * the COMPUTED value. A nested scope that only redefines `--b` therefore leaves `--a` stale.
 * We compute, for each token, the set of mode axes it depends on (its own collection axis if
 * its values differ across modes, plus the axes of every alias target, transitively) and
 * re-declare the token inside the scope selector of every mode of every such axis.
 *
 * Two axes can interact (Semantic/theme tokens alias Brand/brand tokens). A token that varies
 * by axis O and is re-declared in a scope of axis A needs the effective O mode there, which
 * pure CSS can only see through combined selectors:
 *   [A-scope][O-scope]            same element
 *   [O-scope] [A-scope]:not([data-vc-O])   O-scope on an ancestor, none on the element itself
 * Limitation: alternating O scopes between an O ancestor and the A scope (dark > light > custom
 * brand) resolve by selector order, not nearest ancestor. Documented in the build report;
 * not representable without container style queries.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));
const { collections } = readJson('src/figma/variables.json');
const { textStyles, effectStyles } = readJson('src/figma/styles.json');
const meta = readJson('src/figma/meta.json');

// ---------------------------------------------------------------- axes
const AXIS_BY_COLLECTION = {
  Brand: { key: 'brand', attr: 'data-vc-brand' },
  Semantic: { key: 'theme', attr: 'data-vc-theme' },
  Density: { key: 'density', attr: 'data-vc-density' },
  Responsive: { key: 'viewport', attr: 'data-vc-viewport' },
  Input: { key: 'input', attr: 'data-vc-input' },
};
const MEDIA = {
  viewport: { mobile: '(max-width: 767px)', tablet: '(min-width: 768px) and (max-width: 1199px)' },
  input: { touch: '(pointer: coarse)' },
};
const AXIS_ORDER = ['brand', 'theme', 'density', 'viewport', 'input'];
const axes = {}; // key -> { key, attr, modes:[{name,value,default}], defaultMode }
for (const c of collections) {
  const a = AXIS_BY_COLLECTION[c.name];
  if (!a) {
    if (c.modes.length !== 1)
      throw new Error(`Collection ${c.name} has ${c.modes.length} modes but no axis mapping`);
    continue;
  }
  axes[a.key] = {
    ...a,
    collection: c.name,
    modes: c.modes.map((m) => ({ name: m.name, value: m.name.toLowerCase(), default: m.default })),
  };
  axes[a.key].defaultMode = axes[a.key].modes.find((m) => m.default).name;
}
const sel = (axisKey, modeName) => `[${axes[axisKey].attr}="${modeName.toLowerCase()}"]`;

// ---------------------------------------------------------------- variables
const cssName = (n) => `--vc-${n.replace(/\//g, '-')}`;
const vars = new Map(); // name -> { ...variable, collection, axis }
const order = [];
for (const c of collections) {
  const axis = AXIS_BY_COLLECTION[c.name]?.key ?? null;
  for (const v of c.variables) {
    if (vars.has(v.name)) throw new Error(`Duplicate variable ${v.name}`);
    if (v.codeSyntax.WEB !== `var(${cssName(v.name)})`) {
      throw new Error(
        `codeSyntax.WEB of ${v.name} (${v.codeSyntax.WEB}) differs from the derived name`,
      );
    }
    vars.set(v.name, { ...v, collection: c.name, axis, modeNames: c.modes.map((m) => m.name) });
    order.push(v.name);
  }
}
const isAlias = (x) => x !== null && typeof x === 'object' && 'alias' in x;
const defaultModeOf = (v) => (v.axis ? axes[v.axis].defaultMode : v.modeNames[0]);

// Unit rules: FLOAT -> px, except FONT_WEIGHT scope (unitless) and responsive/grid/columns.
const UNITLESS = (v) => v.scopes.includes('FONT_WEIGHT') || v.name === 'responsive/grid/columns';
const literalCss = (v, val) => {
  if (v.resolvedType === 'FLOAT') return UNITLESS(v) ? String(val) : `${val}px`;
  if (v.resolvedType === 'STRING') return /^[A-Za-z0-9_-]+$/.test(val) ? val : `"${val}"`;
  return String(val); // COLOR: hex
};
const valueCss = (v, modeName) => {
  const val = v.valuesByMode[modeName];
  if (val === undefined) throw new Error(`No value for ${v.name} in mode ${modeName}`);
  return isAlias(val) ? `var(${cssName(val.alias)})` : literalCss(v, val);
};

// ---------------------------------------------------------------- tokens (variables + derived)
// A token is { css, kind, refs:[variable names], ownAxis, values: modeName -> css string, label }
const tokens = [];
const tokenByCss = new Map();
const addToken = (t) => {
  if (tokenByCss.has(t.css)) throw new Error(`Duplicate css name ${t.css}`);
  tokenByCss.set(t.css, t);
  tokens.push(t);
};

const sameValue = (a, b) => JSON.stringify(a) === JSON.stringify(b);
for (const name of order) {
  const v = vars.get(name);
  const modeValues = v.modeNames.map((m) => v.valuesByMode[m]);
  const varies = v.axis && modeValues.some((x) => !sameValue(x, modeValues[0]));
  const refs = [...new Set(modeValues.filter(isAlias).map((x) => x.alias))];
  for (const r of refs) if (!vars.has(r)) throw new Error(`${name} aliases unknown variable ${r}`);
  const values = {};
  for (const m of v.modeNames) values[m] = valueCss(v, m);
  addToken({
    css: cssName(name),
    kind: 'variable',
    label: name,
    refs,
    ownAxis: varies ? v.axis : null,
    defaultMode: defaultModeOf(v),
    values,
    group: v.collection,
  });
}

// Effect styles -> box-shadow tokens. Bound colours become var() references.
const rgba = (c) => {
  const a = Math.round(c.a * 100) / 100;
  return `rgba(${c.r}, ${c.g}, ${c.b}, ${a})`;
};
const px = (n) => (n === 0 ? '0' : `${n}px`);
const effectTokens = [];
for (const s of effectStyles) {
  const [group, nm] = s.name.split('/');
  if (group === 'Elevation') {
    const shadows = s.effects.filter((e) => e.visible && e.type === 'DROP_SHADOW');
    if (shadows.some((e) => Object.keys(e.boundVariables).length))
      throw new Error(`${s.name}: bound colours not expected`);
    effectTokens.push({
      css: `--vc-elevation-${nm.toLowerCase()}`,
      label: s.name,
      refs: [],
      value: shadows
        .map(
          (e) =>
            `${px(e.offset.x)} ${px(e.offset.y)} ${px(e.radius)} ${px(e.spread)} ${rgba(e.color)}`,
        )
        .join(', '),
    });
  } else if (s.name === 'Focus/Ring') {
    // Figma stores two spread-only shadows: spread 2 (gap, colour bound to color/surface/default)
    // and spread 4 (ring, colour bound to color/focus/ring). CSS paints the first shadow on top,
    // so emit ascending spread: the gap covers the inner 2px, the ring shows as the outer 2px.
    const parts = [...s.effects]
      .sort((a, b) => a.spread - b.spread)
      .map((e) => {
        const bound = e.boundVariables.color;
        if (!bound) throw new Error('Focus/Ring effect colour must be bound to a variable');
        if (!vars.has(bound)) throw new Error(`Focus/Ring bound to unknown variable ${bound}`);
        return { spread: e.spread, bound };
      });
    effectTokens.push({
      css: '--vc-focus-ring-shadow',
      label: s.name,
      refs: parts.map((p) => p.bound),
      value: parts.map((p) => `0 0 0 ${p.spread}px var(${cssName(p.bound)})`).join(', '),
    });
  } else throw new Error(`Unhandled effect style ${s.name}`);
}
for (const t of effectTokens) {
  addToken({
    css: t.css,
    kind: 'effect',
    label: t.label,
    refs: t.refs,
    ownAxis: null,
    defaultMode: null,
    values: { _: t.value },
    group: 'Effect styles',
  });
}

// Text styles -> five (plus decoration) tokens each.
const kebab = (s) => s.toLowerCase().replace(/[\s/]+/g, '-');
const FALLBACK_FONTS = 'system-ui, sans-serif';
for (const s of textStyles) {
  const base = `--vc-text-${kebab(s.name)}`;
  const b = s.boundVariables;
  const ref = (key, literal) =>
    b[key] ? { v: `var(${cssName(b[key])})`, refs: [b[key]] } : { v: literal, refs: [] };
  const fam = /^[A-Za-z0-9_-]+$/.test(s.fontFamily) ? s.fontFamily : `"${s.fontFamily}"`;
  const ls =
    s.letterSpacing.unit === 'PERCENT'
      ? s.letterSpacing.value === 0
        ? '0'
        : `${s.letterSpacing.value / 100}em`
      : `${s.letterSpacing.value}px`;
  const lh =
    typeof s.lineHeight === 'number'
      ? `${s.lineHeight}px`
      : (() => {
          throw new Error(`${s.name}: non-pixel line height`);
        })();
  const props = [
    ['font-family', { v: `${fam}, ${FALLBACK_FONTS}`, refs: [] }],
    ['font-size', ref('fontSize', `${s.fontSize}px`)],
    ['line-height', ref('lineHeight', lh)],
    ['font-weight', ref('fontWeight', String(s.fontWeight))],
    ['letter-spacing', { v: ls, refs: [] }],
    [
      'text-decoration',
      {
        v:
          s.textDecoration === 'UNDERLINE'
            ? 'underline'
            : s.textDecoration === 'STRIKETHROUGH'
              ? 'line-through'
              : 'none',
        refs: [],
      },
    ],
  ];
  for (const [p, { v, refs }] of props) {
    addToken({
      css: `${base}-${p}`,
      kind: 'text',
      label: `${s.name} ${p}`,
      refs,
      ownAxis: null,
      defaultMode: null,
      values: { _: v },
      group: 'Text styles',
    });
  }
}

// ---------------------------------------------------------------- dependency analysis
const varDeps = new Map(); // variable name -> Set(axis keys)
const depsOfVar = (name, stack = []) => {
  if (varDeps.has(name)) return varDeps.get(name);
  if (stack.includes(name)) throw new Error(`Alias cycle: ${[...stack, name].join(' -> ')}`);
  const t = tokenByCss.get(cssName(name));
  const set = new Set();
  if (t.ownAxis) set.add(t.ownAxis);
  for (const r of t.refs) for (const a of depsOfVar(r, [...stack, name])) set.add(a);
  varDeps.set(name, set);
  return set;
};
const depsOf = (t) => {
  const set = new Set();
  if (t.ownAxis) set.add(t.ownAxis);
  for (const r of t.refs) for (const a of depsOfVar(r)) set.add(a);
  return set;
};
for (const t of tokens) t.deps = depsOf(t);
const valueIn = (t, modeName) => t.values[modeName ?? t.defaultMode ?? '_'];

// ---------------------------------------------------------------- CSS generation
const blocks = []; // { selector, media?, decls: Map(css -> value), comment? }
const blockIndex = new Map();
const getBlock = (selector, media = null, comment = null) => {
  const key = `${media ?? ''}||${selector}`;
  if (!blockIndex.has(key)) {
    const b = { selector, media, decls: new Map(), comment };
    blockIndex.set(key, b);
    blocks.push(b);
  }
  return blockIndex.get(key);
};

// :root = all default modes, grouped by source for readability.
const rootBlock = getBlock(':root');
for (const t of tokens) rootBlock.decls.set(t.css, valueIn(t));
const rootGroups = [...new Set(tokens.map((t) => t.group))];

// Scope blocks per axis / mode. Media blocks first so explicit attributes (later) override them.
const emitScope = (selector, media, axisKey, modeName) => {
  const blk = getBlock(selector, media);
  for (const t of tokens) {
    if (!t.deps.has(axisKey)) continue;
    if (t.ownAxis === axisKey) blk.decls.set(t.css, valueIn(t, modeName));
    else {
      if (media && t.ownAxis)
        throw new Error(
          `${t.css} varies on ${t.ownAxis}; cannot be re-declared in @media for ${axisKey}`,
        );
      blk.decls.set(t.css, valueIn(t)); // own axis (if any) at its default; combos below fix other modes
    }
  }
};
for (const [axisKey, byMode] of Object.entries(MEDIA)) {
  for (const [modeValue, query] of Object.entries(byMode)) {
    const m = axes[axisKey].modes.find((x) => x.value === modeValue);
    if (!m) throw new Error(`Media mode ${modeValue} not found on axis ${axisKey}`);
    emitScope(':root', query, axisKey, m.name);
  }
}
for (const axisKey of AXIS_ORDER) {
  for (const m of axes[axisKey].modes) emitScope(sel(axisKey, m.name), null, axisKey, m.name);
}
// Combined selectors for tokens that vary on axis O and depend on a different axis A.
const comboBlocks = [];
for (const A of AXIS_ORDER) {
  for (const am of axes[A].modes) {
    for (const t of tokens) {
      if (!t.ownAxis || t.ownAxis === A || !t.deps.has(A)) continue;
      const O = t.ownAxis;
      for (const om of axes[O].modes) {
        if (om.default) continue;
        const sA = sel(A, am.name),
          sO = sel(O, om.name);
        const selector = `${sA}${sO},\n${sO} ${sA}:not([${axes[O].attr}])`;
        const blk = getBlock(selector, null);
        blk.decls.set(t.css, valueIn(t, om.name));
        comboBlocks.push(blk);
      }
    }
  }
}

const header = `/**
 * VCube design tokens. GENERATED FILE - do not edit.
 * Source: Figma file ${meta.fileKey} ("${meta.fileName}"), snapshot ${meta.snapshotAt}.
 * Regenerate with \`pnpm --filter @vcube/tokens snapshot && pnpm --filter @vcube/tokens build\`.
 *
 * ${meta.counts.total} variables, ${meta.counts.textStyles} text styles, ${meta.counts.effectStyles} effect styles.
 * Aliases are emitted as var() references; tokens that depend on a mode axis are re-declared in
 * every scope selector of that axis so nested [data-vc-*] scopes cascade correctly.
 *
 * Scopes:  [data-vc-brand="vcube|custom"]  [data-vc-theme="light|dark"]
 *          [data-vc-density="compact|comfortable|spacious"]
 *          [data-vc-viewport="mobile|tablet|desktop"] (+ @media on :root)
 *          [data-vc-input="pointer|touch"] (+ @media (pointer: coarse) on :root)
 */
`;
const renderDecls = (decls, indent) =>
  [...decls].map(([k, v]) => `${indent}${k}: ${v};`).join('\n');
const renderBlock = (b) => {
  if (b === rootBlock) {
    // group :root declarations by source collection with comments
    const byGroup = new Map(rootGroups.map((g) => [g, []]));
    for (const t of tokens) byGroup.get(t.group).push(t.css);
    const body = [...byGroup]
      .map(
        ([g, names]) =>
          `  /* ${g} */\n${names.map((n) => `  ${n}: ${b.decls.get(n)};`).join('\n')}`,
      )
      .join('\n\n');
    return `:root {\n${body}\n}`;
  }
  if (!b.decls.size) return null;
  if (b.media)
    return `@media ${b.media} {\n  ${b.selector} {\n${renderDecls(b.decls, '    ')}\n  }\n}`;
  return `${b.selector} {\n${renderDecls(b.decls, '  ')}\n}`;
};
// Output order: root, media blocks, attribute scopes, combined selectors (highest specificity last).
const ordered = [
  rootBlock,
  ...blocks.filter((b) => b.media),
  ...blocks.filter((b) => !b.media && b !== rootBlock && !comboBlocks.includes(b)),
  ...new Set(comboBlocks),
];
const css = header + '\n' + ordered.map(renderBlock).filter(Boolean).join('\n\n') + '\n';

// ---------------------------------------------------------------- tokens.json (resolved)
const resolveVar = (name, modeSel, stack = []) => {
  const v = vars.get(name);
  const modeName = v.axis ? (modeSel[v.axis] ?? axes[v.axis].defaultMode) : v.modeNames[0];
  const val = v.valuesByMode[modeName];
  return isAlias(val) ? resolveVar(val.alias, modeSel, [...stack, name]) : val;
};
const combosFor = (axisKeys) => {
  let combos = [{}];
  for (const k of axisKeys)
    combos = combos.flatMap((c) => axes[k].modes.map((m) => ({ ...c, [k]: m.name })));
  return combos;
};
const comboKey = (axisKeys, c) => axisKeys.map((k) => c[k].toLowerCase()).join('/');
const typeOf = { COLOR: 'color', FLOAT: 'number', STRING: 'string', BOOLEAN: 'boolean' };
const jsonTokens = {};
for (const name of order) {
  const v = vars.get(name);
  const t = tokenByCss.get(cssName(name));
  const axisKeys = AXIS_ORDER.filter((k) => t.deps.has(k));
  const entry = {
    css: t.css,
    type: typeOf[v.resolvedType],
    unit: v.resolvedType === 'FLOAT' && !UNITLESS(v) ? 'px' : null,
    collection: v.collection,
  };
  if (!axisKeys.length) entry.value = resolveVar(name, {});
  else {
    entry.axes = axisKeys;
    entry.values = {};
    for (const c of combosFor(axisKeys)) entry.values[comboKey(axisKeys, c)] = resolveVar(name, c);
  }
  jsonTokens[name] = entry;
}
const modesJson = Object.fromEntries(
  AXIS_ORDER.map((k) => [
    k,
    {
      attribute: axes[k].attr,
      collection: axes[k].collection,
      default: axes[k].defaultMode.toLowerCase(),
      modes: axes[k].modes.map((m) => m.value),
    },
  ]),
);
const resolvedAt = (name, modeSel = {}) => resolveVar(name, modeSel);
const jsonOut = {
  generated: true,
  source: { fileKey: meta.fileKey, fileName: meta.fileName, snapshotAt: meta.snapshotAt },
  modes: modesJson,
  tokens: jsonTokens,
  textStyles: Object.fromEntries(
    textStyles.map((s) => [
      s.name,
      {
        cssPrefix: `--vc-text-${kebab(s.name)}`,
        fontFamily: s.fontFamily,
        fontWeight: s.fontWeight,
        fontStyle: s.fontStyle,
        fontSize: s.boundVariables.fontSize ? resolvedAt(s.boundVariables.fontSize) : s.fontSize,
        lineHeight: s.boundVariables.lineHeight
          ? resolvedAt(s.boundVariables.lineHeight)
          : s.lineHeight,
        letterSpacing: s.letterSpacing,
        textDecoration: s.textDecoration,
        boundVariables: s.boundVariables,
      },
    ]),
  ),
  effectStyles: Object.fromEntries(
    effectTokens.map((e) => [e.label, { css: e.css, value: e.value, refs: e.refs }]),
  ),
};

mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(join(root, 'dist/tokens.css'), css);
writeFileSync(join(root, 'dist/tokens.json'), JSON.stringify(jsonOut) + '\n');
const decls = (css.match(/^\s+--vc-[^:]+:/gm) ?? []).length;
console.log(
  `tokens.css: ${css.split('\n').length} lines, ${decls} declarations, ${ordered.length} blocks; tokens.json: ${Buffer.byteLength(JSON.stringify(jsonOut))} bytes`,
);
