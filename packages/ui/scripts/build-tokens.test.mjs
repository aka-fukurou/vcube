import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { build, loadTokens, validate, resolve, utilitiesFor, toCssVar, COMBOS, COMPONENT_PRIMITIVE_ALIASES, DIMENSIONS, BREAKPOINTS } from './build-tokens.mjs';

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

// ---------- Component tier (synced from Figma 1 Dec 2026: 128 component tokens; 153 with Badge, Tooltip, Tabs and Notifications, 2 Dec 2026; 176 with Left Navigation, 7 Dec 2026)

test('component tokens: colors alias semantic tokens, sizes are raw px or density aliases, one named primitive exception', () => {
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
  assert.equal(t.component.size, 201);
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
  // Text Button
  ['text-button.text.default', SURFACE, 4.5],
  ['text-button.text.default', 'color.canvas.default', 4.5],
  ['text-button.text.pressed', SURFACE, 4.5],
  // Text Field
  ['color.text.primary', 'text-field.background.default', 4.5],
  ['text-field.text.placeholder', 'text-field.background.default', 4.5],
  ['text-field.text.helper', SURFACE, 4.5],
  ['color.feedback.error.text', SURFACE, 4.5],
  ['text-field.border.default', 'text-field.background.default', 3],
  ['text-field.border.hover', 'text-field.background.default', 3],
  ['text-field.border.active', 'text-field.background.default', 3],
  ['text-field.border.error', 'text-field.background.default', 3],
  ['text-field.icon.default', 'text-field.background.default', 3],
  ['color.feedback.error.icon', SURFACE, 3],
  // Select and Multi-select
  ['select.text.value', 'select.background.default', 4.5],
  ['select.text.placeholder', 'select.background.default', 4.5],
  ['select.text.helper', SURFACE, 4.5],
  ['select.border.default', 'select.background.default', 3],
  ['select.border.active', 'select.background.default', 3],
  ['select.border.error', 'select.background.default', 3],
  ['select.icon.default', 'select.background.default', 3],
  ['select-option.text.default', 'select-list.background', 4.5],
  ['select-option.text.default', 'select-option.background.hover', 4.5],
  ['select-option.text.default', 'select-option.background.highlighted', 4.5],
  ['select-option.text.default', 'select-option.background.selected', 4.5],
  ['select-option.check', 'select-option.background.selected', 3],
  ['select-option.highlight', 'select-option.background.highlighted', 3],
  ['select-option.highlight', 'select-option.background.selected', 3],
  ['select-list.border', 'color.canvas.default', 3],
  // Checkbox (the same box is the Multi-select option indicator)
  ['checkbox.label.default', SURFACE, 4.5],
  ['checkbox.helper.default', SURFACE, 4.5],
  ['checkbox.box.border.default', SURFACE, 3],
  ['checkbox.box.border.default', 'color.surface.subtle', 3],
  ['checkbox.box.border.default', 'select-list.background', 3],
  ['checkbox.box.border.default', 'select-option.background.hover', 3],
  ['checkbox.box.border.default', 'select-option.background.highlighted', 3],
  ['checkbox.box.border.hover', SURFACE, 3],
  ['checkbox.selected.background.default', SURFACE, 3],
  ['checkbox.selected.background.default', 'select-list.background', 3],
  ['checkbox.mark.default', 'checkbox.selected.background.default', 3],
  // Radio and Radio Group
  ['radio.label.default', SURFACE, 4.5],
  ['radio.helper.default', SURFACE, 4.5],
  ['radio-group.legend', SURFACE, 4.5],
  ['radio-group.hint', SURFACE, 4.5],
  ['radio-group.error.text', SURFACE, 4.5],
  ['radio.indicator.border.default', 'radio.indicator.background.default', 3],
  ['radio.indicator.border.hover', 'radio.indicator.background.default', 3],
  ['radio.indicator.border.error', 'radio.indicator.background.default', 3],
  ['radio.selected.background.default', SURFACE, 3],
  ['radio.dot.default', 'radio.selected.background.default', 3],
  ['radio-group.error.icon', SURFACE, 3],
  // Badge (text inside the filled badge; the filled body against the surfaces it sits on)
  ['badge.neutral.text', 'badge.neutral.background', 4.5],
  ['badge.accent.text', 'badge.accent.background', 4.5],
  ['badge.attention.text', 'badge.attention.background', 4.5],
  ...['badge.neutral.background', 'badge.accent.background', 'badge.attention.background'].flatMap((b) => [[b, SURFACE, 3], [b, 'color.canvas.default', 3], [b, 'notification-center.background', 3]]),
  // Tooltip
  ['tooltip.text', 'tooltip.background', 4.5],
  ['tooltip.background', 'color.canvas.default', 3],
  // Tabs (inside the Notification Center surface and on a page surface)
  ...[SURFACE, 'notification-center.background'].flatMap((bg) => [
    ['tab.text.default', bg, 4.5], ['tab.text.selected', bg, 4.5], ['tab.indicator', bg, 3], ['tab.focus', bg, 3],
  ]),
  ['tab.text.default', 'tab.background.hover', 4.5],
  ['tab.text.selected', 'tab.background.hover', 4.5],
  // Notification Button (expanded: brand-tinted fill)
  ['notification-button.foreground.expanded', 'notification-button.background.expanded', 3],
  ['button.focus.ring', 'notification-button.background.expanded', 3],
  // Notification Center items (rest and hover)
  ...['notification-center.background', 'notification-item.background.hover'].flatMap((bg) => [
    ['color.text.primary', bg, 4.5], ['color.text.secondary', bg, 4.5], ['color.status.danger.text', bg, 4.5], ['color.status.warning.text', bg, 4.5],
    ['color.feedback.error.text', bg, 4.5], ['color.status.danger.icon', bg, 3], ['color.status.warning.icon', bg, 3], ['color.feedback.error.icon', bg, 3],
    ['notification-item.focus', bg, 3], ['text-button.text.default', bg, 4.5],
  ]),
  ['color.status.info.text', 'color.status.info.background', 4.5],
  // Left Navigation: rail (on the canvas) and pages panel. The white current tab against the canvas is a known
  // low-contrast boundary (1.08:1 Light), accepted at Gate 5; current state also uses icon colour and label weight.
  ...['left-nav.rail.background', 'left-nav.rail.item.background.hover', 'left-nav.rail.item.background.pressed'].flatMap((bg) => [
    ['left-nav.rail.item.text.default', bg, 4.5], ['left-nav.rail.item.icon.default', bg, 3], ['left-nav.rail.item.focus', bg, 3], ['left-nav.panel.toggle.icon', bg, 3],
  ]),
  ['left-nav.rail.item.text.current', 'left-nav.rail.item.background.current', 4.5],
  ['left-nav.rail.item.icon.current', 'left-nav.rail.item.background.current', 3],
  ['left-nav.rail.item.focus', 'left-nav.rail.item.background.current', 3],
  ...['left-nav.panel.background', 'left-nav.panel.item.background.hover', 'left-nav.panel.item.background.pressed'].flatMap((bg) => [
    ['left-nav.panel.item.text.default', bg, 4.5], ['left-nav.panel.item.focus', bg, 3],
  ]),
  ['left-nav.panel.item.text.current', 'left-nav.panel.item.background.current', 4.5],
  ['left-nav.panel.item.focus', 'left-nav.panel.item.background.current', 3],
  ['left-nav.panel.title', 'left-nav.panel.background', 4.5],
  ['left-nav.panel.toggle.icon', 'left-nav.panel.background', 3],
  ['left-nav.panel.powered-by.wordmark', 'left-nav.panel.background', 3],
  ['left-nav.panel.powered-by.wordmark-secondary', 'left-nav.panel.background', 3],
];

test('every component pairing meets WCAG contrast in all four combinations', () => {
  const failures = [];
  for (const c of COMBOS) {
    for (const [fg, bg, min] of COMPONENT_PAIRS) {
      const r = ratio(resolve(t, fg, c).value, resolve(t, bg, c).value);
      if (r < min) failures.push(`${c.brand}-${c.appearance}: ${fg} on ${bg} = ${r.toFixed(2)} < ${min}`);
    }
  }
  assert.deepEqual(failures, []);
});

test('every Figma component token that styles a component has a utility or is a size', () => {
  // Colors need a utility (or an arbitrary var); this lists the ones used by name in components, so a rename in Figma shows up here.
  const used = [
    'bg-checkbox-box', 'border-checkbox-box', 'border-checkbox-box-hover', 'bg-checkbox-box-pressed', 'bg-checkbox-selected', 'text-checkbox-label', 'text-checkbox-mark',
    'bg-radio-indicator', 'border-radio-indicator', 'border-radio-indicator-error', 'bg-radio-selected', 'text-radio-dot', 'text-radio-label',
    'text-radio-group-legend', 'text-radio-group-hint', 'text-radio-group-error', 'icon-radio-group-error',
    'bg-select', 'border-select', 'border-select-active', 'text-select-value', 'text-select-placeholder', 'icon-select', 'bg-select-list', 'border-select-list',
    'bg-select-option-hover', 'bg-select-option-selected', 'bg-select-option-highlighted', 'outline-select-option-highlight', 'text-select-option-check',
    'bg-text-field', 'border-text-field', 'border-text-field-active', 'border-text-field-error', 'icon-text-field',
    'text-text-button', 'text-text-button-pressed', 'bg-icon-button-hover', 'bg-icon-button-pressed', 'text-icon-button', 'text-icon-button-hover',
    'bg-left-nav-rail', 'bg-left-nav-rail-item-current', 'bg-left-nav-rail-item-hover', 'bg-left-nav-rail-item-pressed', 'outline-left-nav-rail-item',
    'icon-left-nav-rail-item', 'icon-left-nav-rail-item-current', 'text-left-nav-rail-item', 'text-left-nav-rail-item-current',
    'bg-left-nav-panel', 'bg-left-nav-panel-item-current', 'bg-left-nav-panel-item-hover', 'bg-left-nav-panel-item-pressed', 'outline-left-nav-panel-item',
    'text-left-nav-panel-item', 'text-left-nav-panel-item-current',
  ];
  const have = new Set();
  for (const [p] of t.component) for (const u of utilitiesFor(p, 'component')) have.add(u.name);
  assert.deepEqual(used.filter((u) => !have.has(u)), []);
});

test('typography has Label/Status strong for the current Left Navigation rail item', () => {
  const u = t.typography.get('type.label.status-strong');
  assert.equal(u.extensions.figmaTextStyle, 'Label/Status strong');
  assert.equal(u.value.fontWeight, '{font.weight.600}');
  assert.equal(u.value.fontSize, t.typography.get('type.label.status').value.fontSize);
});

test('typography has the Label/Control underline style used by the Text Button', () => {
  const u = t.typography.get('type.label.control-underline');
  assert.equal(u.extensions.textDecoration, 'underline');
  assert.equal(u.extensions.figmaTextStyle, 'Label/Control underline');
});

// ---------- Density, responsive and input (pilot, 1 Dec 2026; mirrored from the Figma Density, Responsive and Input collections)

const px = (path, ctx = {}) => parseFloat(resolve(t, path, { ...COMBOS[0], ...ctx }).value);

test('Comfortable reproduces the values approved before density existed (no visual change by default)', () => {
  const before = {
    'button.size.small.min-height': 32, 'button.size.medium.min-height': 40, 'button.size.large.min-height': 48,
    'text-field.size.small.height': 40, 'text-field.size.medium.height': 48,
    'select.size.small.height': 40, 'select.size.medium.height': 48,
    'select-option.min-height': 44, 'action-menu.trigger.size': 40,
    'density.control.padding-x.sm': 12, 'density.control.padding-x.md': 16, 'density.control.padding-x.lg': 20,
    'density.control.padding-y.sm': 4, 'density.control.padding-y.md': 8, 'density.control.padding-y.lg': 12,
    'density.form.label-gap': 4, 'density.menu.item.padding-y': 8,
  };
  for (const [path, v] of Object.entries(before)) assert.equal(px(path, { density: 'comfortable' }), v, path);
});

test('the density ladder: values per mode match the approved table', () => {
  const expected = {
    'density.control.height.sm': [32, 28, 40], 'density.control.height.md': [40, 32, 48], 'density.control.height.lg': [48, 40, 56],
    'density.table.row.min-height': [48, 32, 64], 'density.menu.item.min-height': [44, 32, 48], 'density.list.item.min-height': [48, 32, 64],
    'density.card.padding': [16, 12, 24], 'density.card.gap': [12, 8, 16], 'density.form.gap': [16, 8, 24], 'density.form.label-gap': [4, 4, 8],
    'density.layout.component-gap': [12, 8, 16], 'density.layout.section-gap': [24, 16, 32],
  };
  for (const [path, vals] of Object.entries(expected)) {
    assert.deepEqual(DIMENSIONS.density.modes.map((d) => px(path, { density: d })), vals, path);
  }
});

test('Size keeps its hierarchy in every density: small < medium < large, and compact < comfortable < spacious', () => {
  for (const d of DIMENSIONS.density.modes) {
    const [s, m, l] = ['small', 'medium', 'large'].map((z) => px(`button.size.${z}.min-height`, { density: d }));
    assert.ok(s < m && m < l, `${d}: ${s} < ${m} < ${l}`);
    assert.ok(px('text-field.size.small.height', { density: d }) < px('text-field.size.medium.height', { density: d }));
  }
  for (const z of ['sm', 'md', 'lg']) {
    const [comf, comp, spac] = DIMENSIONS.density.modes.map((d) => px(`density.control.height.${z}`, { density: d }));
    assert.ok(comp < comf && comf < spac, z);
  }
});

test('targets: every density control height meets WCAG 2.2 AA (24px); the touch floor is 44px and outranks density', () => {
  for (const d of DIMENSIONS.density.modes) for (const [path] of t.density[d]) {
    if (/(height|min-height)$/.test(path)) assert.ok(px(path, { density: d }) >= 24, `${d} ${path}`);
  }
  assert.equal(px('input.target.min-size', { input: 'pointer' }), 24);
  assert.equal(px('input.target.min-size', { input: 'touch' }), 44);
});

test('responsive grid: 4/8/12 columns, margins 16/24/32, gutters 16/24/24, breakpoints 768 and 1024', () => {
  const grid = Object.fromEntries(['mobile', 'tablet', 'desktop'].map((r) => [r, ['columns', 'margin', 'gutter'].map((k) => px(`responsive.grid.${k}`, { responsive: r }))]));
  assert.deepEqual(grid, { mobile: [4, 16, 16], tablet: [8, 24, 24], desktop: [12, 32, 24] });
  assert.deepEqual(BREAKPOINTS, { tablet: 768, desktop: 1024 });
});

test('density never changes typography, color, borders, radii or the focus ring', () => {
  for (const [path] of t.density.comfortable) assert.match(path, /^density\.(control|table|menu|list|card|form|layout)\./, path);
  for (const d of DIMENSIONS.density.modes) {
    for (const path of ['focus.ring-width', 'border-width.default', 'radius.control', 'checkbox.size.target', 'radio.size.target', 'logo-container.header.height', 'logo-container.link.min-size', 'action-menu.surface.width']) {
      assert.equal(px(path, { density: d }), px(path), `${path} must be density-invariant`);
    }
  }
});

test('a density token that aliases a semantic token is rejected, and so is a color aliasing density', () => {
  const bad = { ...t, density: { ...t.density, compact: new Map(t.density.compact) } };
  bad.density.compact.set('density.card.padding', { type: 'dimension', value: '{radius.control}' });
  assert.match(validate(bad).join('\n'), /bypasses tiers/);
  const bad2 = { ...t, component: new Map(t.component) };
  bad2.component.set('button.disabled.background', { type: 'color', value: '{density.card.padding}' });
  assert.match(validate(bad2).join('\n'), /only dimension tokens may alias density/);
});

test('generated CSS: one block per density, component tier re-declared on density scopes, touch floor by pointer', () => {
  build(); // generated/ is not committed, and CI runs the tests before the build
  const css = readFileSync(new URL('../src/generated/tokens.css', import.meta.url), 'utf8');
  assert.match(css, /:where\(:root\), \[data-vc-density="comfortable"\] \{/);
  assert.match(css, /\[data-vc-density="compact"\] \{/);
  assert.match(css, /\[data-vc-density="spacious"\] \{/);
  assert.match(css, /:where\(:root\), \[data-vc-brand\], \[data-vc-appearance\], \[data-vc-density\]/);
  assert.match(css, /@media \(any-pointer: coarse\) \{\s+:where\(:root\) \{\s+--vc-input-target-min-size: var\(--vc-size-44\);/);
  assert.match(css, /@media \(min-width: 48rem\)/);
  assert.match(css, /@media \(min-width: 64rem\)/);
});

// ---------- Avatar (Figma "Components / Avatar", synced 7 Dec 2026: 8 semantic color/identity/* tokens; parity 452 / 0x76e8e538)

const IDENTITY_HUES = ['teal', 'violet', 'magenta', 'forest'];

test('identity tint tokens alias hue primitives only, and never the brand slot (they must not change with the brand)', () => {
  for (const mode of ['light', 'dark']) {
    for (const h of IDENTITY_HUES) {
      for (const part of ['background', 'text']) {
        const tok = t.semantic[mode].get(`color.identity.${h}.${part}`);
        assert.ok(tok, `color.identity.${h}.${part} (${mode})`);
        assert.match(tok.value, new RegExp(`^\\{color\\.${h}\\.\\d+\\}$`), `${h}.${part} ${mode}`);
      }
    }
  }
  const vcube = COMBOS.filter((c) => c.brand === 'vcube');
  const custom = COMBOS.filter((c) => c.brand === 'custom');
  for (const [a, b] of vcube.map((c, i) => [c, custom[i]])) {
    for (const h of IDENTITY_HUES) for (const part of ['background', 'text']) {
      assert.equal(resolve(t, `color.identity.${h}.${part}`, a).value, resolve(t, `color.identity.${h}.${part}`, b).value, `${h}.${part} differs by brand`);
    }
  }
});

test('Avatar pairings meet WCAG contrast in all four combinations', () => {
  const pairs = [
    ...IDENTITY_HUES.map((h) => [`color.identity.${h}.text`, `color.identity.${h}.background`, 4.5]),
    // Neutral initials and the person icon (icon is a 3:1 graphic, held to the text bar)
    ['color.text.secondary', 'color.surface.subtle', 4.5],
    // AI avatar: sparkle icon and the text label on the info tint
    ['color.status.info.icon', 'color.status.info.background', 3],
    ['color.status.info.text', 'color.status.info.background', 4.5],
    // Avatar Button: name and role on the pressed / hover fill, focus ring on the fills it can sit on
    ['color.text.primary', 'color.surface.subtle', 4.5],
    ['color.text.secondary', 'color.surface.subtle', 4.5],
    ['color.text.primary', 'notification-button.background.expanded', 4.5],
    ['color.text.secondary', 'notification-button.background.expanded', 4.5],
    ['color.border.strong', 'color.surface.subtle', 3],
    ['button.focus.ring', 'color.surface.default', 3],
    ['button.focus.ring', 'color.surface.subtle', 3],
  ];
  const failures = [];
  for (const c of COMBOS) {
    for (const [fg, bg, min] of pairs) {
      const r = ratio(resolve(t, fg, c).value, resolve(t, bg, c).value);
      if (r < min) failures.push(`${c.brand}-${c.appearance}: ${fg} on ${bg} = ${r.toFixed(2)} < ${min}`);
    }
  }
  assert.deepEqual(failures, []);
});

test('Avatar utilities exist for every tint and the Large initials style is synced from Figma', () => {
  const have = new Set();
  for (const [p] of t.semantic.light) for (const u of utilitiesFor(p, 'semantic')) have.add(u.name);
  for (const h of IDENTITY_HUES) for (const u of [`bg-identity-${h}`, `text-identity-${h}`]) assert.ok(have.has(u), u);
  const l = t.typography.get('type.label.control-large');
  assert.equal(l.extensions.figmaTextStyle, 'Label/Control Large');
  assert.deepEqual([l.value.fontSize, l.value.lineHeight, l.value.fontWeight], ['{font.size.18}', '{font.line-height.24}', '{font.weight.500}']);
});

test('Status chip pairings meet WCAG contrast in all four combinations and ignore the brand', () => {
  const failures = [];
  for (const tone of ['neutral', 'info', 'success', 'warning', 'danger']) {
    const icon = `color.status.${tone}.icon`, fill = `color.status.${tone}.background`;
    // Glyph on its fill (Filled) and on the surfaces a Minimal chip can sit on; label on its fill.
    const pairs = [[icon, fill, 3], ...['color.surface.default', 'color.canvas.default', 'color.surface.subtle'].map((bg) => [icon, bg, 3]), ['color.text.primary', fill, 4.5]];
    for (const c of COMBOS) for (const [fg, bg, min] of pairs) {
      const r = ratio(resolve(t, fg, c).value, resolve(t, bg, c).value);
      if (r < min) failures.push(`${c.brand}-${c.appearance}: ${fg} on ${bg} = ${r.toFixed(2)} < ${min}`);
    }
    for (const appearance of ['light', 'dark']) for (const token of [icon, fill]) {
      assert.equal(resolve(t, token, { brand: 'vcube', appearance }).value, resolve(t, token, { brand: 'custom', appearance }).value, `${token} differs by brand`);
    }
  }
  assert.deepEqual(failures, []);
});

test('Delta indicator pairings meet WCAG contrast on every surface in all four combinations', () => {
  const failures = [];
  for (const [fg, min] of [['color.status.success.icon', 3], ['color.status.danger.icon', 3], ['color.text.secondary', 4.5], ['color.text.primary', 4.5]]) {
    for (const bg of ['color.surface.default', 'color.canvas.default', 'color.surface.subtle']) for (const c of COMBOS) {
      const r = ratio(resolve(t, fg, c).value, resolve(t, bg, c).value);
      if (r < min) failures.push(`${c.brand}-${c.appearance}: ${fg} on ${bg} = ${r.toFixed(2)} < ${min}`);
    }
  }
  assert.deepEqual(failures, []);
});

test('Snackbar pairings meet WCAG contrast in all four combinations', () => {
  const failures = [];
  const icons = ['neutral', 'info', 'success', 'warning', 'danger'].map((t) => [`color.status.${t}.icon`, 3]);
  // The container border is separation only, so it is not measured.
  for (const [fg, min] of [...icons, ['color.text.primary', 4.5], ['text-button.text.default', 4.5], ['icon-button.foreground.default', 3], ['button.focus.ring', 3]]) {
    for (const c of COMBOS) {
      const r = ratio(resolve(t, fg, c).value, resolve(t, 'color.surface.raised', c).value);
      if (r < min) failures.push(`${c.brand}-${c.appearance}: ${fg} = ${r.toFixed(2)} < ${min}`);
    }
  }
  assert.deepEqual(failures, []);
});

test('Stepper and Tracker pairings meet WCAG contrast in all four combinations', () => {
  const surface = 'color.surface.default', hover = 'color.surface.subtle';
  const pairs = [
    ...['color.text.primary', 'color.text.secondary', 'color.status.danger.emphasis'].flatMap((fg) => [[fg, surface, 4.5], [fg, hover, 4.5]]),
    ['progress.indicator.current.text', 'progress.indicator.current.background', 4.5],
    ['progress.indicator.upcoming.text', 'progress.indicator.upcoming.background', 4.5],
    ['progress.indicator.completed.icon', 'progress.indicator.completed.background', 3],
    ['progress.indicator.error.icon', 'progress.indicator.error.background', 3],
    ['progress.indicator.skipped.icon', 'progress.indicator.upcoming.background', 3],
    ['progress.indicator.cancelled.icon', 'progress.indicator.cancelled.background', 3],
    ...['progress.indicator.upcoming.border', 'progress.indicator.skipped.border', 'progress.connector.filled', 'progress.connector.empty', 'color.focus.ring'].flatMap((fg) => [[fg, surface, 3], [fg, hover, 3]]),
  ];
  const lum = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
  const failures = [];
  for (const combo of COMBOS) {
    for (const [fg, bg, min] of pairs) {
      const [a, b] = [fg, bg].map((p) => lum(resolve(t, p, combo).value)).sort((x, y) => y - x);
      const ratio = (a + 0.05) / (b + 0.05);
      if (ratio < min) failures.push(`${combo.brand}-${combo.appearance}: ${fg} on ${bg} = ${ratio.toFixed(2)}`);
    }
  }
  assert.deepEqual(failures, []);
});
