import { Button } from '@vcube/ui';
import { Card, PageHeader, Section } from '../components';

const SPACE: [number, number, string][] = [
  [1, 4, 'Icon to label; label vertical padding'],
  [2, 8, 'Related controls; button vertical padding; pill horizontal padding'],
  [3, 12, 'Input horizontal padding; gap inside a card'],
  [4, 16, 'Card padding; button horizontal padding; between field groups'],
  [5, 20, 'Rare. Prefer 16 or 24'],
  [6, 24, 'Page padding (wide); between cards'],
  [8, 32, 'Between page sections'],
  [10, 40, 'Layout only'],
  [12, 48, 'Layout only'],
  [16, 64, 'Layout only'],
];

export function SpacingShape() {
  return (
    <>
      <PageHeader title="Spacing & shape" intro="A 4px rhythm: space/n = n × 4px, which is exactly Tailwind's spacing scale (p-4 = 16px). Shape stays quiet so status and action colors carry the emphasis." />
      <Section title="Spacing" intro="Bars use the --vc-space-* variables directly. Components use space/1–6; space/8 and up are for page layout.">
        <Card className="flex flex-col gap-2">
          {SPACE.map(([n, pxv, use]) => (
            <div key={n} className="grid grid-cols-[5rem_3rem_minmax(0,1fr)] items-center gap-x-3 gap-y-0.5 @min-[36rem]:grid-cols-[6rem_3.5rem_5rem_minmax(0,1fr)] @min-[36rem]:gap-3">
              <span className="type-data-value">space/{n}</span>
              <span className="type-data-value text-secondary">{pxv}px</span>
              <span className="h-3 rounded-small bg-brand-accent" style={{ width: `var(--vc-space-${n})` }} />
              <span className="col-span-3 type-body-compact text-secondary @min-[36rem]:col-span-1">{use} · <code>p-{n}</code></span>
            </div>
          ))}
        </Card>
      </Section>
      <Section title="Radius">
        <div className="grid grid-cols-2 gap-4 @min-[48rem]:grid-cols-4">
          {[
            ['rounded-small', 'radius/small · 4px', 'Checkboxes, small tags', 'rounded-small'],
            ['rounded-control', 'radius/control · 6px', 'Buttons, inputs, selects', 'rounded-control'],
            ['rounded-container', 'radius/container · 8px', 'Cards, panels, tables', 'rounded-container'],
            ['rounded-pill', 'radius/pill · full', 'Status and inventory labels', 'rounded-pill'],
          ].map(([cls, name, use]) => (
            <div key={name} className="flex flex-col gap-2">
              <div className={`h-16 border border-default bg-surface-subtle ${cls}`} />
              <span className="type-data-value">{name}</span>
              <span className="type-meta-default text-secondary">{use} · <code>{cls}</code></span>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Borders">
        <div className="grid gap-6 @min-[48rem]:grid-cols-3">
          {[
            ['border border-subtle', 'border/subtle · 1px', 'Card edges, table dividers (decorative)'],
            ['border border-default', 'border/default · 1px', 'Input and control boundaries (≥ 3:1)'],
            ['border-2 border-feedback-error', 'feedback/error/border · 2px', 'Error input'],
          ].map(([cls, name, use]) => (
            <div key={name} className="flex flex-col gap-2">
              <div className={`h-10 rounded-control bg-surface ${cls}`} />
              <span className="type-data-value">{name}</span>
              <span className="type-meta-default text-secondary">{use}</span>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Focus indicator" intro="Press Tab to move through these. The ring is a 2px outline in color/focus/ring with a 2px offset, shown on :focus-visible only. Code uses outline rather than box-shadow so it survives Windows forced-colors mode.">
        <Card className="flex flex-wrap items-center gap-6">
          <Button>Request transfer</Button>
          <label className="flex flex-col gap-1">
            <span className="type-label-control">Transfer quantity</span>
            <input defaultValue="313" inputMode="numeric" className="h-9 w-40 rounded-control border border-default bg-surface px-3 type-data-value text-primary focus-visible:focus-ring" />
          </label>
          <a href="#/foundations/spacing-shape" className="rounded-small type-label-control text-link underline focus-visible:focus-ring">View source details</a>
        </Card>
      </Section>
      <Section title="Elevation and separation" intro="Separate with surface and border first; shadow only for things that float.">
        <div className="grid gap-4 rounded-container bg-canvas p-6 @min-[56rem]:grid-cols-4">
          {[
            ['Level 0 · canvas', '', 'Page background'],
            ['Level 1 · surface + border/subtle', 'bg-surface border border-subtle', 'Cards, tables, panels. No shadow.'],
            ['Level 2 · raised + shadow-overlay', 'bg-surface-raised border border-subtle shadow-overlay', 'Menus, popovers'],
            ['Level 3 · raised + shadow-modal', 'bg-surface-raised shadow-modal', 'Dialogs above a scrim. The Side panel uses the same shadow on surface/default.'],
          ].map(([name, cls, use]) => (
            <div key={name} className={`flex min-h-24 flex-col gap-1 rounded-container p-4 ${cls}`}>
              <span className="type-heading-group">{name}</span>
              <span className="type-meta-default text-secondary">{use}</span>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
