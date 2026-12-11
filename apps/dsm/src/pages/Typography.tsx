import { typography, Button, cx } from '@vcube/ui';
import { Card, PageHeader, Section } from '../components';

const px = (v: string | number) => `${parseFloat(String(v))}px`;
const rem = (v: string | number) => `${parseFloat(String(v)) / 16}rem`;

/** Literal utility names so Tailwind generates every type role. */
const SAMPLE: Record<string, [string, string]> = {
  'type-title-page': ['type-title-page', 'Matched inventory'],
  'type-title-page-compact': ['type-title-page-compact', 'Matched inventory'],
  'type-heading-section': ['type-heading-section', 'Matched inventory'],
  'type-heading-group': ['type-heading-group', 'Sources at other facilities'],
  'type-body-reading': ['type-body-reading', 'Matches compare demand at one facility with excess stock at another.'],
  'type-body-compact': ['type-body-compact', 'Sodium Citrate · Lot 1265-7 · Expires Dec 2027'],
  'type-label-control': ['type-label-control', 'Request transfer'],
  'type-label-control-large': ['type-label-control-large', 'PR'],
  'type-label-control-underline': ['type-label-control-underline', 'Clear filters'],
  'type-label-status': ['type-label-status', 'In transit'],
  'type-label-status-strong': ['type-label-status-strong', 'External'],
  'type-data-value': ['type-data-value', '3,500 lb available'],
  'type-data-value-strong': ['type-data-value-strong', '313 lb needed'],
  'type-data-metric': ['type-data-metric', '3,500 lb'],
  'type-meta-default': ['type-meta-default', 'Updated 18 minutes ago'],
};

/** Literal class names so Tailwind generates both title utilities. */
const TITLES = [
  { utility: 'type-title-page', cls: 'type-title-page', label: 'Title/Page', spec: 'Inter Bold 700 · 36px / 47px · 2.25rem / 2.9375rem', use: 'Main page heading where the page has room for a prominent title.' },
  { utility: 'type-title-page-compact', cls: 'type-title-page-compact', label: 'Title/Page Compact', spec: 'Inter Semi Bold 600 · 24px / 32px · 1.5rem / 2rem', use: 'Page heading in dense workspaces and layouts with less room.' },
];

export function Typography() {
  return (
    <>
      <PageHeader title="Typography" intro="Inter, retained from V1. Core data never goes below 14/20, labels and metadata never below 12/16. Sizes are in rem so browser and OS text settings scale everything." />
      <Section title="Scale" intro="Each role is a Tailwind utility (type-*) generated from the typography tokens, which mirror the Figma text styles.">
        <div className="relative overflow-x-auto rounded-container border border-subtle">
          <table className="w-full min-w-[56rem] border-collapse text-left">
            <thead className="bg-surface-subtle">
              <tr>{['Role (utility)', 'Sample', 'Size / line', 'Weight', 'Numbers', 'Use'].map((h) => <th key={h} scope="col" className="px-3 py-2 type-heading-group">{h}</th>)}</tr>
            </thead>
            <tbody>
              {typography.map((t) => {
                const [cls, sample] = SAMPLE[t.utility];
                return (
                  <tr key={t.path} className="border-t border-subtle bg-surface align-baseline">
                    <td className="px-3 py-3 type-data-value">{t.utility}<span className="block type-meta-default text-secondary">Figma: {t.figmaTextStyle}</span></td>
                    <td className={cx('px-3 py-3', cls)}>{sample}</td>
                    <td className="px-3 py-3 type-data-value">{px(t.value.fontSize)} / {px(t.value.lineHeight)}<span className="block type-meta-default text-secondary">{rem(t.value.fontSize)} / {rem(t.value.lineHeight)}</span></td>
                    <td className="px-3 py-3 type-data-value">{t.value.fontWeight}</td>
                    <td className="px-3 py-3 type-body-compact">{t.tabularNumbers ? 'Tabular' : 'Proportional'}</td>
                    <td className="px-3 py-3 type-body-compact text-secondary">{t.description}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Section>
      <Section title="Page titles: compare" intro="The same heading in both page-title styles. Title/Page is the main heading where the page has room for a prominent title. Title/Page Compact is for dense workspaces and layouts with less room. The choice is a layout decision, not an automatic breakpoint, and a page has one title.">
        <div className="grid gap-4 @min-[56rem]:grid-cols-2">
          {TITLES.map((t) => (
            <Card key={t.utility} className="flex flex-col gap-3">
              <span className="type-meta-default text-secondary">{t.label}</span>
              <h2 data-specimen={t.utility} className={t.cls}>Matched inventory</h2>
              <p className="type-body-compact text-secondary">{t.spec}</p>
              <p className="type-body-compact">{t.use}</p>
            </Card>
          ))}
        </div>
      </Section>
      <Section title="In context: roomy and dense" intro="The same specimen in a 1200px and a 360px container. The roomy layout uses Title/Page (36/47 Bold) and the dense layout uses Title/Page Compact (24/32 Semi Bold). Data, labels and metadata keep their size and the layout stacks instead.">
        <div className="flex flex-col gap-6">
          <Frame width={1200} label="Roomy · 1200px · Title/Page" />
          <Frame width={360} compact label="Dense · 360px · Title/Page Compact" />
        </div>
      </Section>
      <Section title="Tabular numerals" intro="Data styles turn on tabular figures, so digits share one width and quantities align down a column.">
        <div className="grid max-w-[36rem] grid-cols-2 gap-4">
          {[['Proportional (type-body-compact)', 'type-body-compact'], ['Tabular (type-data-value)', 'type-data-value']].map(([l, cls]) => (
            <Card key={l} className="flex flex-col gap-1">
              <span className="type-meta-default text-secondary">{l}</span>
              {['1,111 lb', '3,500 lb', '313 lb', '8,888 lb'].map((n) => <span key={n} className={cx('text-right', cls)}>{n}</span>)}
            </Card>
          ))}
        </div>
      </Section>
      <Section title="Text enlargement">
        <Card>
          <ul className="flex list-disc flex-col gap-1 pl-5 type-body-compact">
            <li>Font sizes and line heights are rem, spacing is rem; radius and borders stay px.</li>
            <li>Rows, buttons and inputs use min-height, never fixed height, so text can grow.</li>
            <li>Targets: 200% zoom without loss (WCAG 1.4.4), reflow at 320 CSS px (1.4.10), text-spacing overrides (1.4.12). Try your browser zoom on this page.</li>
            <li>At narrow widths, stack groups and reduce padding before shrinking text. Never truncate a quantity, unit or status.</li>
          </ul>
        </Card>
      </Section>
    </>
  );
}

function Frame({ width, label, compact = false }: { width: number; label: string; compact?: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="type-meta-default text-secondary">{label}</span>
      <div className="overflow-x-auto pb-2">
        <div className="@container shrink-0 rounded-container border border-default bg-canvas" style={{ width }}>
          <div className="flex flex-col gap-4 p-4 @min-[40rem]:p-6">
            <div data-specimen="in-context-title" className={compact ? 'type-title-page-compact' : 'type-title-page'}>Internal transfers</div>
            <div className="flex flex-col gap-3 rounded-container border border-subtle bg-surface p-4">
              <div className="flex flex-col gap-1 @min-[40rem]:flex-row @min-[40rem]:items-baseline @min-[40rem]:justify-between">
                <h2 className="type-heading-section">Matched inventory</h2>
                <span className="type-meta-default text-secondary">Updated 18 minutes ago</span>
              </div>
              <div className="flex flex-col gap-4 @min-[40rem]:flex-row @min-[40rem]:gap-12">
                <div className="flex flex-col gap-1">
                  <span className="inline-flex items-center gap-1 self-start rounded-pill border border-inventory-demand bg-inventory-demand px-2 py-0.5 type-label-status text-inventory-demand"><span aria-hidden className="size-2 rounded-pill border-2" style={{ borderColor: 'var(--vc-color-inventory-demand-icon)' }} />Demand</span>
                  <span className="type-meta-default text-secondary">Needed at WH-300 (Boston)</span>
                  <span className="type-data-metric">313 lb</span>
                  <span className="type-data-value-strong">313 lb needed</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="inline-flex items-center gap-1 self-start rounded-pill border border-inventory-excess bg-inventory-excess px-2 py-0.5 type-label-status text-inventory-excess"><span aria-hidden className="size-2 rounded-[2px]" style={{ backgroundColor: 'var(--vc-color-inventory-excess-icon)' }} />Excess</span>
                  <span className="type-meta-default text-secondary">Available at WH-201 (Buffalo)</span>
                  <span className="type-data-metric">3,500 lb</span>
                  <span className="type-data-value">3,500 lb available</span>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-1 border-y border-subtle py-2 @min-[40rem]:grid-cols-[1.4fr_1fr_1fr_1.2fr_auto] @min-[40rem]:items-center @min-[40rem]:gap-4">
                <span className="type-body-compact">Sodium Citrate</span>
                <span className="type-data-value-strong @min-[40rem]:text-right">313 lb needed</span>
                <span className="type-data-value @min-[40rem]:text-right">3,500 lb available</span>
                <span className="type-body-compact">WH-201 → WH-300</span>
                <span className="inline-flex items-center gap-1 self-start rounded-pill border border-status-info bg-status-info px-2 py-0.5 type-label-status text-status-info"><span aria-hidden className="size-1.5 rounded-pill" style={{ backgroundColor: 'var(--vc-color-status-info-icon)' }} />In transit</span>
              </div>
              <div><Button>Request transfer</Button></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
