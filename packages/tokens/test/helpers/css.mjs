import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
export const readText = (p) => readFileSync(join(root, p), 'utf8');
export const readJson = (p) => JSON.parse(readText(p));

/** Minimal parser for the generated stylesheet: top-level rules and one level of @media. */
export function parseCss(src) {
  const text = src.replace(/\/\*[\s\S]*?\*\//g, '');
  let i = 0;
  const rules = [];
  const parseBlock = (media) => {
    while (i < text.length) {
      while (/\s/.test(text[i] ?? '')) i++;
      if (i >= text.length || text[i] === '}') return;
      const start = i;
      while (text[i] !== '{') i++;
      const prelude = text.slice(start, i).trim();
      i++; // {
      if (prelude.startsWith('@media')) {
        parseBlock(prelude.slice(6).trim());
        i++; // }
        continue;
      }
      const bodyStart = i;
      while (text[i] !== '}') i++;
      const body = text.slice(bodyStart, i);
      i++;
      const decls = {};
      for (const m of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) decls[m[1]] = m[2].trim();
      rules.push({
        selectors: prelude.split(/,\s*/).map((s) => s.trim()),
        decls,
        media,
        index: rules.length,
      });
    }
  };
  parseBlock(null);
  return rules;
}

/** Rules whose selector list contains `selector` exactly, outside @media unless media given. */
export const rulesFor = (rules, selector, media = null) =>
  rules.filter((r) => r.media === media && r.selectors.includes(selector));

// ---- tiny cascade simulator (attribute scopes only; media queries are ignored = desktop/pointer)
const compoundMatches = (compound, el) => {
  const parts = compound.match(/:root|:not\(\[[^\]]+\]\)|\[[^\]]+\]/g) ?? [];
  if (parts.join('') !== compound) throw new Error(`Unsupported selector part: ${compound}`);
  return parts.every((p) => {
    if (p === ':root') return el.isRoot;
    if (p.startsWith(':not(')) return !(p.slice(6, -2).split('=')[0] in el.attrs);
    const m = p.match(/^\[([\w-]+)="([^"]*)"\]$/);
    return el.attrs[m[1]] === m[2];
  });
};
const selectorMatches = (selector, chain, idx) => {
  const compounds = selector.split(/\s+/);
  const walk = (ci, ei) => {
    if (!compoundMatches(compounds[ci], chain[ei])) return false;
    if (ci === 0) return true;
    for (let a = ei - 1; a >= 0; a--) if (walk(ci - 1, a)) return true;
    return false;
  };
  return walk(compounds.length - 1, idx);
};
const specificity = (selector) => (selector.match(/\[[^\]]+\]|:root/g) ?? []).length;

/**
 * chain: [{attrs:{'data-vc-theme':'dark'}}, ...] from the root element down.
 * Returns a function computed(index, '--vc-name') -> fully substituted value.
 */
export function simulate(rules, chain) {
  const els = chain.map((c, i) => ({ attrs: c.attrs ?? {}, isRoot: i === 0 }));
  const cascaded = els.map((_, idx) => {
    const win = {};
    for (const r of rules.filter((x) => !x.media)) {
      let best = -1;
      for (const s of r.selectors)
        if (selectorMatches(s, els, idx)) best = Math.max(best, specificity(s));
      if (best < 0) continue;
      for (const [k, v] of Object.entries(r.decls)) {
        const cur = win[k];
        if (!cur || best > cur.spec || (best === cur.spec && r.index > cur.index))
          win[k] = { v, spec: best, index: r.index };
      }
    }
    return win;
  });
  const memo = els.map(() => new Map());
  const computed = (idx, prop) => {
    if (idx < 0) return undefined;
    if (memo[idx].has(prop)) return memo[idx].get(prop);
    const c = cascaded[idx][prop];
    let val;
    if (!c) val = computed(idx - 1, prop);
    else val = c.v.replace(/var\((--[\w-]+)\)/g, (_, ref) => computed(idx, ref));
    memo[idx].set(prop, val);
    return val;
  };
  return computed;
}
