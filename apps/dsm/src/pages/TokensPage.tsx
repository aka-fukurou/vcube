import { useMemo, useState } from 'react';
import { tokens, tokenStatus, typography } from '@vcube/ui';
import { Card, Code, Notes, PageHeader, Section } from '../components';

const TIERS = [
  ['Primitives', 'primitive', 'Raw values only: ramps, spacing, radius, borders, type sizes.', 'raw values'],
  ['Brand slot', 'brand', 'brand/50–950, re-declared per brand (VCube blue, Custom forest green).', 'primitives'],
  ['Semantic', 'semantic', 'Intent: surface, text, action, focus, inventory, status, feedback, plus density, responsive and input.', 'brand slot or primitives'],
  ['Component', 'component', 'Per-component values such as button/primary/background/default.', 'semantic tokens only (two approved allowances)'],
] as const;

const link = 'rounded-small text-link underline underline-offset-2 focus-visible:focus-ring';

export function TokensPage() {
  const [q, setQ] = useState('');
  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return needle ? tokens.filter((t) => t.figma.toLowerCase().includes(needle) || t.cssVar.includes(needle)) : [];
  }, [q]);
  return (
    <>
      <PageHeader title="Tokens" intro={`${tokens.length} variables and ${typography.length} text styles, generated from the token JSON in packages/ui/tokens. They mirror the Figma file (${tokenStatus.source}); values are provisional.`} />
      <Section title="Three tiers" intro="Aliases are kept in code, so a change to one primitive flows through every tier above it.">
        <div className="relative overflow-x-auto rounded-container border border-subtle">
          <table className="w-full min-w-[44rem] border-collapse text-left">
            <thead className="bg-surface-subtle"><tr>{['Tier', 'Tokens', 'What it holds', 'May alias'].map((h) => <th key={h} scope="col" className="px-3 py-2 type-heading-group">{h}</th>)}</tr></thead>
            <tbody>
              {TIERS.map(([name, tier, what, alias]) => (
                <tr key={tier} className="border-t border-subtle bg-surface align-top">
                  <th scope="row" className="px-3 py-2 text-left type-heading-group">{name}</th>
                  <td className="px-3 py-2 type-data-value">{tokens.filter((t) => t.tier === tier).length}</td>
                  <td className="px-3 py-2 type-body-compact">{what}</td>
                  <td className="px-3 py-2 type-body-compact">{alias}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Notes items={[
          'npm run tokens fails on any alias that skips a tier, for example a component token pointing at brand.600.',
          'Allowance 1: a component token of type dimension may hold a raw px size, such as action-menu.surface.width = 220px.',
          'Allowance 2: the single color logo-container.backing.background may alias the primitive color.white. No other component color may bypass the semantic tier.',
          'Meaning colors (inventory condition, order status, feedback) never alias the brand slot.',
        ]} />
      </Section>
      <Section title="Naming" intro="The Figma path is the JSON path with dots, and the CSS variable with hyphens.">
        <Card className="flex flex-col gap-2">
          <p className="type-body-compact"><code className="type-data-value">color/action/primary/background</code> → <code className="type-data-value">color.action.primary.background</code> → <code className="type-data-value">--vc-color-action-primary-background</code> → <code className="type-data-value">bg-action-primary</code></p>
        </Card>
        <Notes items={[
          'Color utilities: the CSS property first (bg-, text-, border-, icon-), then the path, dropping color/, the property word and default.',
          'Component tokens: the property word moves to the front, so action-menu/item/icon/disabled becomes icon-action-menu-item-disabled.',
          'Sizes and radii have no utility; reference them as var(--vc-…).',
          'The build fails if two tokens would produce the same utility.',
        ]} />
      </Section>
      <Section title="Modes" intro="Each setting is its own mode, and none changes another.">
        <div className="relative overflow-x-auto rounded-container border border-subtle">
          <table className="w-full min-w-[40rem] border-collapse text-left">
            <thead className="bg-surface-subtle"><tr>{['Setting', 'Attribute', 'Values', 'What it changes'].map((h) => <th key={h} scope="col" className="px-3 py-2 type-heading-group">{h}</th>)}</tr></thead>
            <tbody>
              {[
                ['Brand', 'data-vc-brand', 'vcube, custom', 'The brand slot. Custom is a test brand.'],
                ['Appearance', 'data-vc-appearance', 'light, dark', 'Semantic tokens.'],
                ['Density', 'data-vc-density', 'compact, comfortable (default), spacious', 'Spacing and control dimensions only. Never type, color, borders, radii or focus.'],
                ['Responsive', 'viewport (768 / 1024 px)', 'mobile, tablet, desktop', 'Layout. Never sets density.'],
                ['Input', 'pointer type', '24 px pointer, 44 px when any pointer is coarse', 'The touch floor. It outranks density: controls use max(size token, target).'],
              ].map((r) => (
                <tr key={r[0]} className="border-t border-subtle bg-surface align-top">
                  <th scope="row" className="px-3 py-2 text-left type-heading-group">{r[0]}</th>
                  {r.slice(1).map((c, i) => <td key={i} className="px-3 py-2 type-body-compact wrap-anywhere">{c}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="type-body-compact text-secondary">Live specimens: <a className={link} href="#/foundations/themes">Themes</a> and <a className={link} href="#/foundations/density-responsive">Density & Responsive</a>. A theme scope always sets both brand and appearance (<code className="type-data-value">ThemeScope</code> or <code className="type-data-value">applyTheme()</code>).</p>
      </Section>
      <Section title="Find a token" intro="Search by Figma name or CSS variable. The Colors page has a token inspector that shows the alias chain and contrast in the active theme.">
        <label className="flex max-w-[28rem] flex-col gap-1">
          <span className="type-label-control">Search tokens</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="for example action-primary" className="min-h-10 rounded-control border border-default bg-surface px-3 type-body-compact focus-visible:focus-ring" />
        </label>
        <p className="type-meta-default text-secondary" aria-live="polite" data-testid="token-count">{q.trim() ? `${rows.length} match${rows.length === 1 ? '' : 'es'}${rows.length > 25 ? ', showing the first 25' : ''}` : 'Type to search.'}</p>
        {rows.length > 0 && (
          <div className="relative overflow-x-auto rounded-container border border-subtle">
            <table className="w-full min-w-[44rem] border-collapse text-left">
              <thead className="bg-surface-subtle"><tr>{['Figma name', 'Tier', 'CSS variable', 'Tailwind'].map((h) => <th key={h} scope="col" className="px-3 py-2 type-heading-group">{h}</th>)}</tr></thead>
              <tbody>
                {rows.slice(0, 25).map((t) => (
                  <tr key={t.path} className="border-t border-subtle bg-surface align-top">
                    <td className="px-3 py-2 type-data-value wrap-anywhere">{t.figma}</td>
                    <td className="px-3 py-2 type-body-compact">{t.tier}</td>
                    <td className="px-3 py-2 type-data-value wrap-anywhere">{t.cssVar}</td>
                    <td className="px-3 py-2 type-data-value wrap-anywhere">{t.utilities.length ? t.utilities.join(', ') : 'none'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>
      <Section title="Editing tokens">
        <Code>{`# 1. Change the value in Figma first.
# 2. Then change packages/ui/tokens/*.json.
npm run tokens           # regenerate CSS, Tailwind utilities and the manifest
npm test                 # tier rules, anchors, button trace, contrast in all four themes
npm run figma:checksum   # compare the count and hash with Figma`}</Code>
        <p className="type-body-compact text-secondary">Never edit packages/ui/src/generated by hand. The sync baseline and history are on the <a className={link} href="#/status">Figma sync status</a> page.</p>
      </Section>
    </>
  );
}
