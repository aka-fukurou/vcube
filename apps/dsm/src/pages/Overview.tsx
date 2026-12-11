import { tokens, tokenStatus } from '@vcube/ui';
import { Card, Code, PageHeader, Section, StatusBadge } from '../components';
import { DOCS, STATUS_HELP, STATUS_LABEL, type DocStatus } from '../lib/docs';

const count = (tier: string) => tokens.filter((t) => t.tier === tier).length;
const link = 'rounded-small text-link underline underline-offset-2 focus-visible:focus-ring';

export function Overview() {
  const components = DOCS.filter((d) => d.exports);
  const by = (s: DocStatus) => components.filter((d) => d.status === s).length;
  return (
    <>
      <PageHeader
        title="VCube Design System Manual"
        intro="The working reference for VCube V2, the design system for VantageCube, a B2B supply-chain exchange platform. It documents foundations, tokens and live components rendered from the same @vcube/ui library the dashboard will use. Switch Brand and Appearance in the top bar and every example updates in place."
      />
      <dl className="-mt-6 mb-16 grid gap-4 @min-[40rem]:grid-cols-2 @min-[56rem]:grid-cols-3" data-testid="overview-facts">
        {[
          ['System', 'VCube Design System V2, for VantageCube'],
          ['Status', 'In progress. Token values are provisional until the design owner reviews the four themes'],
          ['Themes', 'Brand (VCube, Custom test brand) by appearance (Light, Dark)'],
          ['Token model', 'Primitives and brand slot, then semantic, then component'],
          ['Accessibility', 'Contrast tested in all four themes; keyboard and focus on every control'],
          ['Source of truth', 'The Figma file, then the token JSON, then the library'],
        ].map(([k, v]) => (
          <div key={k} className="rounded-container border border-subtle bg-surface px-5 py-4">
            <dt className="type-label-status uppercase tracking-wide text-secondary">{k}</dt>
            <dd className="mt-1 type-body-compact">{v}</dd>
          </div>
        ))}
      </dl>
      <Section title="What VCube is" intro="A white-label design system: one set of components whose look comes entirely from token values.">
        <div className="grid gap-6 @min-[48rem]:grid-cols-3">
          {[
            ['Tokens, not overrides', 'Primitives, a brand slot, semantic tokens and component tokens. Components bind component or semantic tokens only, so a theme changes values and never classes or props.'],
            ['Brand and appearance are independent', 'Brand (VCube, or the Custom test brand) and appearance (Light, Dark) combine into four themes. Density and responsive modes are separate settings again.'],
            ['Meaning never rests on color alone', 'Inventory condition, order status and feedback colors never alias the brand. A word, and an icon shape where it helps, always carries the meaning.'],
          ].map(([t, d]) => (
            <Card key={t} className="flex flex-col gap-1">
              <h3 className="type-heading-group">{t}</h3>
              <p className="type-body-compact">{d}</p>
            </Card>
          ))}
        </div>
      </Section>
      <Section title="Who it serves" intro="Three readers, each with a starting point.">
        <div className="grid gap-6 @min-[48rem]:grid-cols-3">
          <Card className="flex flex-col gap-2">
            <h3 className="type-heading-group">Designers</h3>
            <p className="type-body-compact">Check what a component does, which states exist and what is still under review. Figma holds the values; this manual shows them live in all four themes.</p>
            <p className="type-body-compact"><a className={link} href="#/foundations/colors">Colors</a> · <a className={link} href="#/components">Component index</a> · <a className={link} href="#/guidelines">Guidelines</a></p>
          </Card>
          <Card className="flex flex-col gap-2">
            <h3 className="type-heading-group">Developers</h3>
            <p className="type-body-compact">Import from the public entry point, wrap a subtree in a theme scope, and style only with token-backed utilities. Every component page lists its exports and source folder.</p>
            <p className="type-body-compact"><a className={link} href="#/getting-started">Getting started</a> · <a className={link} href="#/foundations/tokens">Tokens</a> · <a className={link} href="#/accessibility">Accessibility</a></p>
          </Card>
          <Card className="flex flex-col gap-2">
            <h3 className="type-heading-group">Reviewers</h3>
            <p className="type-body-compact">Every page carries a review label, so you can tell which guidance is approved and which is still a draft. Open design questions sit at the end of the page they affect.</p>
            <p className="type-body-compact"><a className={link} href="#/overview/review-status">Review status</a> · <a className={link} href="#/status">Figma sync status</a></p>
          </Card>
        </div>
      </Section>
      <Section title="How Figma, code and this manual relate" intro="One direction of authority: Figma, then the token JSON, then the library, then this manual.">
        <ol className="grid gap-6 @min-[48rem]:grid-cols-3">
          {[
            ['1. Figma file', 'VCube Design System V2 is the authority for token values and component properties. Values change here first.'],
            ['2. Code library', `packages/ui holds the token JSON (${tokens.length} variables, checked against Figma by checksum) and the React components in @vcube/ui.`],
            ['3. This manual', 'A static site that renders the real @vcube/ui components, imported only from the public entry point. Nothing here is a mock-up.'],
          ].map(([t, d]) => (
            <li key={t} className="list-none">
              <Card className="flex h-full flex-col gap-1">
                <h3 className="type-heading-group">{t}</h3>
                <p className="type-body-compact">{d}</p>
              </Card>
            </li>
          ))}
        </ol>
        <p className="type-body-compact max-w-[80ch] text-secondary">A difference between Figma and code is a defect in one of them. Known differences that affect how you use a component are listed under <a className={link} href="#/guidelines/figma-and-code-differences">Guidelines → Figma and code differences</a>.</p>
      </Section>
      <Section title="Review status" intro={`Review labels follow the approvals recorded in the repository (docs/handoff.md, as of 8 Dec 2026), not this manual’s authors. Of ${components.length} components: ${by('approved')} design approved, ${by('open-items')} approved with open items, ${by('review')} awaiting review.`}>
        <div className="grid gap-6 @min-[48rem]:grid-cols-3">
          {(['approved', 'open-items', 'review'] as DocStatus[]).map((k) => (
            <Card key={k} className="flex flex-col items-start gap-2" data-status-legend={k}>
              <StatusBadge status={k} />
              <p className="type-body-compact">{STATUS_HELP[k]}</p>
              <span className="sr-only">{STATUS_LABEL[k]}</span>
            </Card>
          ))}
        </div>
        <Card className="flex flex-col gap-1">
          <p className="type-body-compact"><strong className="type-heading-group">Token values are provisional.</strong> They mirror the Figma file ({tokenStatus.source}) exactly, and stay provisional until the design owner reviews the four themes in this manual. A “Design approved” label on a component does not make its colors final.</p>
        </Card>
      </Section>
      <Section title="The library in numbers" intro="Counted from the generated token manifest and this manual’s registry.">
        <div className="grid gap-6 @min-[48rem]:grid-cols-4">
          {[
            ['Primitives', `${count('primitive')}`, 'Raw ramps, spacing, radius, borders, type sizes.'],
            ['Brand slot', `${count('brand')}`, 'brand/50–950 → blue (VCube) or forest (Custom).'],
            ['Semantic', `${count('semantic')}`, 'Intent: surface, text, action, focus, inventory, status, feedback.'],
            ['Component', `${count('component')}`, 'button/primary/*, aliasing semantic tokens only.'],
          ].map(([t, n, d]) => (
            <Card key={t} className="flex flex-col gap-1">
              <h3 className="type-heading-group">{t}</h3>
              <p className="type-meta-default text-secondary">{n} tokens</p>
              <p className="type-body-compact">{d}</p>
            </Card>
          ))}
        </div>
        <p className="type-body-compact text-secondary">{components.length} component pages cover {components.reduce((n, d) => n + (d.exports?.split(',').length ?? 0), 0)} public exports. See the <a className={link} href="#/components">component index</a>.</p>
      </Section>
      <Section title="Theme switching" intro="Brand and appearance are independent attributes. A theme scope carries both, so every tier re-resolves on that element. Classes and React props never change.">
        <Code>{`<html data-vc-brand="vcube" data-vc-appearance="light">   // whole app

import { ThemeScope } from '@vcube/ui';
<ThemeScope brand="custom" appearance="dark"> … </ThemeScope>   // any subtree`}</Code>
      </Section>
    </>
  );
}
