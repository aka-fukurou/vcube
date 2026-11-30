import { useEffect, useRef, useState } from 'react';
import { Button } from '@vcube/ui';
import { Card, Code, PageHeader, Section, comboLabel, useActiveTheme } from '../components';
import { byPath, valueIn } from '../lib/tokens';
import { contrast, toHex } from '../lib/color';
import { settled } from '../lib/settled';

const STATES: [string, string, string, string][] = [
  ['Default', 'bg-button-primary text-button-primary', 'button.primary.background.default', 'button.primary.text.default'],
  ['Hover', 'enabled:hover:bg-button-primary-hover', 'button.primary.background.hover', 'button.primary.text.default'],
  ['Pressed', 'enabled:active:bg-button-primary-pressed', 'button.primary.background.pressed', 'button.primary.text.default'],
  ['Focus', 'focus-visible:focus-ring', 'color.focus.ring', 'color.surface.default'],
  ['Disabled', 'disabled:bg-action-disabled disabled:text-action-disabled', 'color.action.disabled.background', 'color.action.disabled.text'],
];

export function ButtonPage() {
  const theme = useActiveTheme();
  const [label, setLabel] = useState('Request transfer');
  const [disabled, setDisabled] = useState(false);
  const [clicks, setClicks] = useState(0);
  const ref = useRef<HTMLButtonElement>(null);
  const [probe, setProbe] = useState<{ component: string | null; bg: string; fg: string; radius: string } | null>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    let live = true;
    settled(el).then(() => {
      if (!live) return;
      const cs = getComputedStyle(el);
      setProbe({ component: el.getAttribute('data-vc-component'), bg: toHex(cs.backgroundColor), fg: toHex(cs.color), radius: cs.borderTopLeftRadius });
    });
    return () => { live = false; };
  }, [theme, disabled, label]);
  const expectBg = valueIn(disabled ? 'color.action.disabled.background' : 'button.primary.background.default', theme).toUpperCase();
  const expectFg = valueIn(disabled ? 'color.action.disabled.text' : 'button.primary.text.default', theme).toUpperCase();
  return (
    <>
      <PageHeader title="Button" intro="The first library component. Imported from the same public entry point the VantageCube dashboard will use: import { Button } from '@vcube/ui'." />
      <Section title="Try it" intro="Hover, press, Tab to focus, then Enter or Space to activate. Switch Brand and Appearance in the header: the same instance restyles with no prop or class change.">
        <div className="grid gap-4 @min-[56rem]:grid-cols-[minmax(0,1fr)_20rem]">
          <Card className="flex min-h-40 flex-col items-start justify-center gap-4">
            <Button ref={ref} disabled={disabled} onClick={() => setClicks((n) => n + 1)} data-testid="playground-button">{label || 'Button'}</Button>
            <p className="type-meta-default text-secondary" aria-live="polite">Activated {clicks} {clicks === 1 ? 'time' : 'times'}</p>
          </Card>
          <Card className="flex flex-col gap-3">
            <label className="flex flex-col gap-1">
              <span className="type-label-control">Label</span>
              <input value={label} onChange={(e) => setLabel(e.target.value)} className="h-9 rounded-control border border-default bg-surface px-3 type-body-compact text-primary focus-visible:focus-ring" />
            </label>
            <label className="flex items-center gap-2 type-label-control">
              <input type="checkbox" checked={disabled} onChange={(e) => setDisabled(e.target.checked)} className="size-4 accent-[var(--vc-color-action-primary-background)] focus-visible:focus-ring" />
              Disabled
            </label>
          </Card>
        </div>
      </Section>
      <Section title="Library check" intro="Read live from the rendered element and compared with the token source for the active theme.">
        <Card>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-2 @min-[48rem]:grid-cols-[12rem_minmax(0,1fr)]">
            <dt className="type-meta-default text-secondary">Implementation</dt>
            <dd className="type-data-value" data-testid="impl">{probe?.component === 'button' ? '@vcube/ui Button (data-vc-component="button")' : '…'}</dd>
            <dt className="type-meta-default text-secondary">Active theme</dt>
            <dd className="type-data-value">{comboLabel(theme)}</dd>
            <dt className="type-meta-default text-secondary">Background</dt>
            <dd className="type-data-value" data-testid="check-bg">{probe?.bg} applied · {expectBg} expected {probe && (probe.bg === expectBg ? <span className="text-feedback-success">✓</span> : <span className="text-feedback-error">✗</span>)}</dd>
            <dt className="type-meta-default text-secondary">Label color</dt>
            <dd className="type-data-value" data-testid="check-fg">{probe?.fg} applied · {expectFg} expected {probe && (probe.fg === expectFg ? <span className="text-feedback-success">✓</span> : <span className="text-feedback-error">✗</span>)}</dd>
            <dt className="type-meta-default text-secondary">Label contrast</dt>
            <dd className="type-data-value">{probe ? `${contrast(probe.fg, probe.bg).toFixed(2)}:1${disabled ? ' (disabled controls are exempt)' : ' (needs 4.5:1)'}` : '…'}</dd>
            <dt className="type-meta-default text-secondary">Corner radius</dt>
            <dd className="type-data-value">{probe?.radius} (button/primary/radius → radius/control)</dd>
          </dl>
        </Card>
      </Section>
      <Section title="States and tokens" intro="Values for the active theme. Every state is a component or semantic token; the classes never change with the theme.">
        <div className="overflow-x-auto rounded-container border border-subtle">
          <table className="w-full min-w-[52rem] border-collapse text-left">
            <thead className="bg-surface-subtle">
              <tr>{['State', 'Classes', 'Token', 'Value', 'Contrast'].map((h) => <th key={h} scope="col" className="px-3 py-2 type-heading-group">{h}</th>)}</tr>
            </thead>
            <tbody>
              {STATES.map(([state, cls, tok, against]) => {
                const v = valueIn(tok, theme);
                const ratio = contrast(state === 'Focus' ? v : valueIn(against, theme), state === 'Focus' ? valueIn(against, theme) : v);
                const min = state === 'Focus' ? 3 : state === 'Disabled' ? 0 : 4.5;
                return (
                  <tr key={state} className="border-t border-subtle bg-surface">
                    <td className="px-3 py-2 type-heading-group">{state}</td>
                    <td className="px-3 py-2 type-data-value">{cls}</td>
                    <td className="px-3 py-2 type-data-value">{byPath.get(tok)?.figma}</td>
                    <td className="px-3 py-2 type-data-value"><span className="mr-2 inline-block size-3 rounded-small border border-subtle align-middle" style={{ backgroundColor: v }} />{v}</td>
                    <td className="px-3 py-2 type-data-value">{ratio.toFixed(2)}:1 {min ? (ratio >= min ? <span className="text-feedback-success">✓ ≥ {min}:1</span> : <span className="text-feedback-error">✗ &lt; {min}:1</span>) : <span className="text-secondary">exempt</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Section>
      <Section title="Usage">
        <Code>{`import { Button } from '@vcube/ui';

<Button onClick={requestTransfer}>Request transfer</Button>
<Button disabled>Request transfer</Button>

// Native <button>: Tab focuses, Enter and Space activate.
// Props: variant ("primary"), plus every <button> attribute. type defaults to "button".`}</Code>
      </Section>
      <Section title="Keyboard and accessibility">
        <Card>
          <ul className="flex list-disc flex-col gap-1 pl-5 type-body-compact">
            <li>A native button: focusable with Tab, activated with Enter or Space, announced as a button.</li>
            <li>Focus ring appears on keyboard focus (:focus-visible), not on mouse click.</li>
            <li>Disabled uses the native disabled attribute, so it leaves the tab order and ignores clicks.</li>
            <li>Minimum height 36px; the label can grow with text enlargement.</li>
          </ul>
        </Card>
      </Section>
    </>
  );
}
