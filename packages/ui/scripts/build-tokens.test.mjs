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
    'vcube-dark': ['button.primary.background.default', 'color.action.primary.background', 'brand.300', 'color.blue.300', '#7DB3FF'],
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
