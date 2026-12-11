// Prints the expected resolved value of every color token in all four combinations (JSON), for verify_dsm.py.
import { loadTokens, resolve, toCssVar, COMBOS } from '../../packages/ui/scripts/build-tokens.mjs';
const t = loadTokens(); const out = {};
const paths = [...t.primitive.keys(), ...t.brand.vcube.keys(), ...t.semantic.light.keys(), ...t.component.keys()];
for (const c of COMBOS) {
  const k = `${c.brand}-${c.appearance}`; out[k] = {};
  for (const p of paths) { const r = resolve(t, p, c); if (r.type === 'color') out[k][toCssVar(p)] = String(r.value).toUpperCase(); }
}
console.log(JSON.stringify(out));
