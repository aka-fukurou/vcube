import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadTokens, validate, resolve, utilitiesFor, toCssVar, COMBOS, COMPONENT_PRIMITIVE_ALIASES } from './build-tokens.mjs';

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

// ---------- Component tier (synced from Figma 1 Dec 2026: 128 component tokens)

test('component tokens: colors alias semantic tokens, sizes are raw px, one named primitive exception', () => {
  const aliasOfPrimitive = [];
  for (const [path, tok] of t.component) {
    const isAlias = typeof tok.value === 'string' && /^\{.+\}$/.test(tok.value);
    if (!isAlias) assert.match(String(tok.value), /^\d+(\.\d+)?px$/, `${path} must be an alias or a raw px dimension`);
    if (tok.type === 'color') assert.ok(isAlias, `${path}: a color must be an alias`);
    if (isAlias) {
      const target = tok.value.slice(1, -1);
      if (t.primitive.has(target)) aliasOfPrimitive.push(path);
    }
  }
  assert.deepEqual(aliasOfPrimitive, ['logo-container.backing.background']);
  assert.deepEqual([...COMPONENT_PRIMITIVE_ALIASES], ['logo-container.backing.background']);
  assert.equal(t.component.size, 128);
});

test('a component color that aliases a primitive outside the exception list is rejected', () => {
  const bad = { ...t, component: new Map(t.component) };
  bad.component.set('action-menu.surface.background', { type: 'color', value: '{color.white}' });
  assert.match(validate(bad).join('\n'), /bypasses tiers/);
});

test('page titles match Figma: Title/Page Bold 36/47, Title/Page Compact Semi Bold 24/32', () => {
  const page = t.typography.get('type.title.page').value;
  const compact = t.typography.get('type.title.page-compact').value;
  const px = (ref) => resolve(t, ref.slice(1, -1), COMBOS[0]).value;
  assert.deepEqual([px(page.fontSize), px(page.lineHeight), px(page.fontWeight)], ['36px', '47px', 700]);
  assert.deepEqual([px(compact.fontSize), px(compact.lineHeight), px(compact.fontWeight)], ['24px', '32px', 600]);
});

test('component utility naming', () => {
  const names = (p) => utilitiesFor(p, 'component').map((u) => u.name);
  assert.deepEqual(names('button.secondary.border.default'), ['border-button-secondary']);
  assert.deepEqual(names('button.ghost.background.hover'), ['bg-button-ghost-hover']);
  assert.deepEqual(names('button.disabled.text'), ['text-button-disabled']);
  assert.deepEqual(names('action-menu.item.background.focused'), ['bg-action-menu-item-focused']);
  assert.deepEqual(names('action-menu.item.icon.disabled'), ['icon-action-menu-item-disabled']);
  assert.deepEqual(names('action-menu.item.focus'), ['outline-action-menu-item']);
  assert.deepEqual(names('icon-button.foreground.hover'), ['text-icon-button-hover']);
  assert.deepEqual(names('logo-container.backing.background'), ['bg-logo-container-backing']);
  assert.deepEqual(names('action-menu.surface.width'), []); // sizes have no utility
});

// Component pairings that the DSM shows, checked in all four themes. [foreground, background, minimum]
const SURFACE = 'color.surface.default';
const COMPONENT_PAIRS = [
  // Button
  ['button.primary.text.default', 'button.primary.background.default', 4.5],
  ['button.primary.text.default', 'button.primary.background.hover', 4.5],
  ['button.primary.text.default', 'button.primary.background.pressed', 4.5],
  ['button.secondary.text.default', SURFACE, 4.5],
  ['button.secondary.border.default', SURFACE, 3],
  ['button.secondary.text.default', 'button.secondary.background.hover', 4.5],
  ['button.secondary.text.default', 'button.secondary.background.pressed', 4.5],
  ['button.ghost.text.default', SURFACE, 4.5],
  ['button.ghost.text.default', 'button.ghost.background.hover', 4.5],
  ['button.ghost.text.default', 'button.ghost.background.pressed', 4.5],
  ['button.focus.ring', SURFACE, 3],
  // Action Menu
  ['icon-button.foreground.default', 'color.canvas.default', 3],
  ['icon-button.foreground.default', SURFACE, 3],
  ['icon-button.foreground.default', 'color.surface.subtle', 3],
  ['icon-button.foreground.hover', 'icon-button.background.pressed', 3],
  ['icon-button.foreground.hover', 'icon-button.background.hover', 3],
  ['button.focus.ring', 'color.canvas.default', 3],
  ['button.focus.ring', 'color.surface.subtle', 3],
  ['action-menu.item.text.default', 'action-menu.surface.background', 4.5],
  ['action-menu.item.text.default', 'action-menu.item.background.hover', 4.5],
  ['action-menu.item.text.default', 'action-menu.item.background.focused', 4.5],
  ['action-menu.item.icon.default', 'action-menu.surface.background', 3],
  ['action-menu.item.icon.default', 'action-menu.item.background.hover', 3],
  ['action-menu.item.icon.default', 'action-menu.item.background.focused', 3],
  ['action-menu.item.focus', 'action-menu.item.background.focused', 3],
  ['action-menu.item.focus', 'action-menu.surface.background', 3],
  ['action-menu.surface.border', 'color.canvas.default', 3],
  // Logo Container: the keyboard ring against the header surface and the page below it
  ['color.focus.ring', SURFACE, 3],
  ['color.focus.ring', 'color.canvas.default', 3],
];

test('Button, Action Menu and Logo Container pairings meet WCAG contrast in all four combinations', () => {
  const failures = [];
  for (const c of COMBOS) {
    for (const [fg, bg, min] of COMPONENT_PAIRS) {
      const r = ratio(resolve(t, fg, c).value, resolve(t, bg, c).value);
      if (r < min) failures.push(`${c.brand}-${c.appearance}: ${fg} on ${bg} = ${r.toFixed(2)} < ${min}`);
    }
  }
  assert.deepEqual(failures, []);
});
