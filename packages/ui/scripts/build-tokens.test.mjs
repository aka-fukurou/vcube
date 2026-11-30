import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadTokens, validate, resolve, utilitiesFor, toCssVar, COMBOS } from './build-tokens.mjs';

const t = loadTokens();

test('token source passes every tier rule', () => {
  assert.deepEqual(validate(t), []);
});

test('primary button background resolves through all three tiers in every combination', () => {
  const expected = {
    'vcube-light': ['button.primary.background.default', 'color.action.primary.background', 'brand.600', 'color.blue.600', '#0258D5'],
    'vcube-dark': ['button.primary.background.default', 'color.action.primary.background', 'brand.300', 'color.blue.300', '#9BC2FF'],
    'custom-light': ['button.primary.background.default', 'color.action.primary.background', 'brand.600', 'color.forest.600', '#3C7817'],
    'custom-dark': ['button.primary.background.default', 'color.action.primary.background', 'brand.300', 'color.forest.300', '#9FD474'],
  };
  for (const c of COMBOS) {
    const r = resolve(t, 'button.primary.background.default', c);
    assert.deepEqual([...r.chain, r.value], expected[`${c.brand}-${c.appearance}`]);
  }
});

test('brand anchors sit at their exact values', () => {
  assert.equal(t.primitive.get('color.blue.500').value, '#1574FE');
  assert.equal(t.primitive.get('color.blue.600').value, '#0258D5');
  assert.equal(t.primitive.get('color.blue.900').value, '#00255B');
});

test('a component token that skips the semantic tier is rejected', () => {
  const bad = { ...t, component: new Map(t.component) };
  bad.component.set('button.primary.background.default', { type: 'color', value: '{brand.600}' });
  assert.match(validate(bad).join('\n'), /bypasses tiers/);
});

test('inventory, status and feedback never come from the brand slot', () => {
  for (const [path, tok] of t.semantic.light) {
    if (/^color\.(inventory|status|feedback)\./.test(path)) assert.doesNotMatch(tok.value, /\{brand\./, path);
  }
});

test('path → CSS variable → Tailwind utility mapping', () => {
  assert.equal(toCssVar('color.action.primary.background'), '--vc-color-action-primary-background');
  assert.deepEqual(utilitiesFor('color.action.primary.background', 'semantic').map((u) => u.name), ['bg-action-primary']);
  assert.deepEqual(utilitiesFor('color.text.on-action', 'semantic').map((u) => u.name), ['text-on-action']);
  assert.deepEqual(utilitiesFor('color.action.primary.background-hover', 'semantic').map((u) => u.name), ['bg-action-primary-hover']);
  assert.deepEqual(utilitiesFor('color.surface.default', 'semantic').map((u) => u.name), ['bg-surface']);
  assert.deepEqual(utilitiesFor('color.status.info.text', 'semantic').map((u) => u.name), ['text-status-info']);
  assert.deepEqual(utilitiesFor('button.primary.background.hover', 'component').map((u) => u.name), ['bg-button-primary-hover']);
});

// Contrast rules used to choose every semantic shade (WCAG 2.2: 4.5:1 text, 3:1 non-text).
// If a ramp or alias changes, this test says which pairing broke and in which combination.
function lum(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function ratio(a, b) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
const PAIRS = [
  ['color.text.primary', 'color.surface.default', 4.5],
  ['color.text.primary', 'color.canvas.default', 4.5],
  ['color.text.secondary', 'color.surface.default', 4.5],
  ['color.text.secondary', 'color.surface.subtle', 4.5],
  ['color.text.link', 'color.surface.default', 4.5],
  ['color.action.primary.text', 'color.action.primary.background', 4.5],
  ['color.action.primary.text', 'color.action.primary.background-hover', 4.5],
  ['color.action.secondary.text', 'color.surface.default', 4.5],
  ['color.border.default', 'color.surface.default', 3],
  ['color.focus.ring', 'color.surface.default', 3],
  ['color.focus.ring', 'color.canvas.default', 3],
  ...['inventory.excess', 'inventory.demand', 'status.neutral', 'status.info', 'status.success', 'status.warning', 'status.danger', 'feedback.info', 'feedback.success', 'feedback.warning', 'feedback.error'].flatMap((f) => [
    [`color.${f}.text`, `color.${f}.background`, 4.5],
    [`color.${f}.icon`, `color.${f}.background`, 3],
    [`color.${f}.text`, 'color.surface.default', 4.5],
  ]),
];

test('semantic pairings meet WCAG contrast in all four combinations', () => {
  const failures = [];
  for (const c of COMBOS) {
    for (const [fg, bg, min] of PAIRS) {
      const r = ratio(resolve(t, fg, c).value, resolve(t, bg, c).value);
      if (r < min) failures.push(`${c.brand}-${c.appearance}: ${fg} on ${bg} = ${r.toFixed(2)} < ${min}`);
    }
  }
  assert.deepEqual(failures, []);
});
