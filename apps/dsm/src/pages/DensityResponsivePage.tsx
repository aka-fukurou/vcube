import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import {
  ActionMenu,
  ActionMenuItem,
  Button,
  DensityScope,
  DENSITIES,
  DENSITY_LABEL,
  Select,
  TextField,
  breakpoints,
  type Density,
  type InputMode,
  type ResponsiveMode,
} from '@vcube/ui';
import { Card, Code, FigmaLink, Notes, PageHeader, Section, Segmented, useActiveDensity } from '../components';
import { byPath } from '../lib/tokens';

const RESPONSIVE: ResponsiveMode[] = ['mobile', 'tablet', 'desktop'];
const RESPONSIVE_LABEL: Record<ResponsiveMode, string> = { mobile: 'Mobile', tablet: 'Tablet', desktop: 'Desktop' };
const FRAME_WIDTH: Record<ResponsiveMode, number> = { mobile: 360, tablet: 768, desktop: 1200 };
const INPUT_LABEL: Record<InputMode, string> = { pointer: 'Pointer', touch: 'Touch' };

/** A token's value in one mode of one dimension, from the generated manifest. */
function modeValue(path: string, dim: 'density' | 'responsive' | 'input', mode: string): string {
  const t = byPath.get(path);
  if (!t) return '—';
  const v = (t.byMode?.[dim] as Record<string, string | number> | undefined)?.[mode] ?? t.resolved['vcube-light'].value;
  return String(v);
}
const px = (v: string) => parseFloat(v);

const DENSITY_TOKENS = [
  ['density.control.height.sm', 'Size Small controls (Button, Text Button)'],
  ['density.control.height.md', 'Default controls: Button Medium, Text Field and Select Small, Action Menu trigger'],
  ['density.control.height.lg', 'Button Large, Text Field and Select Medium'],
  ['density.control.padding-x.sm', 'Button Small horizontal padding'],
  ['density.control.padding-x.md', 'Button Medium horizontal padding'],
  ['density.control.padding-x.lg', 'Button Large horizontal padding'],
  ['density.control.padding-y.sm', 'Button Small vertical padding (governs only when the label wraps)'],
  ['density.control.padding-y.md', 'Button Medium vertical padding'],
  ['density.control.padding-y.lg', 'Button Large vertical padding'],
  ['density.menu.item.min-height', 'Select options, Action Menu items'],
  ['density.menu.item.padding-y', 'Select option vertical padding'],
  ['density.table.row.min-height', 'Data Table header and rows'],
  ['density.list.item.min-height', 'List items (component not built yet)'],
  ['density.card.padding', 'Card header, body and footer padding'],
  ['density.card.gap', 'Gap inside a card'],
  ['density.form.gap', 'Between form fields'],
  ['density.form.label-gap', 'Label to field, field to helper text (Text Field, Select)'],
  ['density.layout.component-gap', 'Between components in a group'],
  ['density.layout.section-gap', 'Between page sections'],
] as const;

const FACILITIES = [
  { value: 'mem', label: 'Memphis Regional Distribution Center (MEM-04)' },
  { value: 'cmh', label: 'Columbus Cross-dock, Building C — cold chain overflow' },
  { value: 'ind', label: 'Indianapolis Returns & Refurbishment Hub' },
];

/**
 * One preview frame. The responsive mode is forced with data-vc-responsive (like setting a mode on a Figma frame),
 * because the frame is narrower than the viewport; in an app the mode follows the viewport.
 */
function Frame({ responsive, density, input, children, testId }: { responsive: ResponsiveMode; density: Density | 'inherit'; input: InputMode; children: ReactNode; testId?: string }) {
  const body = (
    <div
      data-vc-responsive={responsive}
      data-vc-input={input}
      data-testid={testId}
      className="@container mx-auto w-full overflow-hidden rounded-container border border-default bg-canvas"
      style={{ maxWidth: FRAME_WIDTH[responsive] }}
    >
      <div className="py-[var(--vc-density-layout-section-gap)] px-[var(--vc-responsive-grid-margin)]">{children}</div>
    </div>
  );
  return density === 'inherit' ? body : <DensityScope density={density}>{body}</DensityScope>;
}

/** A realistic operational form, built only from library components and density / responsive tokens. */
function TransferForm({ idPrefix }: { idPrefix: string }) {
  const [dest, setDest] = useState('cmh');
  return (
    <div className="flex flex-col gap-[var(--vc-density-layout-section-gap)]">
      <div className="flex flex-wrap items-center justify-between gap-[var(--vc-density-layout-component-gap)]">
        <h3 className="type-heading-section">Transfer request TRF-2026-11-004219</h3>
        <ActionMenu label="More actions for transfer request TRF-2026-11-004219">
          <ActionMenuItem onSelect={() => {}}>Duplicate request</ActionMenuItem>
          <ActionMenuItem onSelect={() => {}}>Export bill of lading (PDF)</ActionMenuItem>
          <ActionMenuItem disabled>Cancel transfer</ActionMenuItem>
        </ActionMenu>
      </div>
      <div
        className="grid gap-x-[var(--vc-responsive-grid-gutter)] gap-y-[var(--vc-density-form-gap)]"
        style={{ gridTemplateColumns: 'repeat(var(--vc-responsive-grid-columns), minmax(0, 1fr))' }}
      >
        <div className="col-span-full @min-[40rem]:col-span-4 @min-[64rem]:col-span-6">
          <TextField id={`${idPrefix}-sku`} label="SKU or description" defaultValue="Pallet-wrapped industrial fasteners, M12 × 80 mm, zinc-plated (box of 500)" data-testid={`${idPrefix}-field`} />
        </div>
        <div className="col-span-full @min-[40rem]:col-span-4 @min-[64rem]:col-span-6">
          <Select label="Destination facility" popup="custom" options={FACILITIES} value={dest} onValueChange={setDest} />
        </div>
        <div className="col-span-full @min-[40rem]:col-span-4 @min-[64rem]:col-span-3">
          <TextField id={`${idPrefix}-qty`} label="Quantity (cases)" size="small" inputMode="numeric" defaultValue="1,240" helperText="Available for exchange: 3,600 of 4,150 on hand" />
        </div>
      </div>
      {/* items-start: in a flex row, buttons would otherwise stretch to the tallest one and hide their Size. */}
      <div className="flex flex-wrap items-start gap-[var(--vc-density-layout-component-gap)]">
        <Button variant="primary" data-testid={`${idPrefix}-primary`}>Submit transfer</Button>
        <Button variant="secondary">Save draft</Button>
        <Button variant="ghost" size="small">Discard</Button>
      </div>
    </div>
  );
}

/** Measures what the browser actually rendered, so the page reports real heights rather than restating tokens. */
function useMeasured(ref: RefObject<HTMLElement | null>, deps: unknown[]) {
  const [m, setM] = useState<Record<string, number>>({});
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const h = (sel: string) => Math.round(root.querySelector<HTMLElement>(sel)?.getBoundingClientRect().height ?? 0);
    setM({
      'Button Medium': h('[data-vc-component="button"][data-size="medium"]'),
      'Button Small': h('[data-vc-component="button"][data-size="small"]'),
      'Text Field Medium': h('[data-vc-component="text-field"][data-size="medium"] [data-vc-part="field"]'),
      'Text Field Small': h('[data-vc-component="text-field"][data-size="small"] [data-vc-part="field"]'),
      'Action Menu trigger': h('[data-vc-component="action-menu"]'),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return m;
}

function Playground() {
  const pageDensity = useActiveDensity();
  const [density, setDensity] = useState<Density | 'inherit'>('inherit');
  const [responsive, setResponsive] = useState<ResponsiveMode>('desktop');
  const [input, setInput] = useState<InputMode>('pointer');
  const ref = useRef<HTMLDivElement>(null);
  const effective = density === 'inherit' ? pageDensity : density;
  const measured = useMeasured(ref, [density, responsive, input, pageDensity]);
  return (
    <Card className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-wrap gap-x-6 gap-y-3" role="group" aria-label="Preview modes">
        <Segmented labelAlways label="Preview density" value={density} options={[{ value: 'inherit', label: `Page (${DENSITY_LABEL[pageDensity]})` }, ...DENSITIES.map((d) => ({ value: d, label: DENSITY_LABEL[d] }))]} onChange={setDensity} />
        <Segmented labelAlways label="Responsive" value={responsive} options={RESPONSIVE.map((r) => ({ value: r, label: RESPONSIVE_LABEL[r] }))} onChange={setResponsive} />
        <Segmented labelAlways label="Input" value={input} options={(['pointer', 'touch'] as InputMode[]).map((i) => ({ value: i, label: INPUT_LABEL[i] }))} onChange={setInput} />
      </div>
      <div ref={ref}>
        <Frame responsive={responsive} density={density} input={input} testId="dr-preview">
          <TransferForm idPrefix="dr" />
        </Frame>
      </div>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-1 type-body-compact @min-[40rem]:grid-cols-3" data-testid="dr-measured" aria-live="polite">
        <div className="col-span-full type-heading-group">
          Measured in the browser · {DENSITY_LABEL[effective]} · {RESPONSIVE_LABEL[responsive]} · {INPUT_LABEL[input]}
        </div>
        {Object.entries(measured).map(([k, v]) => (
          <div key={k} className="flex justify-between gap-2 border-b border-subtle py-1">
            <dt className="text-secondary">{k}</dt>
            <dd className="type-data-value">{v}px</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

function Table({ head, rows, testId, minWidth = '40rem' }: { head: ReactNode[]; rows: ReactNode[][]; testId?: string; minWidth?: string }) {
  return (
    <div className="relative overflow-x-auto rounded-container border border-subtle" tabIndex={0} role="region" aria-label={typeof head[0] === 'string' ? `${head[0]} table` : 'Table'}>
      <table className="w-full border-collapse text-left" style={{ minWidth }} data-testid={testId}>
        <thead className="bg-surface-subtle">
          <tr>{head.map((h, i) => <th key={i} scope="col" className="px-3 py-2 type-heading-group">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-subtle bg-surface">
              {r.map((c, j) => (j === 0 ? <th key={j} scope="row" className="px-3 py-2 text-left type-data-value font-normal">{c}</th> : <td key={j} className="px-3 py-2 type-data-value">{c}</td>))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function DensityResponsivePage() {
  const densityOrder: Density[] = ['compact', 'comfortable', 'spacious'];
  return (
    <>
      <PageHeader
        title="Density & Responsive"
        intro="Two independent settings. Density (Compact, Comfortable, Spacious) is how much space controls and layouts use; the reader chooses it. Responsive (Mobile, Tablet, Desktop) is how the layout arranges itself for the space available; the viewport decides it. Neither changes the other, and the touch-target floor outranks both."
      />

      <Section title="Principles">
        <Notes
          items={[
            <>Density changes <strong>spacing and control dimensions only</strong>. Typography, color, contrast, borders, radii, icons and the focus ring are identical in every density.</>,
            <>Comfortable is the default and equals the values approved before density existed, so nothing changed for anyone who doesn't choose a density.</>,
            <>Size is intent, density is context: a Large button in Compact (40px) is still larger than a Small one (28px).</>,
            <>Responsive never sets density. A phone can use Compact; a desktop can use Spacious.</>,
            <>Controls never drop below <strong>24×24px</strong> (WCAG 2.2 AA, 2.5.8) and, whenever any pointer is coarse (touch screens, including touch laptops), never below <strong>44×44px</strong>. That floor wins over density in both directions.</>,
            <>Heights are minimums, never fixed: long labels, 200% text and text-spacing overrides grow the control instead of clipping it.</>,
          ]}
        />
      </Section>

      <Section title="The three densities">
        <div className="grid gap-6 @min-[48rem]:grid-cols-3">
          {[
            ['Compact', 'Data-heavy, expert, repeated work on a mouse and keyboard: dense tables, filter bars, side-by-side comparisons, long operational shifts.', 'Controls 28/32/40px; tighter gaps. On touch devices, controls still grow to 44px.'],
            ['Comfortable (default)', 'Most screens: forms, dashboards, mixed mouse, keyboard and touch use.', 'Controls 32/40/48px; the approved V2 spacing.'],
            ['Spacious', 'Occasional or first-time users, touch-first contexts, low-vision readers who prefer more room, shared screens.', 'Controls 40/48/56px; wider gaps.'],
          ].map(([t, use, spec]) => (
            <Card key={t} className="flex flex-col gap-2">
              <h3 className="type-heading-group">{t}</h3>
              <p className="type-body-compact">{use}</p>
              <p className="type-meta-default text-secondary">{spec}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section
        title="Interactive example"
        intro="Every element below is a library component or a density / responsive token. Choose a preview density, a responsive mode and an input type; the measurements are read from the rendered page. The manual itself runs at the page density (Comfortable unless a reader’s stored preference says otherwise), and the preview inherits it unless you override it here, the same way a DensityScope overrides an app-level density."
      >
        <Playground />
      </Section>

      <Section title="All nine combinations" intro="Density and responsive are independent, so every combination is supported. Values below are read from the generated tokens: control heights come from density, layout from responsive. Under Touch every control is at least 44px.">
        <Table
          testId="dr-matrix"
          minWidth="48rem"
          head={['Density × Responsive', ...RESPONSIVE.map((r) => `${RESPONSIVE_LABEL[r]} (${r === 'mobile' ? `< ${breakpoints.tablet}` : r === 'tablet' ? `${breakpoints.tablet}–${breakpoints.desktop - 1}` : `≥ ${breakpoints.desktop}`}px)`)]}
          rows={densityOrder.map((d) => [
            DENSITY_LABEL[d],
            ...RESPONSIVE.map((r) => {
              const md = modeValue('density.control.height.md', 'density', d);
              return `${modeValue('responsive.grid.columns', 'responsive', r)} col · margin ${modeValue('responsive.grid.margin', 'responsive', r)} · control ${md} (touch ${Math.max(px(md), 44)}px)`;
            }),
          ])}
        />
      </Section>

      <Section title="Responsive grid" intro={`Mobile-first. The breakpoints are ${breakpoints.tablet}px and ${breakpoints.desktop}px (Tailwind md and lg, generated from the token source). Content is capped at 1440px on wide screens.`}>
        <Table
          testId="dr-grid"
          head={['Mode', 'Viewport', 'Columns', 'Margin', 'Gutter', 'Container']}
          rows={RESPONSIVE.map((r) => [
            RESPONSIVE_LABEL[r],
            r === 'mobile' ? `< ${breakpoints.tablet}px` : r === 'tablet' ? `${breakpoints.tablet}–${breakpoints.desktop - 1}px` : `≥ ${breakpoints.desktop}px`,
            modeValue('responsive.grid.columns', 'responsive', r),
            modeValue('responsive.grid.margin', 'responsive', r),
            modeValue('responsive.grid.gutter', 'responsive', r),
            r === 'desktop' ? `max ${modeValue('responsive.container.max-width', 'responsive', r)}` : 'fluid',
          ])}
        />
        <Notes
          items={[
            'Navigation: a sidebar from 1024px; below it, a Menu button opens a full-screen section list (this manual works that way).',
            'Components adapt to their container, not the viewport (container queries), so the same component works in a side panel and a full page.',
            'Tables: below Tablet, prefer a stacked list or a scroll region with a sticky first column. Never hide data only on small screens.',
            'Dialogs and drawers: full-screen sheets on Mobile; centered dialogs and side drawers from Tablet. (Patterns for components not built yet.)',
            'Reflow: every page must work at 320px wide without horizontal page scrolling; wide data tables may scroll inside their own region (WCAG 1.4.10 exception for two-dimensional data).',
          ]}
        />
      </Section>

      <Section title="Density token reference" intro="Semantic tier. Each aliases a primitive (space/* or size/*). Component tokens alias these, for example button/size/medium/min-height → density/control/height/md.">
        <Table
          testId="dr-tokens"
          minWidth="56rem"
          head={['Figma token', 'CSS variable', 'Compact', 'Comfortable', 'Spacious', 'Used by']}
          rows={DENSITY_TOKENS.map(([p, use]) => [byPath.get(p)?.figma ?? p, `var(${byPath.get(p)?.cssVar})`, ...densityOrder.map((d) => modeValue(p, 'density', d)), use])}
        />
        <Table
          head={['Token', 'CSS variable', 'Values']}
          rows={[
            ['input/target/min-size', 'var(--vc-input-target-min-size)', `Pointer ${modeValue('input.target.min-size', 'input', 'pointer')} · Touch ${modeValue('input.target.min-size', 'input', 'touch')}`],
            ['responsive/grid/columns, margin, gutter', 'var(--vc-responsive-grid-*)', 'See the responsive grid above'],
            ['responsive/container/max-width', 'var(--vc-responsive-container-max-width)', modeValue('responsive.container.max-width', 'responsive', 'desktop')],
          ]}
        />
      </Section>

      <Section title="Component behavior and exceptions">
        <Table
          minWidth="52rem"
          head={['Component', 'Follows density', 'What changes', 'Status']}
          rows={[
            ['Button', 'Yes', 'Min height per Size (small/medium/large → sm/md/lg), horizontal and vertical padding. Icon gap and icons fixed.', 'Pilot, Figma + code'],
            ['Text Button', 'Yes', 'Min height (shares button/size/*). Padding fixed.', 'Follows through shared tokens'],
            ['Text Field', 'Yes', 'Field min height (small → md, medium → lg), label and helper gap. Horizontal padding fixed.', 'Pilot, Figma + code'],
            ['Select', 'Yes', 'Field min height, label gap, option row height and padding.', 'Pilot, Figma + code'],
            ['Multi-select', 'Partly', 'Field height (shares select/size/*). Option rows: Figma follows density, code is fixed at 48px (to align in rollout).', 'Rollout'],
            ['Action Menu', 'Yes', 'Trigger (md) and item row height. Surface width fixed.', 'Pilot, Figma + code'],
            ['Icon Button, Checkbox, Radio', 'Not yet', 'Icon Button is a fixed 40px in Figma and code; checkbox and radio targets stay 32px by design.', 'Rollout'],
            ['Logo Container', 'Never', 'Header 64px, link ≥ 44px, artwork limits and aspect ratio are protected; Compact never compresses the logo.', 'Exception by design'],
            ['Status labels, avatars, decorative marks', 'Never', 'Keep their dimensions so meaning and recognition don’t shift.', 'Exception by design'],
            ['Card', 'Yes', 'Header, body and footer padding (density/card/padding) and gaps (density/card/gap). Radius, borders, title styles fixed.', 'Built, Figma + code'],
            ['Data Table', 'Yes', 'Header and row height (density/table/row/min-height); cell padding fixed. Narrow containers switch to stacked items.', 'Built, Figma + code'],
          ]}
        />
      </Section>

      <Section title="Interaction targets">
        <Notes
          items={[
            <>Effective minimum = the larger of the density height and <code>input/target/min-size</code>. In CSS: <code>min-height: max(var(--vc-button-size-medium-min-height), var(--vc-input-target-min-size))</code>.</>,
            <>Touch is detected with <code>@media (any-pointer: coarse)</code>, so hybrid devices (touch laptops, tablets with keyboards) get the 44px floor. Desktop is never assumed to be mouse-only.</>,
            'Compact keeps its tighter gaps on touch where that is safe; only the control grows. Hit areas never overlap.',
            'Primary touch actions should use Size Large (48px at Comfortable).',
            'Known gap: the Text Field clear button is 24×28px. It meets 24px but not the 44px touch preference; it is tracked for the rollout.',
          ]}
        />
      </Section>

      <Section title="Using it in Figma">
        <Notes
          items={[
            <>Variables live in three collections next to Primitives, Brand, Semantic and Component: <strong>Density</strong> (Comfortable default, Compact, Spacious), <strong>Responsive</strong> (Desktop default, Tablet, Mobile) and <strong>Input</strong> (Pointer default, Touch).</>,
            'Select a frame, then in the right panel under Layer → Apply variable mode, set Density. Every nested component instance follows; an instance with its own mode keeps it.',
            'Responsive is set by hand on each frame (Figma can’t detect viewport width). Use auto layout with Fill container so content reflows when you resize the frame; layout grids read responsive/grid/*.',
            'Set Input to Touch on frames that show a touch context. Figma can’t take the larger of two values, so a Compact control does not grow to 44px there; use Comfortable or Spacious for touch frames, or annotate the 44px hit area. Code enforces the floor automatically.',
            <>The <FigmaLink node="3-104">Foundations page</FigmaLink> has the Density & Responsive section with all nine combinations.</>,
          ]}
        />
      </Section>

      <Section title="Using it in code">
        <Code>{`import { applyDensity, resolveDensity, DensityScope } from '@vcube/ui';

// 1. App root: explicit user preference → organization default → Comfortable.
applyDensity(document.documentElement, resolveDensity({ user: settings.density, organization: org.defaultDensity }));

// 2. An approved component scope, e.g. a dense table inside a Comfortable page.
<DensityScope density="compact"><ShipmentTable /></DensityScope>

// 3. Menus, listboxes and panels render in a portal; they copy brand, appearance,
//    density and input from the trigger's scopes automatically (portalScopeAttributes).

// 4. Your own layouts use the tokens, never fixed pixels:
<div className="grid gap-[var(--vc-density-form-gap)] px-[var(--vc-responsive-grid-margin)]" />`}</Code>
        <Notes
          items={[
            <>The attribute is <code>data-vc-density</code>. It inherits, and every density scope re-declares the component tier so aliases re-resolve inside nested scopes.</>,
            <>Responsive follows the viewport through media queries. <code>data-vc-responsive</code> forces a mode only for previews like the one above.</>,
            'Persist the user’s explicit choice in the app’s settings (the manual stores it in this browser). Store only an explicit choice, so an organization default can still apply.',
            'Values are generated from packages/ui/tokens/density.*.json, responsive.*.json and input.*.json, mirrored from Figma. Don’t hand-write them.',
          ]}
        />
      </Section>

      <Section title="Accessibility testing">
        <Notes
          items={[
            'Verified automatically (unit tests and the browser suite): density values and size order in every mode; no control below 24px; 44px under touch emulation in every density; nested scopes and portaled menus inherit density; Comfortable is unchanged from the 1 Dec baseline; Figma ↔ code token parity.',
            'Verified in the browser suite: no horizontal page overflow at 320px in every density; fields grow instead of clipping at 200% text size and with WCAG text-spacing overrides; focus ring visible on pilot components in every density.',
            'Needs a person: screen reader announcement (unchanged by density, but not re-tested), Windows forced-colors mode, Safari and Firefox, and real touch hardware.',
          ]}
        />
      </Section>

      <Section title="Migration">
        <Notes
          items={[
            'No action needed for Comfortable: every value equals the previous one.',
            'Text Field, Select and Multi-select fields now use a minimum height instead of a fixed height. They only look different when content would previously have clipped.',
            'Custom code that copied brand and appearance onto a portal should use portalScopeAttributes so density travels too.',
            'Replace hard-coded spacing in your own layouts with density/* and responsive/* tokens before offering Compact or Spacious to users.',
          ]}
        />
      </Section>

      <Section title="Changelog">
        <Table
          head={['Date', 'Change']}
          rows={[
            ['1 Dec 2026', 'Pilot: size/* primitives; Density, Responsive and Input collections in Figma and code (389 variables, parity 0xe69089c7); Button, Text Field, Select and Action Menu follow density with the touch floor; fields use min height; DensityScope, applyDensity, resolveDensity; portals carry density. Provisional, pending review.'],
          ]}
        />
      </Section>
    </>
  );
}

