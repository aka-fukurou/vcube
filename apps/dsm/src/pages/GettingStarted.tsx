import { Code, FIGMA_FILE, Notes, PageHeader, Section } from '../components';

const link = 'rounded-small text-link underline underline-offset-2 focus-visible:focus-ring';
const MAPPING = [
  ['color/action/primary/background', '--vc-color-action-primary-background', 'bg-action-primary'],
  ['color/action/primary/background-hover', '--vc-color-action-primary-background-hover', 'hover:bg-action-primary-hover'],
  ['color/text/on-action', '--vc-color-text-on-action', 'text-on-action'],
  ['color/surface/default', '--vc-color-surface-default', 'bg-surface'],
  ['color/border/default', '--vc-color-border-default', 'border border-default'],
  ['color/status/info/text', '--vc-color-status-info-text', 'text-status-info'],
  ['button/primary/background/default', '--vc-button-primary-background-default', 'bg-button-primary'],
  ['radius/control', '--vc-radius-control', 'rounded-control'],
  ['space/4', '--vc-space-4', 'p-4, gap-4 (Tailwind spacing × 4px)'],
  ['Text style "Data/Value strong"', '--vc-type-data-value-strong-*', 'type-data-value-strong'],
];

export function GettingStarted() {
  return (
    <>
      <PageHeader title="Getting started" intro="Where designers and developers begin, and the one naming rule that connects Figma, CSS and Tailwind." />
      <Section title="For designers">
        <Notes items={[
          <>Open the <a className={link} href={FIGMA_FILE} target="_blank" rel="noreferrer">VCube Design System V2 Figma file<span className="sr-only"> (opens in a new tab)</span></a>. Pages are named like this manual’s groups: Foundations, then Components / Buttons, Forms, Menus, Branding, Cards, Tables, Avatar, Indicators and Navigation, and Patterns.</>,
          'Values change in Figma first. This manual and the code follow, and a checksum confirms they match.',
          'Use the Brand and Appearance controls in the top bar to see any page in all four themes, and the preview controls on Density & Responsive to see the three densities, before you review it.',
          'A page’s review label tells you whether its guidance is approved. Read the open items in its note before you design against it.',
          'The Figma file has components with no component in code yet (for example Status chip, Snackbar, Breadcrumb, Side panel and Page Template). They are listed in the Figma-only table on the component index, with what the Figma file records about each.',
        ]} />
      </Section>
      <Section title="For developers" intro="The library is private and not published to any registry. Work from the repository.">
        <Code>{`npm install
npm run dev        # this manual at http://localhost:5173
npm run build      # tokens, typecheck, then the static site in apps/dsm/dist
npm run preview    # serve the static build at http://localhost:4173
npm test           # token tiers, anchors, button trace, contrast in all four themes`}</Code>
        <Code>{`import '@vcube/ui/styles.css';
import { Button, ThemeScope, DensityScope } from '@vcube/ui';

// Every theme scope sets BOTH brand and appearance.
<ThemeScope brand="vcube" appearance="light">
  <DensityScope density="comfortable">
    <Button>Offer for exchange</Button>
  </DensityScope>
</ThemeScope>`}</Code>
        <Notes items={[
          'Import only from the public entry point, @vcube/ui. Never import from a component’s internal path.',
          'Style with token-backed utilities only. No hex values in components; an arbitrary value is allowed only as var(--vc-…). Write class names as literal strings, because Tailwind cannot see names built at runtime.',
          'Every interactive element needs focus-visible:focus-ring (an outline with an offset, which survives forced-colors mode).',
          'Never edit packages/ui/src/generated. Run npm run tokens to regenerate it from the token JSON.',
        ]} />
      </Section>
      <Section title="Names: Figma to CSS to Tailwind" intro="One rule: the Figma path becomes the CSS variable (slashes to hyphens, --vc- prefix). Utilities name the property, then the role, and drop the property word and 'default'.">
        <div className="relative overflow-x-auto rounded-container border border-subtle">
          <table className="w-full min-w-[40rem] border-collapse text-left">
            <thead className="bg-surface-subtle">
              <tr>{['Figma', 'CSS variable', 'Tailwind'].map((h) => <th key={h} scope="col" className="px-3 py-2 type-heading-group">{h}</th>)}</tr>
            </thead>
            <tbody>
              {MAPPING.map((r) => (
                <tr key={r[0]} className="border-t border-subtle bg-surface">
                  {r.map((c, i) => <td key={i} className="px-3 py-2 type-data-value wrap-anywhere">{c}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="type-body-compact text-secondary">The full rule set is on the <a className={link} href="#/foundations/tokens">Tokens</a> page.</p>
      </Section>
    </>
  );
}
