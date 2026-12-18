import { useEffect, useRef, useState } from 'react';
import { Button, type ButtonSize, type ButtonVariant } from '@vcube/ui';
import { Card, Code, FigmaLink, MaskIcon, Notes, PageHeader, Section, OptionSelect, TokenTable, comboLabel, useActiveTheme } from '../components';
import { byPath, valueIn } from '../lib/tokens';
import { contrast, toHex } from '../lib/color';
import { settled } from '../lib/settled';
import copyIcon from '../assets/content-copy.svg';

const VARIANTS: { value: ButtonVariant; label: string; use: string }[] = [
  { value: 'primary', label: 'Primary', use: 'The main action in a region.' },
  { value: 'secondary', label: 'Secondary', use: 'A supporting action next to a primary.' },
  { value: 'ghost', label: 'Ghost', use: 'Quiet at rest; shows its fill on hover.' },
];
const SIZES: { value: ButtonSize; label: string; px: number }[] = [
  { value: 'small', label: 'Small', px: 32 },
  { value: 'medium', label: 'Medium', px: 40 },
  { value: 'large', label: 'Large', px: 48 },
];

/** Token expectations per type: what is painted at rest and when disabled. `bg: null` means transparent. */
const EXPECT: Record<ButtonVariant, { bg: string | null; fg: string; border: string | null; dBg: string | null; dFg: string; dBorder: string | null }> = {
  primary: { bg: 'button.primary.background.default', fg: 'button.primary.text.default', border: null, dBg: 'button.disabled.background', dFg: 'button.disabled.text', dBorder: null },
  secondary: { bg: null, fg: 'button.secondary.text.default', border: 'button.secondary.border.default', dBg: null, dFg: 'button.disabled.text', dBorder: 'button.disabled.border' },
  ghost: { bg: null, fg: 'button.ghost.text.default', border: null, dBg: null, dFg: 'button.disabled.text', dBorder: null },
};

/** [state, foreground token, background token (null = the surface the button sits on), minimum ratio]. */
const CONTRAST: Record<ButtonVariant, [string, string, string | null, number][]> = {
  primary: [
    ['Default', 'button.primary.text.default', 'button.primary.background.default', 4.5],
    ['Hover', 'button.primary.text.default', 'button.primary.background.hover', 4.5],
    ['Pressed', 'button.primary.text.default', 'button.primary.background.pressed', 4.5],
    ['Disabled', 'button.disabled.text', 'button.disabled.background', 0],
  ],
  secondary: [
    ['Default text', 'button.secondary.text.default', null, 4.5],
    ['Default border', 'button.secondary.border.default', null, 3],
    ['Hover', 'button.secondary.text.default', 'button.secondary.background.hover', 4.5],
    ['Pressed', 'button.secondary.text.default', 'button.secondary.background.pressed', 4.5],
    ['Disabled', 'button.disabled.text', null, 0],
  ],
  ghost: [
    ['Default', 'button.ghost.text.default', null, 4.5],
    ['Hover', 'button.ghost.text.default', 'button.ghost.background.hover', 4.5],
    ['Pressed', 'button.ghost.text.default', 'button.ghost.background.pressed', 4.5],
    ['Disabled', 'button.disabled.text', null, 0],
  ],
};

const Icon = () => <MaskIcon src={copyIcon} width={15.8333} height={18.3333} />;

export function ButtonPage() {
  const theme = useActiveTheme();
  const [variant, setVariant] = useState<ButtonVariant>('primary');
  const [size, setSize] = useState<ButtonSize>('medium');
  const [label, setLabel] = useState('Request transfer');
  const [disabled, setDisabled] = useState(false);
  const [lead, setLead] = useState(false);
  const [trail, setTrail] = useState(false);
  const [clicks, setClicks] = useState(0);
  const ref = useRef<HTMLButtonElement>(null);
  const [probe, setProbe] = useState<{ component: string | null; bg: string; fg: string; border: string; radius: string; height: number } | null>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    let live = true;
    settled(el).then(() => {
      if (!live) return;
      const cs = getComputedStyle(el);
      setProbe({ component: el.getAttribute('data-vc-component'), bg: /^rgba\(.*,\s*0\)$/.test(cs.backgroundColor) || cs.backgroundColor === 'transparent' ? 'transparent' : toHex(cs.backgroundColor), fg: toHex(cs.color), border: toHex(cs.borderTopColor), radius: cs.borderTopLeftRadius, height: el.getBoundingClientRect().height });
    });
    return () => { live = false; };
  }, [theme, disabled, label, variant, size, lead, trail]);

  const e = EXPECT[variant];
  const expBgTok = disabled ? e.dBg : e.bg;
  const expBg = expBgTok ? valueIn(expBgTok, theme).toUpperCase() : null;
  const expFg = valueIn(disabled ? e.dFg : e.fg, theme).toUpperCase();
  const expBorderTok = disabled ? e.dBorder : e.border;
  const expBorder = expBorderTok ? valueIn(expBorderTok, theme).toUpperCase() : null;
  const bgOk = probe ? (expBg ? probe.bg === expBg : probe.bg === 'transparent') : null;
  const ok = (b: boolean | null) => (b === null ? null : b ? <span className="text-feedback-success">✓</span> : <span className="text-feedback-error">✗</span>);
  const minH = SIZES.find((s) => s.value === size)!.px;
  const surface = valueIn('color.surface.default', theme);

  return (
    <>
      <PageHeader title="Button" intro={<>The action control, imported from the same public entry point the VantageCube dashboard will use: <code>import {'{'} Button {'}'} from '@vcube/ui'</code>. Mirrors the Figma component <FigmaLink node="39:393">Components / Buttons → Button</FigmaLink>: three types, three sizes, five states and optional leading and trailing icons.</>} />
      <Section title="Playground" intro="Hover, press, Tab to focus, then Enter or Space to activate. Switch Brand and Appearance in the top bar: the same instance restyles with no prop or class change.">
        <div className="grid gap-6 @min-[56rem]:grid-cols-[minmax(0,1fr)_20rem] [&>*]:min-w-0">
          <Card className="flex min-h-40 flex-col items-start justify-center gap-4">
            <Button
              ref={ref}
              variant={variant}
              size={size}
              disabled={disabled}
              leadingIcon={lead ? <Icon /> : undefined}
              trailingIcon={trail ? <Icon /> : undefined}
              onClick={() => setClicks((n) => n + 1)}
              data-testid="playground-button"
            >
              {label || 'Button'}
            </Button>
            <p className="type-meta-default text-secondary" aria-live="polite">Activated {clicks} {clicks === 1 ? 'time' : 'times'}</p>
          </Card>
          <Card className="flex flex-col gap-3">
            <OptionSelect label="Type" value={variant} options={VARIANTS.map((v) => ({ value: v.value, label: v.label }))} onChange={setVariant} />
            <OptionSelect label="Size" value={size} options={SIZES.map((s) => ({ value: s.value, label: s.label }))} onChange={setSize} />
            <label className="flex flex-col gap-1">
              <span className="type-label-control">Label</span>
              <input value={label} onChange={(ev) => setLabel(ev.target.value)} className="h-9 rounded-control border border-default bg-surface px-3 type-body-compact text-primary focus-visible:focus-ring" />
            </label>
            <label className="flex items-center gap-2 type-label-control">
              <input type="checkbox" checked={disabled} onChange={(ev) => setDisabled(ev.target.checked)} className="size-4 accent-[var(--vc-color-action-primary-background)] focus-visible:focus-ring" />
              Disabled
            </label>
            <label className="flex items-center gap-2 type-label-control">
              <input type="checkbox" checked={lead} onChange={(ev) => setLead(ev.target.checked)} className="size-4 accent-[var(--vc-color-action-primary-background)] focus-visible:focus-ring" />
              Leading icon
            </label>
            <label className="flex items-center gap-2 type-label-control">
              <input type="checkbox" checked={trail} onChange={(ev) => setTrail(ev.target.checked)} className="size-4 accent-[var(--vc-color-action-primary-background)] focus-visible:focus-ring" />
              Trailing icon
            </label>
          </Card>
        </div>
      </Section>
      <Section title="Types and sizes" intro="Every combination, rendered by the library Button. Small 32, medium 40 and large 48 px minimum height. Hover, press and Tab onto any of them to see the other states.">
        <div className="relative overflow-x-auto rounded-container border border-subtle">
          <table className="w-full min-w-[40rem] border-collapse text-left">
            <thead className="bg-surface-subtle">
              <tr>
                <th scope="col" className="px-3 py-2 type-heading-group">Type</th>
                {SIZES.map((s) => <th key={s.value} scope="col" className="px-3 py-2 type-heading-group">{s.label} · {s.px}px</th>)}
              </tr>
            </thead>
            <tbody>
              {VARIANTS.map((v) => (
                <tr key={v.value} className="border-t border-subtle bg-surface align-middle">
                  <th scope="row" className="px-3 py-3 text-left"><span className="type-heading-group">{v.label}</span><span className="block type-meta-default font-normal text-secondary">{v.use}</span></th>
                  {SIZES.map((s) => <td key={s.value} className="px-3 py-3"><Button variant={v.value} size={s.value}>Button</Button></td>)}
                </tr>
              ))}
              <tr className="border-t border-subtle bg-surface align-middle">
                <th scope="row" className="px-3 py-3 text-left"><span className="type-heading-group">Disabled</span><span className="block type-meta-default font-normal text-secondary">Inert; leaves the tab order.</span></th>
                {VARIANTS.map((v) => <td key={v.value} className="px-3 py-3"><Button variant={v.value} disabled>{v.label}</Button></td>)}
              </tr>
              <tr className="border-t border-subtle bg-surface align-middle">
                <th scope="row" className="px-3 py-3 text-left"><span className="type-heading-group">With icons</span><span className="block type-meta-default font-normal text-secondary">20px slots, 4px gap.</span></th>
                <td className="px-3 py-3"><Button leadingIcon={<Icon />}>Copy</Button></td>
                <td className="px-3 py-3"><Button variant="secondary" trailingIcon={<Icon />}>Copy</Button></td>
                <td className="px-3 py-3"><Button variant="ghost" leadingIcon={<Icon />} trailingIcon={<Icon />}>Copy</Button></td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>
      <Section title="Library check" intro="Read live from the rendered playground button and compared with the token source for the active theme.">
        <Card>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-2 @min-[48rem]:grid-cols-[12rem_minmax(0,1fr)]">
            <dt className="type-meta-default text-secondary">Implementation</dt>
            <dd className="type-data-value" data-testid="impl">{probe?.component === 'button' ? `@vcube/ui Button (data-vc-component="button", ${variant}, ${size})` : '…'}</dd>
            <dt className="type-meta-default text-secondary">Active theme</dt>
            <dd className="type-data-value">{comboLabel(theme)}</dd>
            <dt className="type-meta-default text-secondary">Background</dt>
            <dd className="type-data-value" data-testid="check-bg">{probe?.bg} applied · {expBg ?? 'transparent'} expected {ok(bgOk)}</dd>
            <dt className="type-meta-default text-secondary">Label color</dt>
            <dd className="type-data-value" data-testid="check-fg">{probe?.fg} applied · {expFg} expected {probe && ok(probe.fg === expFg)}</dd>
            {expBorder && (<>
              <dt className="type-meta-default text-secondary">Border</dt>
              <dd className="type-data-value" data-testid="check-border">{probe?.border} applied · {expBorder} expected {probe && ok(probe.border === expBorder)}</dd>
            </>)}
            <dt className="type-meta-default text-secondary">Label contrast</dt>
            <dd className="type-data-value">{probe ? `${contrast(probe.fg, expBg ?? surface).toFixed(2)}:1${disabled ? ' (disabled controls are exempt)' : ' (needs 4.5:1)'}` : '…'}</dd>
            <dt className="type-meta-default text-secondary">Height</dt>
            <dd className="type-data-value" data-testid="check-height">{probe ? `${probe.height}px rendered · ${minH}px minimum (button/size/${size}/min-height)` : '…'} {probe && ok(probe.height >= minH)}</dd>
            <dt className="type-meta-default text-secondary">Corner radius</dt>
            <dd className="type-data-value">{probe?.radius} (button/radius → radius/control)</dd>
          </dl>
        </Card>
      </Section>
      <Section title="Contrast by type" intro="Measured for the active theme. Text needs 4.5:1 (WCAG 1.4.3) and the secondary border and focus ring 3:1 (1.4.11); disabled controls are exempt. Secondary and ghost sit on color/surface/default here.">
        <div className="relative overflow-x-auto rounded-container border border-subtle">
          <table className="w-full min-w-[48rem] border-collapse text-left">
            <thead className="bg-surface-subtle">
              <tr>{['Type', 'State', 'Foreground', 'Background', 'Ratio'].map((h) => <th key={h} scope="col" className="px-3 py-2 type-heading-group">{h}</th>)}</tr>
            </thead>
            <tbody>
              {VARIANTS.flatMap((v) => CONTRAST[v.value].map(([state, fg, bg, min]) => {
                const fgV = valueIn(fg, theme);
                const bgV = bg ? valueIn(bg, theme) : surface;
                const ratio = contrast(fgV, bgV);
                return (
                  <tr key={`${v.value}-${state}`} className="border-t border-subtle bg-surface">
                    <td className="px-3 py-2 type-heading-group">{v.label}</td>
                    <td className="px-3 py-2 type-body-compact">{state}</td>
                    <td className="px-3 py-2 type-data-value"><span className="mr-2 inline-block size-3 rounded-small border border-subtle align-middle" style={{ backgroundColor: fgV }} />{byPath.get(fg)?.figma} · {fgV}</td>
                    <td className="px-3 py-2 type-data-value"><span className="mr-2 inline-block size-3 rounded-small border border-subtle align-middle" style={{ backgroundColor: bgV }} />{bg ? byPath.get(bg)?.figma : 'color/surface/default'} · {bgV}</td>
                    <td className="px-3 py-2 type-data-value">{ratio.toFixed(2)}:1 {min ? (ratio >= min ? <span className="text-feedback-success">✓ ≥ {min}:1</span> : <span className="text-feedback-error">✗ &lt; {min}:1</span>) : <span className="text-secondary">exempt</span>}</td>
                  </tr>
                );
              }))}
              <tr className="border-t border-subtle bg-surface">
                <td className="px-3 py-2 type-heading-group">All</td>
                <td className="px-3 py-2 type-body-compact">Focus ring</td>
                <td className="px-3 py-2 type-data-value"><span className="mr-2 inline-block size-3 rounded-small border border-subtle align-middle" style={{ backgroundColor: valueIn('button.focus.ring', theme) }} />{byPath.get('button.focus.ring')?.figma} · {valueIn('button.focus.ring', theme)}</td>
                <td className="px-3 py-2 type-data-value"><span className="mr-2 inline-block size-3 rounded-small border border-subtle align-middle" style={{ backgroundColor: surface }} />color/surface/default · {surface}</td>
                <td className="px-3 py-2 type-data-value">{contrast(valueIn('button.focus.ring', theme), surface).toFixed(2)}:1 {contrast(valueIn('button.focus.ring', theme), surface) >= 3 ? <span className="text-feedback-success">✓ ≥ 3:1</span> : <span className="text-feedback-error">✗ &lt; 3:1</span>}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>
      <Section title="Tokens" intro="Every Button token, with its value in the active theme. Types share the radius and focus ring; sizes only set the minimum height (density-bound, never below the input target).">
        <TokenTable paths={[
          'button.primary.background.default',
          'button.primary.background.hover',
          'button.primary.background.pressed',
          'button.primary.text.default',
          'button.primary.radius',
          'button.secondary.border.default',
          'button.secondary.text.default',
          'button.secondary.background.hover',
          'button.secondary.background.pressed',
          'button.ghost.text.default',
          'button.ghost.background.hover',
          'button.ghost.background.pressed',
          'button.disabled.background',
          'button.disabled.border',
          'button.disabled.text',
          'button.focus.ring',
          'button.radius',
          'button.size.small.min-height',
          'button.size.medium.min-height',
          'button.size.large.min-height',
        ]} />
      </Section>
      <Section title="Usage">
        <Code>{`import { Button } from '@vcube/ui';

<Button onClick={requestTransfer}>Request transfer</Button>                 // primary, medium
<Button variant="secondary" size="small">Cancel</Button>
<Button variant="ghost" leadingIcon={<CopyIcon />}>Copy link</Button>
<Button disabled>Request transfer</Button>

// Native <button>: Tab focuses, Enter and Space activate. type defaults to "button".
// Props: variant ("primary" | "secondary" | "ghost"), size ("small" | "medium" | "large"),
//        leadingIcon, trailingIcon, plus every <button> attribute.
// Icons are decorative (aria-hidden). Make the label say what the button does.`}</Code>
      </Section>
      <Section title="Keyboard and accessibility">
        <Notes items={[
          'A native button: focusable with Tab, activated with Enter or Space, announced as a button.',
          'The focus ring (2px, 2px offset, button/focus/ring) appears on keyboard focus (:focus-visible), not on mouse click.',
          'Disabled uses the native disabled attribute, so it leaves the tab order and ignores clicks.',
          'Minimum height 32 / 40 / 48px; the label can grow with text enlargement.',
        ]} />
      </Section>
      <Section title="Migration from the first release">
        <Notes items={[
          'The public API is unchanged: variant defaults to "primary" and every <button> attribute still works. New optional props: size, leadingIcon, trailingIcon.',
          'The default (medium) is now 40px high, was 36px, to match Figma. The gap between label and icon is 4px, was 8px. Layouts that relied on 36px rows need a size="small" button (32px) or a taller row.',
          'Disabled colors now come from the button/disabled/* component tokens. The values are the same.',
        ]} />
      </Section>
    </>
  );
}
