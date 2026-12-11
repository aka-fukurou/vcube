import type { MouseEvent } from 'react';
import { tokens, cx } from '@vcube/ui';
import { InspectorProvider, PageHeader, Section, Swatch, useActiveTheme, useInspector } from '../components';
import { byPath, valueIn } from '../lib/tokens';
import { contrast } from '../lib/color';

const STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'];
const HUES: [string, string][] = [
  ['blue', 'VCube brand ramp; also status and feedback info'],
  ['neutral', 'Canvas, surfaces, text, borders'],
  ['forest', 'Custom test brand (green)'],
  ['green', 'Success'],
  ['amber', 'Warning'],
  ['red', 'Error and danger'],
  ['teal', 'Inventory: excess'],
  ['violet', 'Inventory: demand'],
];
const ANCHORS: Record<string, string> = {
  'color.neutral.500': 'Grey anchor',
  'color.blue.500': 'Bright blue (kept exact)',
  'color.blue.600': 'Core blue anchor',
  'color.blue.900': 'Deep navy (kept exact)',
  'color.green.400': 'Green anchor',
  'color.amber.400': 'Yellow anchor',
  'color.red.700': 'Red anchor',
};

const SEMANTIC_GROUPS: [string, RegExp][] = [
  ['Canvas and surfaces', /^color\.(canvas|surface)\./],
  ['Text', /^color\.text\./],
  ['Borders', /^color\.border\./],
  ['Action', /^color\.action\./],
  ['Brand and focus', /^color\.(brand|focus)\./],
  ['Inventory condition (describes stock)', /^color\.inventory\./],
  ['Order status (where a transfer is)', /^color\.status\./],
  ['Feedback (result of an action or a data problem)', /^color\.feedback\./],
];

function hexOf(path: string) {
  return String(byPath.get(path)?.raw.Value ?? '');
}

export function Colors() {
  return (
    <>
      <PageHeader title="Colors" intro="Select any swatch to inspect it. Values come from the same tokens the components use, and the inspector reads back what the browser actually applies." />
      <InspectorProvider>
        <Section title="Primitive ramps" intro="Tier 1. Raw values, hidden from designers in Figma and never bound by components. Each ramp is built around a fixed anchor (◆): grey 500 #7189A7, blue 600 #0258D5, green 400 #0D813E, yellow (amber) 400 #FBC02D and red 700 #BE230F. The brand blues #1574FE (500) and #00255B (900) are also kept exact.">
          <div className="flex flex-col gap-4">
            {HUES.map(([hue, use]) => (
              <div key={hue} className="grid gap-2 @min-[56rem]:grid-cols-[10rem_minmax(0,1fr)]">
                <div>
                  <h3 className="type-heading-group">{hue}</h3>
                  <p className="type-meta-default text-secondary">{use}</p>
                </div>
                <div className="grid grid-cols-3 gap-x-2 gap-y-3 @min-[24rem]:grid-cols-4" data-testid="ramp-steps">
                  {STEPS.map((s) => {
                    const p = `color.${hue}.${s}`;
                    return <Swatch key={p} path={p} size="sm" label={s} sub={<><span className="whitespace-nowrap">{hexOf(p)}</span>{ANCHORS[p] && <span className="block text-link type-label-status">◆ {ANCHORS[p]}</span>}</>} />;
                  })}
                </div>
              </div>
            ))}
          </div>
        </Section>
        <Section title="Brand slot" intro="brand/50–950 follow the Brand control: VCube points at blue, Custom at forest green. Semantic tokens alias these steps, never the ramps directly.">
          <div className="grid grid-cols-3 gap-x-2 gap-y-3 @min-[24rem]:grid-cols-4" data-testid="ramp-steps">
            {STEPS.map((s) => <Swatch key={s} path={`brand.${s}`} size="sm" label={`brand/${s}`} />)}
          </div>
        </Section>
        {SEMANTIC_GROUPS.map(([title, re]) => (
          <Section key={title} title={title}>
            <div className="grid grid-cols-2 gap-2 @min-[40rem]:grid-cols-4 @min-[64rem]:grid-cols-6">
              {tokens.filter((t) => t.tier === 'semantic' && re.test(t.path)).map((t) => (
                <Swatch key={t.path} path={t.path} label={t.figma.replace(/^color\//, '')} sub={t.utilities[0]} />
              ))}
            </div>
          </Section>
        ))}
        <Section title="Foreground on background" intro="Real pairings with the contrast measured in the active theme. Meaning never relies on color alone: every label has a word, and inventory labels add a distinct shape.">
          <Pairs />
        </Section>
      </InspectorProvider>
    </>
  );
}

function Ratio({ fg, bg, min = 4.5 }: { fg: string; bg: string; min?: number }) {
  const theme = useActiveTheme();
  const r = contrast(valueIn(fg, theme), valueIn(bg, theme));
  return <span className={cx('type-meta-default', r >= min ? 'text-secondary' : 'text-feedback-error')}>{r.toFixed(2)}:1{r >= min ? '' : ` (below ${min}:1)`}</span>;
}

function Pairs() {
  const { select } = useInspector();
  const pick = (path: string) => (e: MouseEvent<HTMLElement>) => select({ path, el: e.currentTarget, property: 'color' });
  // Literal class strings so Tailwind can find every utility at build time.
  const FAM: Record<string, string> = {
    'inventory.demand': 'bg-inventory-demand border-inventory-demand text-inventory-demand',
    'inventory.excess': 'bg-inventory-excess border-inventory-excess text-inventory-excess',
    'status.info': 'bg-status-info border-status-info text-status-info',
    'status.warning': 'bg-status-warning border-status-warning text-status-warning',
    'status.danger': 'bg-status-danger border-status-danger text-status-danger',
    'status.success': 'bg-status-success border-status-success text-status-success',
    'status.neutral': 'bg-status-neutral border-status-neutral text-status-neutral',
    'feedback.warning': 'bg-feedback-warning border-feedback-warning text-feedback-warning',
    'feedback.error': 'bg-feedback-error border-feedback-error text-feedback-error',
    'feedback.success': 'bg-feedback-success border-feedback-success text-feedback-success',
    'feedback.info': 'bg-feedback-info border-feedback-info text-feedback-info',
  };
  const Label = ({ fam, children, shape }: { fam: string; children: string; shape?: 'square' | 'ring' | 'dot' }) => {
    const icon = `var(--vc-color-${fam.replace('.', '-')}-icon)`;
    return (
      <span className="flex flex-col items-start gap-1">
        <button type="button" onClick={pick(`color.${fam}.text`)} className={cx('inline-flex cursor-pointer items-center gap-1 rounded-pill border px-2 py-1 type-label-status focus-visible:focus-ring', FAM[fam])}>
          {shape === 'square' && <span aria-hidden className="size-2 rounded-[2px]" style={{ backgroundColor: icon }} />}
          {shape === 'ring' && <span aria-hidden className="size-2 rounded-pill border-2" style={{ borderColor: icon }} />}
          {shape === 'dot' && <span aria-hidden className="size-1.5 rounded-pill" style={{ backgroundColor: icon }} />}
          {children}
        </button>
        <Ratio fg={`color.${fam}.text`} bg={`color.${fam}.background`} />
      </span>
    );
  };
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 @min-[48rem]:grid-cols-2">
        <div className="flex flex-col gap-3 rounded-container border border-subtle bg-surface p-4">
          <button type="button" onClick={pick('color.text.primary')} className="cursor-pointer self-start rounded-small text-left type-heading-section text-primary focus-visible:focus-ring">Matched inventory</button>
          <Ratio fg="color.text.primary" bg="color.surface.default" />
          <button type="button" onClick={pick('color.text.secondary')} className="cursor-pointer self-start rounded-small type-meta-default text-secondary focus-visible:focus-ring">Updated 18 minutes ago</button>
          <Ratio fg="color.text.secondary" bg="color.surface.default" />
          <button type="button" onClick={pick('color.text.link')} className="cursor-pointer self-start rounded-small type-label-control text-link underline focus-visible:focus-ring">View source details</button>
          <Ratio fg="color.text.link" bg="color.surface.default" />
        </div>
        <div className="flex flex-col gap-3 rounded-container border border-subtle bg-surface p-4">
          <span className="inline-flex self-start rounded-control bg-action-primary px-4 py-2 type-label-control text-on-action" onClick={pick('color.text.on-action')}>Request transfer</span>
          <span className="type-meta-default text-secondary">text/on-action on action/primary/background: <Ratio fg="color.text.on-action" bg="color.action.primary.background" /></span>
          <div className="flex flex-col gap-1 rounded-control border-2 border-feedback-error bg-surface px-3 py-2">
            <span className="type-data-value text-primary">4,000 lb</span>
          </div>
          <p className="flex items-start gap-2 type-body-compact text-feedback-error">
            <span aria-hidden className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-pill border-2 border-feedback-error type-label-status">!</span>
            Error: 4,000 lb is more than the 3,500 lb available. Enter 3,500 lb or less.
          </p>
          <span className="type-meta-default text-secondary">error text on surface: <Ratio fg="color.feedback.error.text" bg="color.surface.default" /> · error border: <Ratio fg="color.feedback.error.border" bg="color.surface.default" min={3} /></span>
        </div>
      </div>
      <div className="grid gap-6 @min-[48rem]:grid-cols-3">
        <div className="flex flex-col gap-2">
          <h3 className="type-heading-group">Inventory condition</h3>
          <div className="flex flex-wrap gap-3"><Label fam="inventory.demand" shape="ring">Demand</Label><Label fam="inventory.excess" shape="square">Excess</Label></div>
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="type-heading-group">Order status</h3>
          <div className="flex flex-wrap gap-3">
            <Label fam="status.info" shape="dot">In transit</Label><Label fam="status.warning" shape="dot">Delayed</Label><Label fam="status.danger" shape="dot">Escalated</Label><Label fam="status.success" shape="dot">Delivered</Label><Label fam="status.neutral" shape="dot">Cancelled</Label>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="type-heading-group">Feedback</h3>
          <div className="flex flex-wrap gap-3"><Label fam="feedback.warning">Warning</Label><Label fam="feedback.error">Error</Label><Label fam="feedback.success">Success</Label><Label fam="feedback.info">Info</Label></div>
        </div>
      </div>
    </div>
  );
}
