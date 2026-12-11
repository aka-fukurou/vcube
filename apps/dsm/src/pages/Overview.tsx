import { tokens, tokenStatus } from '@vcube/ui';
import { Card, Code, PageHeader, Section } from '../components';

const count = (tier: string) => tokens.filter((t) => t.tier === tier).length;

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

export function Overview() {
  return (
    <>
      <PageHeader
        title="VCube Design System Manual"
        intro="The working reference for VCube V2: foundations, tokens and live components from the same @vcube/ui library the VantageCube dashboard will use. Switch Brand and Appearance in the header; everything on every page updates in place."
      />
      <Section title="Status">
        <Card className="flex flex-col gap-2">
          <p className="type-body-compact">Token values mirror the VCube Design System V2 Figma file exactly ({tokenStatus.source}). They are <strong className="type-heading-group">provisional</strong> until the typography, color ramps and themes are approved. Components in code: Button, Action Menu and Logo Container. The rest of the Figma file (Icon Button, Text Button and the form controls) is listed on the Figma sync status page.</p>
        </Card>
      </Section>
      <Section title="Three tiers" intro="Components bind component or semantic tokens only. Primitives and the brand slot are never used directly.">
        <div className="grid gap-4 @min-[48rem]:grid-cols-4">
          {[
            ['Primitives', `${count('primitive')} tokens`, 'Raw ramps, spacing, radius, borders, type sizes.'],
            ['Brand slot', `${count('brand')} tokens × 2 brands`, 'brand/50–950 → blue (VCube) or forest (Custom).'],
            ['Semantic', `${count('semantic')} tokens × 2 appearances`, 'Intent: surface, text, action, focus, inventory, status, feedback.'],
            ['Component', `${count('component')} tokens`, 'button/primary/*, aliasing semantic tokens only.'],
          ].map(([t, n, d]) => (
            <Card key={t} className="flex flex-col gap-1">
              <h3 className="type-heading-group">{t}</h3>
              <p className="type-meta-default text-secondary">{n}</p>
              <p className="type-body-compact">{d}</p>
            </Card>
          ))}
        </div>
      </Section>
      <Section title="Theme switching" intro="Brand and appearance are independent attributes. A theme scope carries both, so every tier re-resolves on that element. Classes and React props never change.">
        <Code>{`<html data-vc-brand="vcube" data-vc-appearance="light">   // whole app

import { ThemeScope } from '@vcube/ui';
<ThemeScope brand="custom" appearance="dark"> … </ThemeScope>   // any subtree`}</Code>
      </Section>
      <Section title="Figma → CSS variable → Tailwind" intro="One rule: the Figma path becomes the CSS variable (slashes to hyphens, --vc- prefix). Utilities name the property, then the role, and drop the property word and 'default'.">
        <div className="overflow-x-auto rounded-container border border-subtle">
          <table className="w-full border-collapse text-left">
            <thead className="bg-surface-subtle">
              <tr>{['Figma', 'CSS variable', 'Tailwind'].map((h) => <th key={h} scope="col" className="px-3 py-2 type-heading-group">{h}</th>)}</tr>
            </thead>
            <tbody>
              {MAPPING.map((r) => (
                <tr key={r[0]} className="border-t border-subtle bg-surface">
                  {r.map((c, i) => <td key={i} className="px-3 py-2 type-data-value">{c}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Section title="Run it locally">
        <Code>{`npm install
npm run dev        # DSM at http://localhost:5173
npm run build      # static DSM in apps/dsm/dist (index.html)
npm run preview    # serve the static build at http://localhost:4173`}</Code>
      </Section>
    </>
  );
}
