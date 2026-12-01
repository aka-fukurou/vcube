import { describe, it, expect } from 'vitest';
import { parseCss, rulesFor, simulate, readText, readJson } from './helpers/css.mjs';

const css = readText('dist/tokens.css');
const rules = parseCss(css);
const tokensJson = readJson('dist/tokens.json');
const { collections } = readJson('src/figma/variables.json');
const { textStyles, effectStyles } = readJson('src/figma/styles.json');
const meta = readJson('src/figma/meta.json');

const allVars = collections.flatMap((c) => c.variables.map((v) => ({ ...v, collection: c.name })));
const rootDecls = rules.find(
  (r) => !r.media && r.selectors.length === 1 && r.selectors[0] === ':root',
).decls;
const webName = (v) => v.codeSyntax.WEB.replace(/^var\((.*)\)$/, '$1');

describe('snapshot', () => {
  it('matches the expected Figma counts', () => {
    expect(meta.counts).toMatchObject({
      Primitives: 147,
      Semantic: 82,
      Component: 128,
      Density: 19,
      Responsive: 4,
      Input: 1,
      Brand: 11,
      total: 392,
      textStyles: 13,
      effectStyles: 4,
    });
    expect(allVars).toHaveLength(392);
    expect(effectStyles.map((s) => s.name).sort()).toEqual([
      'Elevation/Modal',
      'Elevation/Overlay',
      'Elevation/Raised',
      'Focus/Ring',
    ]);
  });
  it('has a header marking the file as generated, with timestamp', () => {
    expect(css).toMatch(/GENERATED FILE - do not edit/);
    expect(css).toContain(meta.snapshotAt);
  });
});

describe('every variable is emitted', () => {
  it('declares all 392 variables under their WEB code syntax name in :root', () => {
    const missing = allVars.filter((v) => !(webName(v) in rootDecls)).map((v) => v.name);
    expect(missing).toEqual([]);
    for (const v of allVars) expect(webName(v)).toBe(`--vc-${v.name.replace(/\//g, '-')}`);
  });
  it('lists every variable in tokens.json', () => {
    expect(Object.keys(tokensJson.tokens)).toHaveLength(392);
  });
});

describe('aliases', () => {
  it('are emitted as var() references, never resolved', () => {
    let checked = 0;
    for (const v of allVars) {
      const modes = Object.keys(v.valuesByMode);
      const def = v.valuesByMode[modes[0]];
      if (def && typeof def === 'object' && 'alias' in def) {
        checked++;
        expect(rootDecls[webName(v)]).toBe(`var(--vc-${def.alias.replace(/\//g, '-')})`);
      } else {
        expect(rootDecls[webName(v)]).not.toMatch(/var\(/);
      }
    }
    expect(checked).toBeGreaterThan(200);
  });
  it('use px only where expected and keep weights/columns unitless', () => {
    expect(rootDecls['--vc-space-4']).toBe('16px');
    expect(rootDecls['--vc-radius-full']).toBe('9999px');
    expect(rootDecls['--vc-font-weight-600']).toBe('600');
    expect(rootDecls['--vc-responsive-grid-columns']).toBe('12');
    expect(rootDecls['--vc-responsive-container-max-width']).toBe('1440px');
    expect(rootDecls['--vc-font-family-sans']).toBe('Inter');
    expect(rootDecls['--vc-color-white']).toBe('#ffffff');
  });
});

describe('mode blocks', () => {
  const plain = [
    '[data-vc-brand="vcube"]',
    '[data-vc-brand="custom"]',
    '[data-vc-theme="light"]',
    '[data-vc-theme="dark"]',
    '[data-vc-density="compact"]',
    '[data-vc-density="comfortable"]',
    '[data-vc-density="spacious"]',
    '[data-vc-viewport="mobile"]',
    '[data-vc-viewport="tablet"]',
    '[data-vc-viewport="desktop"]',
    '[data-vc-input="touch"]',
    '[data-vc-input="pointer"]',
  ];
  it.each(plain)('has a %s block', (s) => {
    expect(rulesFor(rules, s).length).toBeGreaterThan(0);
  });
  it('has the media-query blocks on :root', () => {
    expect(rulesFor(rules, ':root', '(max-width: 767px)')).toHaveLength(1);
    expect(rulesFor(rules, ':root', '(min-width: 768px) and (max-width: 1199px)')).toHaveLength(1);
    expect(rulesFor(rules, ':root', '(pointer: coarse)')).toHaveLength(1);
    expect(
      rulesFor(rules, ':root', '(max-width: 767px)')[0].decls['--vc-responsive-grid-columns'],
    ).toBe('4');
    expect(
      rulesFor(rules, ':root', '(min-width: 768px) and (max-width: 1199px)')[0].decls[
        '--vc-responsive-grid-columns'
      ],
    ).toBe('8');
  });
  it(':root carries the default modes', () => {
    expect(rootDecls['--vc-brand-600']).toBe('var(--vc-color-blue-600)');
    expect(rootDecls['--vc-color-surface-default']).toBe('var(--vc-color-white)');
    expect(rootDecls['--vc-density-card-padding']).toBe('var(--vc-space-4)');
    expect(rootDecls['--vc-responsive-grid-columns']).toBe('12');
    expect(rootDecls['--vc-input-target-min-size']).toBe('var(--vc-size-24)');
  });
});

describe('cascade re-declaration (alias graph)', () => {
  it('re-declares semantic and component tokens under brand scopes', () => {
    for (const s of ['[data-vc-brand="custom"]', '[data-vc-brand="vcube"]']) {
      const decls = Object.assign({}, ...rulesFor(rules, s).map((r) => r.decls));
      expect(decls['--vc-color-action-primary-background']).toBe('var(--vc-brand-600)');
      expect(decls['--vc-button-primary-background-default']).toBe(
        'var(--vc-color-action-primary-background)',
      );
      expect(decls['--vc-button-focus-ring']).toBe('var(--vc-color-focus-ring)');
      expect(decls['--vc-focus-ring-shadow']).toContain('var(--vc-color-focus-ring)');
    }
    expect(
      Object.assign({}, ...rulesFor(rules, '[data-vc-brand="custom"]').map((r) => r.decls))[
        '--vc-brand-600'
      ],
    ).toBe('var(--vc-color-forest-600)');
  });
  it('declares dark-theme brand-dependent tokens for brand scopes inside a dark ancestor', () => {
    const sel = '[data-vc-theme="dark"] [data-vc-brand="custom"]:not([data-vc-theme])';
    const r = rules.find((x) => x.selectors.includes(sel));
    expect(r).toBeTruthy();
    expect(r.selectors).toContain('[data-vc-brand="custom"][data-vc-theme="dark"]');
    expect(r.decls['--vc-color-action-primary-background']).toBe('var(--vc-brand-300)');
  });
  it('re-declares density-dependent tokens under every density selector', () => {
    for (const mode of ['compact', 'comfortable', 'spacious']) {
      const decls = rulesFor(rules, `[data-vc-density="${mode}"]`)[0].decls;
      expect(decls['--vc-button-size-small-min-height']).toBe(
        'var(--vc-density-control-height-sm)',
      );
      expect(decls['--vc-button-size-medium-min-height']).toBe(
        'var(--vc-density-control-height-md)',
      );
      expect(decls['--vc-button-size-large-min-height']).toBe(
        'var(--vc-density-control-height-lg)',
      );
      expect(decls['--vc-select-option-min-height']).toBe('var(--vc-density-menu-item-min-height)');
      expect(decls['--vc-density-card-padding']).toBeDefined();
    }
    expect(
      rulesFor(rules, '[data-vc-density="compact"]')[0].decls['--vc-density-control-height-sm'],
    ).toBe('var(--vc-size-28)');
  });
  it('does not re-declare mode-independent tokens in mode scopes', () => {
    const brand = rulesFor(rules, '[data-vc-brand="custom"]')[0].decls;
    expect(brand['--vc-color-white']).toBeUndefined();
    expect(brand['--vc-space-4']).toBeUndefined();
    expect(brand['--vc-color-border-default']).toBeUndefined();
    const density = rulesFor(rules, '[data-vc-density="compact"]')[0].decls;
    expect(density['--vc-color-action-primary-background']).toBeUndefined();
  });
});

describe('cascade simulation (nested scopes resolve to the right values)', () => {
  const A = 'data-vc-brand',
    T = 'data-vc-theme',
    D = 'data-vc-density';
  const bg = '--vc-color-action-primary-background';
  it('default root', () => {
    const c = simulate(rules, [{}, {}]);
    expect(c(1, '--vc-button-primary-background-default')).toBe('#0258d5');
  });
  it('custom brand nested in a dark root resolves to the dark forest colour', () => {
    const c = simulate(rules, [{ attrs: { [T]: 'dark' } }, { attrs: { [A]: 'custom' } }]);
    expect(c(1, bg)).toBe('#9fd474');
    expect(c(1, '--vc-button-primary-background-default')).toBe('#9fd474');
    expect(c(0, bg)).toBe('#9bc2ff'); // root stays VCube dark (blue-300)
  });
  it('custom brand nested in a light root resolves to forest-600', () => {
    const c = simulate(rules, [{}, { attrs: { [A]: 'custom' } }]);
    expect(c(1, bg)).toBe('#3c7817');
  });
  it('dark theme nested inside a custom brand keeps the custom brand', () => {
    const c = simulate(rules, [{ attrs: { [A]: 'custom' } }, { attrs: { [T]: 'dark' } }]);
    expect(c(1, bg)).toBe('#9fd474');
    expect(c(0, bg)).toBe('#3c7817');
  });
  it('same-element brand and theme', () => {
    const c = simulate(rules, [{ attrs: { [A]: 'custom', [T]: 'dark' } }]);
    expect(c(0, bg)).toBe('#9fd474');
  });
  it('an explicit light scope on the element beats a dark ancestor', () => {
    const c = simulate(rules, [
      { attrs: { [T]: 'dark' } },
      { attrs: { [A]: 'custom', [T]: 'light' } },
    ]);
    expect(c(1, bg)).toBe('#3c7817');
  });
  it('brand reset to vcube inside a custom scope', () => {
    const c = simulate(rules, [{ attrs: { [A]: 'custom' } }, { attrs: { [A]: 'vcube' } }]);
    expect(c(1, bg)).toBe('#0258d5');
  });
  it('density scope updates the button size even when only density is redefined', () => {
    const c = simulate(rules, [{}, { attrs: { [D]: 'compact' } }, { attrs: { [D]: 'spacious' } }]);
    expect(c(0, '--vc-button-size-small-min-height')).toBe('32px');
    expect(c(1, '--vc-button-size-small-min-height')).toBe('28px');
    expect(c(2, '--vc-button-size-small-min-height')).toBe('40px');
    expect(c(1, '--vc-density-card-padding')).toBe('12px');
    expect(c(2, '--vc-density-card-padding')).toBe('24px');
  });
});

describe('resolved values (tokens.json) match Figma', () => {
  const t = tokensJson.tokens;
  it('light theme (tokens keyed by the axes they depend on)', () => {
    expect(t['color/surface/default'].axes).toEqual(['theme']);
    expect(t['color/surface/default'].values.light).toBe('#ffffff');
    expect(t['color/border/subtle'].values.light).toBe('#cdd9e8');
  });
  it('dark theme', () => {
    expect(t['color/surface/raised'].values.dark).toBe('#2e3c4e');
    expect(t['color/border/on-raised'].values.dark).toBe('#46576c');
  });
  it('custom brand', () => {
    expect(t['color/action/primary/background'].axes).toEqual(['brand', 'theme']);
    expect(t['color/action/primary/background'].values['custom/light']).toBe('#3c7817');
    expect(t['color/action/primary/background'].values['custom/dark']).toBe('#9fd474');
    expect(t['color/action/primary/background'].values['vcube/light']).toBe('#0258d5');
  });
  it('radius and density', () => {
    expect(t['radius/large'].value).toBe(16);
    expect(t['radius/large'].unit).toBe('px');
    expect(t['density/card/padding'].axes).toEqual(['density']);
    expect(t['density/card/padding'].values).toEqual({
      comfortable: 16,
      compact: 12,
      spacious: 24,
    });
  });
  it('density components resolve through the alias chain', () => {
    expect(t['button/size/small/min-height'].values).toEqual({
      comfortable: 32,
      compact: 28,
      spacious: 40,
    });
  });
});

describe('effect and text styles', () => {
  it('emits elevation box-shadows with rgba colours', () => {
    expect(rootDecls['--vc-elevation-raised']).toBe(
      '0 1px 2px 0 rgba(15, 20, 28, 0.06), 0 2px 6px 0 rgba(15, 20, 28, 0.08)',
    );
    for (const n of ['raised', 'overlay', 'modal'])
      expect(rootDecls[`--vc-elevation-${n}`]).toMatch(/^0 \d+px \d+px 0 rgba\(/);
  });
  it('emits the focus ring using bound colour variables', () => {
    expect(rootDecls['--vc-focus-ring-shadow']).toBe(
      '0 0 0 2px var(--vc-color-surface-default), 0 0 0 4px var(--vc-color-focus-ring)',
    );
  });
  it('emits every text style property, using bound variables', () => {
    expect(textStyles).toHaveLength(13);
    for (const s of textStyles) {
      const k = s.name.toLowerCase().replace(/[\s/]+/g, '-');
      for (const p of [
        'font-family',
        'font-size',
        'line-height',
        'font-weight',
        'letter-spacing',
      ]) {
        expect(rootDecls[`--vc-text-${k}-${p}`], `${k}-${p}`).toBeDefined();
      }
    }
    expect(rootDecls['--vc-text-heading-group-font-size']).toBe('var(--vc-font-size-14)');
    expect(rootDecls['--vc-text-heading-group-line-height']).toBe('var(--vc-font-line-height-20)');
    expect(rootDecls['--vc-text-heading-group-font-weight']).toBe('600');
    expect(rootDecls['--vc-text-heading-section-font-size']).toBe('var(--vc-font-size-18)');
    expect(rootDecls['--vc-text-body-compact-font-weight']).toBe('400');
    expect(rootDecls['--vc-text-data-value-strong-font-weight']).toBe('600');
    expect(rootDecls['--vc-text-title-page-font-weight']).toBe('700');
    expect(rootDecls['--vc-text-label-control-underline-text-decoration']).toBe('underline');
  });
  it('provides the custom properties the React package consumes', () => {
    for (const n of [
      '--vc-density-card-gap',
      '--vc-density-card-padding',
      '--vc-radius-large',
      '--vc-border-width-default',
      '--vc-space-1',
      '--vc-color-border-on-raised',
      '--vc-elevation-raised',
      '--vc-text-body-compact-letter-spacing',
      '--vc-text-heading-section-line-height',
    ]) {
      expect(rootDecls[n], n).toBeDefined();
    }
  });
});
