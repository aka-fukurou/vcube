#!/usr/bin/env node
/**
 * VCube token build.
 *
 * Source of truth: packages/ui/tokens/*.json (DTCG format, mirrored from the
 * VCube Design System V2 Figma file). This script:
 *   1. loads and flattens every token file,
 *   2. validates the three-tier alias rules,
 *   3. resolves every token in all four theme combinations,
 *   4. writes --vc-* CSS custom properties, Tailwind utilities and a manifest.
 *
 * Path mapping (documented in docs/tokens.md):
 *   Figma  color/action/primary/background
 *   JSON   color.action.primary.background
 *   CSS    --vc-color-action-primary-background
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const tokensDir = join(root, 'tokens');
const outDir = join(root, 'src', 'generated');

export const BRANDS = ['vcube', 'custom'];
export const APPEARANCES = ['light', 'dark'];
export const COMBOS = BRANDS.flatMap((brand) => APPEARANCES.map((appearance) => ({ brand, appearance })));
const BRAND_LABEL = { vcube: 'VCube', custom: 'Custom' };
const APPEARANCE_LABEL = { light: 'Light', dark: 'Dark' };

/*
 * Density, responsive and input are independent of brand and appearance (and of each other).
 * Each is a semantic-tier mode set that aliases primitives only. The first mode is the default,
 * matching Figma's default mode. In code:
 *   density    → data-vc-density on any element (inherits; user preference → org default → comfortable)
 *   responsive → viewport media queries at BREAKPOINTS; data-vc-responsive forces a mode (previews only)
 *   input      → @media (any-pointer: coarse) selects touch; data-vc-input forces a mode
 */
export const DIMENSIONS = {
  density: { modes: ['comfortable', 'compact', 'spacious'], label: { comfortable: 'Comfortable', compact: 'Compact', spacious: 'Spacious' }, figma: 'Density' },
  responsive: { modes: ['desktop', 'tablet', 'mobile'], label: { desktop: 'Desktop', tablet: 'Tablet', mobile: 'Mobile' }, figma: 'Responsive' },
  input: { modes: ['pointer', 'touch'], label: { pointer: 'Pointer', touch: 'Touch' }, figma: 'Input' },
};
export const DIMENSION_NAMES = Object.keys(DIMENSIONS);
export const DEFAULT_CONTEXT = { density: 'comfortable', responsive: 'desktop', input: 'pointer' };
/** Viewport breakpoints (min-width). Tablet 768–1023, desktop from 1024. Equal to Tailwind's md and lg. */
export const BREAKPOINTS = { tablet: 768, desktop: 1024 };

const FILES = {
  primitive: ['primitives.json'],
  brand: { vcube: 'brand.vcube.json', custom: 'brand.custom.json' },
  semantic: { light: 'semantic.light.json', dark: 'semantic.dark.json' },
  component: ['component.json'],
  typography: ['typography.json'],
};
for (const [dim, { modes }] of Object.entries(DIMENSIONS)) FILES[dim] = Object.fromEntries(modes.map((m) => [m, `${dim}.${m}.json`]));

/** Flatten a DTCG tree into Map<dotPath, {type, value, description, extensions}>. */
function flatten(tree, prefix = [], out = new Map()) {
  for (const [key, node] of Object.entries(tree)) {
    if (key.startsWith('$')) continue;
    if (node && typeof node === 'object' && '$value' in node) {
      out.set([...prefix, key].join('.'), {
        type: node.$type,
        value: node.$value,
        description: node.$description,
        extensions: node.$extensions?.vcube,
      });
    } else if (node && typeof node === 'object') {
      flatten(node, [...prefix, key], out);
    }
  }
  return out;
}
const load = (file) => flatten(JSON.parse(readFileSync(join(tokensDir, file), 'utf8')));

export function loadTokens() {
  const primitive = load(FILES.primitive[0]);
  const brand = Object.fromEntries(BRANDS.map((b) => [b, load(FILES.brand[b])]));
  const semantic = Object.fromEntries(APPEARANCES.map((a) => [a, load(FILES.semantic[a])]));
  const component = load(FILES.component[0]);
  const typography = load(FILES.typography[0]);
  const dims = Object.fromEntries(DIMENSION_NAMES.map((d) => [d, Object.fromEntries(DIMENSIONS[d].modes.map((m) => [m, load(FILES[d][m])]))]));
  return { primitive, brand, semantic, component, typography, ...dims };
}

const ALIAS = /^\{([^}]+)\}$/;

/*
 * Tier rule allowances, approved by Tony on 1 Dec 2026 and mirrored from the Figma Component collection:
 *  1. A component token of type "dimension" may hold a raw px value (sizes such as
 *     action-menu/surface/width = 220). It references no other tier, so nothing is bypassed.
 *  2. These component COLOR tokens alias a primitive instead of a semantic token. Keep this list
 *     minimal; a test pins it. Adding to it needs a new decision.
 */
export const COMPONENT_PRIMITIVE_ALIASES = new Set(['logo-container.backing.background']);
const RAW_PX = /^\d+(\.\d+)?px$/;
const aliasOf = (v) => (typeof v === 'string' && ALIAS.test(v) ? v.match(ALIAS)[1] : null);
export const toFigma = (path) => path.replace(/\./g, '/');
export const toCssVar = (path) => `--vc-${path.replace(/\./g, '-')}`;

/** Which tier owns a path (checked in order). */
function tierOf(t, path) {
  if (t.component.has(path)) return 'component';
  if (t.semantic.light.has(path)) return 'semantic';
  for (const d of DIMENSION_NAMES) if (t[d][DIMENSIONS[d].modes[0]].has(path)) return d;
  if (t.brand.vcube.has(path)) return 'brand';
  if (t.primitive.has(path)) return 'primitive';
  return null;
}

/** Validate tier rules. Returns a list of error strings (empty = valid). */
export function validate(t) {
  const errors = [];
  const sameKeys = (a, b, label) => {
    for (const k of a.keys()) if (!b.has(k)) errors.push(`${label}: "${k}" missing in one mode`);
    for (const k of b.keys()) if (!a.has(k)) errors.push(`${label}: "${k}" missing in one mode`);
  };
  sameKeys(t.brand.vcube, t.brand.custom, 'brand');
  sameKeys(t.semantic.light, t.semantic.dark, 'semantic');
  for (const d of DIMENSION_NAMES) {
    const [first, ...rest] = DIMENSIONS[d].modes;
    for (const m of rest) sameKeys(t[d][first], t[d][m], d);
  }
  // Density, responsive and input are semantic-tier sets: they alias primitives only. Component dimension
  // tokens may alias them (e.g. button/size/medium/min-height → density/control/height/md).
  const allowed = { brand: ['primitive'], semantic: ['brand', 'primitive'], component: ['semantic', ...DIMENSION_NAMES], density: ['primitive'], responsive: ['primitive'], input: ['primitive'] };
  const check = (map, tier, label) => {
    for (const [path, tok] of map) {
      const target = aliasOf(tok.value);
      if (!target && tier === 'component' && tok.type === 'dimension' && RAW_PX.test(String(tok.value))) continue;
      // Responsive layout constants that have no primitive (column counts, the 1440px container cap) stay raw.
      if (!target && tier === 'responsive' && (tok.type === 'number' || (tok.type === 'dimension' && RAW_PX.test(String(tok.value))))) continue;
      if (target && DIMENSION_NAMES.includes(tierOf(t, target)) && tok.type !== 'dimension') { errors.push(`${label} "${path}" → "{${target}}": only dimension tokens may alias ${tierOf(t, target)} tokens`); continue; }
      if (target && tier === 'component' && COMPONENT_PRIMITIVE_ALIASES.has(path) && tierOf(t, target) === 'primitive') continue;
      if (!target) { errors.push(`${label} "${path}" must be an alias, got ${JSON.stringify(tok.value)}`); continue; }
      const tt = tierOf(t, target);
      if (!tt) errors.push(`${label} "${path}" → "{${target}}" does not exist`);
      else if (!allowed[tier].includes(tt)) errors.push(`${label} "${path}" → "{${target}}" bypasses tiers (${tier} may only alias ${allowed[tier].join(' or ')})`);
    }
  };
  for (const b of BRANDS) check(t.brand[b], 'brand', `brand.${b}`);
  for (const a of APPEARANCES) check(t.semantic[a], 'semantic', `semantic.${a}`);
  for (const d of DIMENSION_NAMES) for (const m of DIMENSIONS[d].modes) check(t[d][m], d, `${d}.${m}`);
  check(t.component, 'component', 'component');
  for (const [path, tok] of t.primitive) if (aliasOf(tok.value)) errors.push(`primitive "${path}" must hold a raw value`);
  for (const [path, tok] of t.typography) {
    for (const [prop, v] of Object.entries(tok.value)) {
      const target = aliasOf(v);
      if (target && tierOf(t, target) !== 'primitive') errors.push(`typography "${path}.${prop}" must alias a primitive`);
    }
  }
  return errors;
}

/** Resolve a path in one combination. Returns { chain: [paths], value }. */
export function resolve(t, path, { brand, appearance, density = DEFAULT_CONTEXT.density, responsive = DEFAULT_CONTEXT.responsive, input = DEFAULT_CONTEXT.input }) {
  const ctx = { density, responsive, input };
  const chain = [path];
  let cur = path;
  for (let i = 0; i < 8; i++) {
    const tier = tierOf(t, cur);
    const tok = tier === 'component' ? t.component.get(cur)
      : tier === 'semantic' ? t.semantic[appearance].get(cur)
      : DIMENSION_NAMES.includes(tier) ? t[tier][ctx[tier]].get(cur)
      : tier === 'brand' ? t.brand[brand].get(cur)
      : t.primitive.get(cur);
    const next = aliasOf(tok.value);
    if (!next) return { chain, value: tok.value, type: tok.type };
    chain.push(next);
    cur = next;
  }
  throw new Error(`alias loop at ${path}`);
}

// ---------- CSS value conversion
const REM = new Set(['space', 'font']);
function cssValue(path, tok) {
  if (tok.type === 'color') return String(tok.value).toLowerCase();
  if (tok.type === 'fontWeight') return String(tok.value);
  if (tok.type === 'fontFamily') return `"${tok.value} Variable", "${tok.value}", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif`;
  if (tok.type === 'dimension') {
    const px = parseFloat(tok.value);
    // Type and spacing scale with the user's font size (rem); radius and borders stay in px.
    return REM.has(path.split('.')[0]) && px !== 0 ? `${px / 16}rem` : `${px}px`;
  }
  return String(tok.value);
}
const ref = (v) => `var(${toCssVar(aliasOf(v))})`;

// ---------- Tailwind utility naming (one rule, documented in docs/tokens.md)
const PROP_UTIL = { background: 'bg', text: 'text', border: 'border', icon: 'icon' };
const UTIL_CSS = { bg: 'background-color', text: 'color', border: 'border-color', icon: 'color', outline: 'outline-color' };
/** Returns [{ name, property }] for a color token path. */
export function utilitiesFor(path, tier) {
  const s = path.split('.');
  if (tier === 'component') {
    // The property word (background, text, border, icon, foreground) may sit anywhere after the component name.
    // It moves to the front; the rest joins the name; a trailing "default" is dropped.
    //   button.primary.background.default → bg-button-primary ; .hover → bg-button-primary-hover
    //   action-menu.item.icon.disabled    → icon-action-menu-item-disabled
    //   icon-button.foreground.hover      → text-icon-button-hover
    //   action-menu.item.focus            → outline-action-menu-item (color only; pair with focus-ring-inset)
    const WORD = { background: 'bg', text: 'text', border: 'border', icon: 'icon', foreground: 'text', focus: 'outline' };
    // Foreground colors named by role instead of by property (checkbox.label, radio.dot, select-option.check…).
    // They are used as text/currentColor, and the role stays in the name so each utility is unique:
    //   checkbox.label.disabled → text-checkbox-label-disabled ; select-option.highlight → outline-select-option-highlight
    const ROLE = { label: 'text', helper: 'text', hint: 'text', legend: 'text', required: 'text', mark: 'text', dot: 'text', check: 'text', highlight: 'outline' };
    const i = s.findIndex((seg, n) => n > 0 && seg in WORD);
    if (i < 0) {
      const r = s.findIndex((seg, n) => n > 0 && seg in ROLE);
      if (r < 0) return []; // sizes, radii and tokens with no property word have no utility
      const rest = [...s];
      if (rest[rest.length - 1] === 'default') rest.pop();
      return [{ name: `${ROLE[s[r]]}-${rest.join('-')}`, property: UTIL_CSS[ROLE[s[r]]] }];
    }
    const rest = s.filter((_, n) => n !== i);
    if (rest[rest.length - 1] === 'default') rest.pop();
    const p = WORD[s[i]];
    return [{ name: `${p}-${rest.join('-')}`, property: UTIL_CSS[p] }];
  }
  if (tier !== 'semantic' || s[0] !== 'color') return [];
  const rest = s.slice(1);
  const [group, role] = rest;
  const suffix = (r) => (r === 'default' ? '' : `-${r}`);
  if (group === 'text') return [{ name: `text-${role}`, property: 'color' }];
  if (group === 'canvas' || group === 'surface') return [{ name: `bg-${group}${suffix(role)}`, property: 'background-color' }];
  if (group === 'border') return [{ name: `border-${role}`, property: 'border-color' }];
  if (group === 'focus') return [{ name: 'outline-focus', property: 'outline-color' }];
  if (group === 'brand') return ['bg', 'text', 'border'].map((p) => ({ name: `${p}-brand-${role}`, property: UTIL_CSS[p] }));
  const last = rest[rest.length - 1];
  const m = last.match(/^(background|text|border|icon)(?:-(hover|pressed))?$/);
  if (!m) return [];
  const mid = rest.slice(0, -1).join('-');
  const p = PROP_UTIL[m[1]];
  return [{ name: `${p}-${mid}${m[2] ? `-${m[2]}` : ''}`, property: UTIL_CSS[p] }];
}

// ---------- Build
export function build() {
  const t = loadTokens();
  const errors = validate(t);
  if (errors.length) {
    console.error(`✗ ${errors.length} token error(s):\n  ` + errors.join('\n  '));
    process.exit(1);
  }

  const header = '/* GENERATED by packages/ui/scripts/build-tokens.mjs from packages/ui/tokens/*.json. Do not edit. */\n';
  const decls = (map, fn) => [...map].map(([p, tok]) => `  ${toCssVar(p)}: ${fn(p, tok)};`).join('\n');

  // tokens.css. Every theme scope must carry BOTH data-vc-brand and data-vc-appearance,
  // so brand, semantic and component tiers are all re-declared (and re-resolved) on that element.
  let css = header;
  css += `\n/* Tier 1: primitives */\n:root {\n${decls(t.primitive, cssValue)}\n}\n`;
  for (const b of BRANDS) {
    const sel = b === 'vcube' ? `:where(:root), [data-vc-brand="vcube"]` : `[data-vc-brand="${b}"]`;
    css += `\n/* Tier 1: brand slot, ${BRAND_LABEL[b]} */\n${sel} {\n${decls(t.brand[b], (p, tok) => ref(tok.value))}\n}\n`;
  }
  for (const a of APPEARANCES) {
    const sel = a === 'light' ? `:where(:root), [data-vc-appearance="light"]` : `[data-vc-appearance="${a}"]`;
    css += `\n/* Tier 2: semantic, ${APPEARANCE_LABEL[a]} */\n${sel} {\n  color-scheme: ${a};\n${decls(t.semantic[a], (p, tok) => ref(tok.value))}\n}\n`;
  }
  // Density: an inherited attribute; Comfortable is the default on the root.
  const dens = DIMENSIONS.density;
  for (const m of dens.modes) {
    const sel = m === DEFAULT_CONTEXT.density ? `:where(:root), [data-vc-density="${m}"]` : `[data-vc-density="${m}"]`;
    css += `\n/* Tier 2: density, ${dens.label[m]} */\n${sel} {\n${decls(t.density[m], (p, tok) => ref(tok.value))}\n}\n`;
  }
  // Responsive: mobile-first viewport media queries; data-vc-responsive forces a mode (previews, Figma parity checks).
  const rv = (m) => decls(t.responsive[m], (p, tok) => (aliasOf(tok.value) ? ref(tok.value) : cssValue(p, tok)));
  css += `\n/* Tier 2: responsive, by viewport (Mobile < ${BREAKPOINTS.tablet}px ≤ Tablet < ${BREAKPOINTS.desktop}px ≤ Desktop) */\n:where(:root) {\n${rv('mobile')}\n}\n`;
  css += `@media (min-width: ${BREAKPOINTS.tablet / 16}rem) {\n  :where(:root) {\n${rv('tablet').replace(/^/gm, '  ')}\n  }\n}\n`;
  css += `@media (min-width: ${BREAKPOINTS.desktop / 16}rem) {\n  :where(:root) {\n${rv('desktop').replace(/^/gm, '  ')}\n  }\n}\n`;
  for (const m of DIMENSIONS.responsive.modes) css += `[data-vc-responsive="${m}"] {\n${rv(m)}\n}\n`;
  // Input: touch when any pointer is coarse (hybrid devices count as touch); data-vc-input forces a mode.
  const iv = (m) => decls(t.input[m], (p, tok) => ref(tok.value));
  css += `\n/* Tier 2: input. The touch target floor applies whenever any pointer is coarse. */\n:where(:root) {\n${iv('pointer')}\n}\n`;
  css += `@media (any-pointer: coarse) {\n  :where(:root) {\n${iv('touch').replace(/^/gm, '  ')}\n  }\n}\n`;
  for (const m of DIMENSIONS.input.modes) css += `[data-vc-input="${m}"] {\n${iv(m)}\n}\n`;
  css += `\n/* Tier 3: component (mode-less, re-declared on every theme and density scope so it re-resolves) */\n:where(:root), [data-vc-brand], [data-vc-appearance], [data-vc-density], [data-vc-responsive], [data-vc-input] {\n${decls(t.component, (p, tok) => (aliasOf(tok.value) ? ref(tok.value) : cssValue(p, tok)))}\n}\n`;
  // typography composites → per-property vars
  css += `\n/* Typography roles (semantic tier, mode-less) */\n:root {\n`;
  for (const [p, tok] of t.typography) {
    for (const [prop, v] of Object.entries(tok.value)) {
      const kebab = prop.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
      css += `  ${toCssVar(p)}-${kebab}: ${aliasOf(v) ? ref(v) : v};\n`;
    }
  }
  css += '}\n';

  // tailwind.css
  const utilities = [];
  const seen = new Map();
  const addUtil = (name, body, source) => {
    if (seen.has(name)) { console.error(`✗ utility "${name}" generated twice (${seen.get(name)} and ${source})`); process.exit(1); }
    seen.set(name, source);
    utilities.push(`@utility ${name} {\n  ${body}\n}`);
  };
  for (const [p] of t.semantic.light) for (const u of utilitiesFor(p, 'semantic')) addUtil(u.name, `${u.property}: var(${toCssVar(p)});`, p);
  for (const [p] of t.component) for (const u of utilitiesFor(p, 'component')) addUtil(u.name, `${u.property}: var(${toCssVar(p)});`, p);
  for (const [p, tok] of t.typography) {
    const name = `type-${p.split('.').slice(1).join('-')}`;
    const v = toCssVar(p);
    const tab = tok.extensions?.tabularNumbers ? `\n  font-variant-numeric: tabular-nums;` : '';
    const deco = tok.extensions?.textDecoration ? `\n  text-decoration-line: ${tok.extensions.textDecoration};` : '';
    addUtil(name, `font-family: var(${v}-font-family);\n  font-size: var(${v}-font-size);\n  line-height: var(${v}-line-height);\n  font-weight: var(${v}-font-weight);\n  letter-spacing: var(${v}-letter-spacing);${tab}${deco}`, p);
  }
  addUtil('focus-ring', `outline: var(--vc-focus-ring-width) solid var(--vc-color-focus-ring);\n  outline-offset: var(--vc-focus-ring-offset);`, 'color.focus.ring + focus.ring-width + focus.ring-offset');
  // Inset ring for items inside a bordered surface (Action Menu item, Figma "Focused": 2 px inside ring). Pair with outline-<component> to bind the component's own color token.
  addUtil('focus-ring-inset', `outline: var(--vc-focus-ring-width) solid var(--vc-color-focus-ring);\n  outline-offset: calc(-1 * var(--vc-focus-ring-width));`, 'color.focus.ring + focus.ring-width');

  const tw = `${header}
/*
 * Tailwind v4 mapping for VCube tokens. Import after "tailwindcss".
 * The default Tailwind palette and font-size scale are removed so only token-backed
 * utilities exist: color comes from semantic or component tokens, type from type-* roles.
 */
@theme {
  --color-*: initial;
  --text-*: initial;
  --font-*: initial;
  --radius-*: initial;
  --shadow-*: initial;
  /* Responsive breakpoints from the token source (Tailwind md / lg). Media queries can't read var(), so they are emitted as values. */
  --breakpoint-md: ${BREAKPOINTS.tablet / 16}rem;
  --breakpoint-lg: ${BREAKPOINTS.desktop / 16}rem;
}
@theme inline {
  --font-sans: var(--vc-font-family-sans);
  --spacing: var(--vc-space-1); /* p-4 = space/4 = 16px; Tailwind's spacing multiples match space/n */
  --radius-small: var(--vc-radius-small);
  --radius-control: var(--vc-radius-control);
  --radius-container: var(--vc-radius-container);
  --radius-large: var(--vc-radius-large);
  --radius-pill: var(--vc-radius-pill);
  --radius-button: var(--vc-button-radius);
  --radius-button-primary: var(--vc-button-primary-radius);
  --shadow-raised: 0 1px 2px rgb(15 20 28 / 0.06), 0 2px 6px rgb(15 20 28 / 0.08); /* Figma Elevation/Raised: elevated cards only */
  --shadow-overlay: 0 1px 2px rgb(16 21 28 / 0.08), 0 4px 12px rgb(16 21 28 / 0.12);
  --shadow-modal: 0 2px 4px rgb(16 21 28 / 0.08), 0 12px 32px rgb(16 21 28 / 0.18);
}

${utilities.join('\n\n')}
`;

  // manifest.ts (consumed by the DSM inspector)
  const entries = [];
  const pushTier = (tier, keys, rawFor) => {
    for (const p of keys) {
      const raw = rawFor(p);
      const resolved = Object.fromEntries(COMBOS.map((c) => {
        const r = resolve(t, p, c);
        return [`${c.brand}-${c.appearance}`, { chain: r.chain, value: r.type === 'dimension' || r.type === 'color' || r.type === 'fontWeight' ? r.value : String(r.value) }];
      }));
      // Values per density / responsive / input mode, only where the token actually varies with that dimension.
      const byMode = {};
      for (const d of DIMENSION_NAMES) {
        const vals = Object.fromEntries(DIMENSIONS[d].modes.map((m) => [m, resolve(t, p, { ...COMBOS[0], [d]: m }).value]));
        if (new Set(Object.values(vals).map(String)).size > 1) byMode[d] = vals;
      }
      entries.push({ path: p, figma: toFigma(p), cssVar: toCssVar(p), tier, type: resolve(t, p, COMBOS[0]).type, raw, utilities: utilitiesFor(p, tier).map((u) => u.name), resolved, ...(Object.keys(byMode).length ? { byMode } : {}) });
    }
  };
  pushTier('primitive', [...t.primitive.keys()], (p) => ({ Value: t.primitive.get(p).value }));
  pushTier('brand', [...t.brand.vcube.keys()], (p) => ({ VCube: t.brand.vcube.get(p).value, Custom: t.brand.custom.get(p).value }));
  pushTier('semantic', [...t.semantic.light.keys()], (p) => ({ Light: t.semantic.light.get(p).value, Dark: t.semantic.dark.get(p).value }));
  for (const d of DIMENSION_NAMES) {
    const ms = DIMENSIONS[d].modes;
    pushTier(d, [...t[d][ms[0]].keys()], (p) => Object.fromEntries(ms.map((m) => [DIMENSIONS[d].label[m], t[d][m].get(p).value])));
  }
  pushTier('component', [...t.component.keys()], (p) => ({ Value: t.component.get(p).value }));
  const typography = [...t.typography].map(([p, tok]) => ({ path: p, utility: `type-${p.split('.').slice(1).join('-')}`, figmaTextStyle: tok.extensions?.figmaTextStyle, description: tok.description, tabularNumbers: !!tok.extensions?.tabularNumbers, value: Object.fromEntries(Object.entries(tok.value).map(([k, v]) => [k, aliasOf(v) ? resolve(t, aliasOf(v), COMBOS[0]).value : v])) }));
  const manifest = `// GENERATED by packages/ui/scripts/build-tokens.mjs. Do not edit.
export type Brand = 'vcube' | 'custom';
export type Appearance = 'light' | 'dark';
export type ComboKey = \`\${Brand}-\${Appearance}\`;
export type Tier = 'primitive' | 'brand' | 'semantic' | 'density' | 'responsive' | 'input' | 'component';
export type Density = ${DIMENSIONS.density.modes.map((m) => `'${m}'`).join(' | ')};
export type ResponsiveMode = ${DIMENSIONS.responsive.modes.map((m) => `'${m}'`).join(' | ')};
export type InputMode = ${DIMENSIONS.input.modes.map((m) => `'${m}'`).join(' | ')};
export interface TokenEntry {
  path: string; figma: string; cssVar: string; tier: Tier; type: string;
  raw: Record<string, string | number>; utilities: string[];
  /** Resolved per brand × appearance, at the default density (comfortable), desktop and pointer. */
  resolved: Record<ComboKey, { chain: string[]; value: string | number }>;
  /** Present only when the value differs between modes of that dimension. */
  byMode?: { density?: Record<Density, string | number>; responsive?: Record<ResponsiveMode, string | number>; input?: Record<InputMode, string | number> };
}
export const breakpoints = ${JSON.stringify(BREAKPOINTS)} as const;
export interface TypographyEntry { path: string; utility: string; figmaTextStyle?: string; description?: string; tabularNumbers: boolean; value: Record<string, string | number>; }
export const tokenStatus = { provisional: true, source: 'VCube Design System V2 (Figma), exported ${new Date().toISOString().slice(0, 10)}; pending design review' } as const;
export const tokens: TokenEntry[] = ${JSON.stringify(entries, null, 1)};
export const typography: TypographyEntry[] = ${JSON.stringify(typography, null, 1)};
`;

  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, 'tokens.css'), css);
  writeFileSync(join(outDir, 'tailwind.css'), tw);
  writeFileSync(join(outDir, 'manifest.ts'), manifest);
  const counts = { primitive: t.primitive.size, brand: t.brand.vcube.size, semantic: t.semantic.light.size, ...Object.fromEntries(DIMENSION_NAMES.map((d) => [d, t[d][DIMENSIONS[d].modes[0]].size])), component: t.component.size, typography: t.typography.size, utilities: utilities.length };
  console.log(`✓ tokens built: ${Object.entries(counts).map(([k, v]) => `${v} ${k}`).join(', ')}`);
  return { t, counts };
}

if (import.meta.url === `file://${process.argv[1]}`) build();
