import { useEffect, useRef, useState } from 'react';
import { Button, Snackbar, SnackbarProvider, TextField, useSnackbar, type SnackbarLayout, type SnackbarTone } from '@vcube/ui';
import { Card, Code, ContrastTable, FigmaLink, Notes, OptionSelect, PageHeader, Section, SpecTable, TokenTable, Toggle } from '../components';

const link = 'rounded-small text-link underline underline-offset-2 focus-visible:focus-ring';
const noop = () => {};

const TONES: { tone: SnackbarTone; name: string; message: string; action: string; when: string }[] = [
  { tone: 'neutral', name: 'Neutral', message: 'Recommendation dismissed.', action: 'Undo', when: 'A routine change. The default.' },
  { tone: 'info', name: 'Info', message: 'Transfer order TO-1042 needs review.', action: 'Review', when: 'Something useful to know about what the user just did.' },
  { tone: 'success', name: 'Success', message: 'Draft created.', action: 'View draft', when: 'A task finished.' },
  { tone: 'warning', name: 'Warning', message: 'Layout saved with one widget unavailable.', action: 'Undo', when: 'It worked, with a limit.' },
  { tone: 'danger', name: 'Danger', message: 'Could not update order.', action: 'Retry', when: 'A small failure the user can recover from.' },
];

const CONTRAST: [string, string, string, number, string][] = [
  ['Message on the container', 'color.text.primary', 'color.surface.raised', 4.5, 'WCAG 1.4.3'],
  ['Action label on the container', 'text-button.text.default', 'color.surface.raised', 4.5, 'WCAG 1.4.3'],
  ['Close icon on the container', 'icon-button.foreground.default', 'color.surface.raised', 3, 'WCAG 1.4.11'],
  ...TONES.map((t) => [`${t.name} icon on the container`, `color.status.${t.tone}.icon`, 'color.surface.raised', 3, 'WCAG 1.4.11'] as [string, string, string, number, string]),
  ['Focus ring on the container', 'button.focus.ring', 'color.surface.raised', 3, 'WCAG 2.4.7'],
];

function Playground() {
  const [tone, setTone] = useState<SnackbarTone>('neutral');
  const [layout, setLayout] = useState<SnackbarLayout>('inline');
  const [message, setMessage] = useState('Filter reset.');
  const [label, setLabel] = useState('Undo');
  const [action, setAction] = useState(true);
  const shared = { 'data-testid': 'snack-demo', message: message || 'Filter reset.', tone, layout };
  return (
    <div className="grid gap-4 @min-[48rem]:grid-cols-[minmax(0,1fr)_18rem] [&>*]:min-w-0">
      <Card className="flex min-h-40 items-center justify-center">
        {action ? <Snackbar {...shared} actionLabel={label || 'Undo'} onAction={noop} onClose={noop} /> : <Snackbar {...shared} />}
      </Card>
      <Card className="flex flex-col gap-3">
        <OptionSelect<SnackbarTone> label="Tone" value={tone} options={TONES.map((t) => ({ value: t.tone, label: t.name }))} onChange={setTone} />
        <TextField size="small" label="Message" value={message} onChange={(e) => setMessage(e.target.value)} />
        <Toggle label="Action" checked={action} onChange={setAction} />
        {action ? (
          <>
            <TextField size="small" label="Action label" value={label} onChange={(e) => setLabel(e.target.value)} />
            <OptionSelect<SnackbarLayout> label="Layout" value={layout} options={[{ value: 'inline', label: 'Inline' }, { value: 'stacked', label: 'Stacked' }]} onChange={setLayout} />
          </>
        ) : <p className="type-body-compact text-secondary">Without an action there is no Close button and no Stacked layout.</p>}
      </Card>
    </div>
  );
}

const WIDGETS = ['Excess by region', 'Open transfer orders', 'Demand forecast'];

function LiveDemo({ sticky, setSticky }: { sticky: boolean; setSticky: (on: boolean) => void }) {
  const snackbar = useSnackbar();
  const [hidden, setHidden] = useState(0);
  const [result, setResult] = useState('Nothing yet.');
  const list = useRef<HTMLUListElement>(null);
  const restored = useRef(false);
  const visible = WIDGETS.slice(0, WIDGETS.length - hidden);

  // After Undo, focus goes to the restored widget.
  useEffect(() => {
    if (!restored.current) return;
    restored.current = false;
    (list.current?.lastElementChild as HTMLElement | null)?.focus();
  }, [hidden]);

  const hideWidget = () => {
    if (hidden === WIDGETS.length) { snackbar.show({ message: 'Every widget is already hidden.', tone: 'info' }); return; }
    setHidden((n) => n + 1);
    snackbar.show({
      message: '1 widget hidden.',
      action: { label: 'Undo', onAction: () => { restored.current = true; setHidden((n) => n - 1); setResult('Undone. The widget is back.'); } },
      onCommit: () => setResult('Committed. The widget stays hidden.'),
      combine: { key: 'hide-widget', message: (n) => `${n} widgets hidden.` },
    });
  };
  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" onClick={() => snackbar.show({ message: 'Filter reset.' })}>Reset filter</Button>
        <Button variant="secondary" onClick={hideWidget}>Hide a widget</Button>
        <Button variant="secondary" onClick={() => snackbar.show({ message: 'Draft created. Nothing has been submitted.', tone: 'success', action: { label: 'View draft', onAction: () => setResult('The draft would open.') }, onCommit: () => setResult('Closed without opening the draft.') })}>Create draft</Button>
      </div>
      <ul ref={list} aria-label="Visible widgets" className="m-0 flex list-none flex-wrap gap-2 p-0" data-testid="snack-widgets">
        {visible.map((w) => <li key={w} tabIndex={-1} className="rounded-small border border-subtle px-3 py-1 type-body-compact focus-visible:focus-ring">{w}</li>)}
      </ul>
      <p className="type-body-compact text-secondary" data-testid="snack-result">Last result: {result}</p>
      <Toggle label="Leave room for a 56px sticky bar" checked={sticky} onChange={setSticky} />
    </Card>
  );
}

export function SnackbarPage() {
  const area = useRef<HTMLDivElement>(null);
  const [sticky, setSticky] = useState(false);
  return (
    <SnackbarProvider container={area} bottomOffset={sticky ? 56 : 0}>
      <div ref={area}>
        <PageHeader title="Snackbar" intro={<>A brief message that confirms something the user just did and can offer one action, such as Undo. It does not block the page. Mirrors the component set <FigmaLink node="1100:7694">Patterns / Notifications → Snackbar</FigmaLink> and its documentation <FigmaLink node="1150:45">Standard / Snackbar</FigmaLink>.</>} />

        <Section title="Playground" intro="The component on its own. The buttons in it do nothing here; the next section shows it working.">
          <Playground />
        </Section>

        <Section title="Try it on this page" intro="Messages slide up from the bottom of the viewport. Reset filter goes away after 6 seconds. The other two wait for you. Hide several widgets in a row to see them combine.">
          <LiveDemo sticky={sticky} setSticky={setSticky} />
        </Section>

        <Section title="When to use it" intro="After a quick, non-blocking action such as hiding a widget, creating a draft or resetting a filter.">
          <SpecTable
            head={['Use', 'When']}
            rows={[
              ['Snackbar', 'The user did something small, it is reversible or informational, and the result can be seen elsewhere.'],
              ['Inline error or banner', 'The user must resolve something. It stays, with the recovery action. A failed transfer order submission belongs here.'],
              ['Notification Center, My tasks', 'Follow-up work.'],
              ['Dialog', 'The user must decide before continuing.'],
            ]}
          />
          <Notes items={[
            <>Never make it the only confirmation of a transaction.</>,
            <>Undo must also be possible later from somewhere that stays, such as a list of hidden widgets. See the <a className={link} href="#/patterns/notifications">Notification Center</a> for messages that need to be kept.</>,
          ]} />
        </Section>

        <Section title="Variants and states" intro="Five tones, with and without an action. Hover, pressed and focus belong to the Text Button and Icon Button inside. The buttons in these examples do nothing.">
          <div className="grid gap-4 @min-[52rem]:grid-cols-2" data-testid="snack-variants">
            <Card className="flex flex-col gap-3">
              <h3 className="type-heading-group">Inline, with an action (default)</h3>
              {TONES.map((t) => <Snackbar key={t.tone} tone={t.tone} message={t.message} actionLabel={t.action} onAction={noop} onClose={noop} />)}
            </Card>
            <Card className="flex flex-col gap-3">
              <h3 className="type-heading-group">Stacked, for narrow widths</h3>
              {TONES.map((t) => <Snackbar key={t.tone} layout="stacked" tone={t.tone} message={t.message} actionLabel={t.action} onAction={noop} onClose={noop} />)}
            </Card>
            <Card className="flex flex-col gap-3">
              <h3 className="type-heading-group">Inline, without an action</h3>
              {TONES.map((t) => <Snackbar key={t.tone} tone={t.tone} message={t.message} />)}
            </Card>
          </div>
          <SpecTable head={['Tone', 'Use when', 'Example']} rows={TONES.map((t) => [t.name, t.when, t.message])} />
        </Section>

        <Section title="Timing, queue and placement" intro="SnackbarProvider applies these rules from the Figma documentation.">
          <SpecTable
            testId="snack-rules"
            head={['Rule', 'Behavior']}
            rows={[
              ['No action', 'Goes away after 6 seconds. Hover or focus pauses it; it then stays for at least 3 more seconds.'],
              ['With an action', 'No timer. It stays until the action, Close, Escape, a newer action message, or the user leaves the page.'],
              ['Commit', 'If the message ends without the action being used, onCommit runs.'],
              ['One at a time', 'A new action message replaces the current one and commits it.'],
              ['Queue', 'A message without an action waits behind an action message. One at most, the newest wins, and it is dropped if it would show after 5 seconds.'],
              ['Combine', 'Repeats of the same action become one message: “3 widgets hidden.”'],
              ['Motion', 'Slides up from below the bottom edge of the viewport: 300 ms, ease-out. It leaves with the same move in reverse. With reduced motion it appears and goes at once.'],
              ['Bottom margin', '64 px to the bottom edge of the viewport, at every width.'],
              ['From 768px', 'Centered on the content area, so it never covers the navigation rail.'],
              ['Below 768px', 'The viewport width minus 32 px. Stacked where 328 px or less is left.'],
              ['Sticky bars', 'Pass their height as bottomOffset. The message moves up only if the bar needs more than the 64 px, and then stays 16 px above it. The on-screen keyboard works the same way.'],
            ]}
          />
        </Section>

        <Section title="Properties and specifications" intro="From the Figma component set. Token values are provisional.">
          <SpecTable
            head={['Property', 'Value']}
            rows={[
              ['Message', 'Text, required. Up to 2 lines, about 80 characters. Longer text wraps and is never cut off.'],
              ['Tone', 'Neutral (default) · Info · Success · Warning · Danger. Sets the icon and its color.'],
              ['Action', 'Optional. One Text Button (Medium) with a label of one or two words.'],
              ['Close', 'Icon Button, 40 × 40. Always there with an action, never without one.'],
              ['Layout', 'Inline (default) · Stacked, which puts the action on its own row.'],
              ['Width', '360 px by default, 328 stacked. From 288 to 560.'],
              ['Height', '46 px without an action, 66 with one, 110 stacked, for one line of text.'],
              ['Padding and gap', '16 px left, 12 px on the other sides. 12 px between parts, 4 px between stacked rows.'],
              ['Icon', '20 px, rounded style.'],
              ['Text', 'Body/Compact 14/20.'],
            ]}
          />
          <Notes items={[
            <>Say what happened in plain words: “Filter reset.” Avoid “Success!” and “Are you sure?”.</>,
            <>Start the action with a verb: Undo, View draft, Retry.</>,
            <>In Figma, Show close can be turned off. The documentation requires Close with an action, so code always shows it.</>,
          ]} />
        </Section>

        <Section title="Contrast" intro="Measured for the active theme. Text needs 4.5:1 (WCAG 1.4.3); icons and the focus ring need 3:1 (1.4.11).">
          <ContrastTable pairs={CONTRAST} testId="snack-contrast" />
        </Section>

        <Section title="Tokens" intro="No new tokens. The shadow is Elevation/Overlay.">
          <TokenTable paths={['color.surface.raised', 'color.border.default', 'color.text.primary', ...TONES.map((t) => `color.status.${t.tone}.icon`), 'radius.container', 'space.1', 'space.3', 'space.4']} />
        </Section>

        <Section title="Usage">
          <Code>{`import { SnackbarProvider, useSnackbar } from '@vcube/ui';

// Once, around the app. \`content\` is a ref to the content area.
<SnackbarProvider container={content} bottomOffset={stickyBarHeight}>…</SnackbarProvider>

const snackbar = useSnackbar();

snackbar.show({ message: 'Filter reset.' });

snackbar.show({
  message: '1 widget hidden.',
  action: { label: 'Undo', onAction: restore },
  onCommit: saveLayout,
  combine: { key: 'hide-widget', message: (n) => \`\${n} widgets hidden.\` },
});

snackbar.dismiss(); // when the user leaves the page`}</Code>
        </Section>

        <Section title="Keyboard and accessibility">
          <Notes items={[
            <>Announced politely through role="status". Set urgent (role="alert") only when the user must know at once, never for routine confirmations.</>,
            <>Focus never moves to it on its own. The action and Close are reachable with Tab, and Escape dismisses the message.</>,
            <>If focus is inside when the message goes away, it returns to where it was. After Undo, move focus to the restored element in onAction, as the demo does.</>,
            <>snackbar.focus() moves focus into the message, ready for a keyboard shortcut. The key is not chosen yet.</>,
            <>Neutral and Info use the same icon in different colors, so the words must carry the meaning.</>,
            <>While a <a className={link} href="#/side-panel/side-panel">Side panel</a> or another modal is open, the rest of the page can’t be used, and that includes a Snackbar behind it. Show feedback inside the panel, or after it closes.</>,
            <>Not yet verified with a person: screen-reader output (VoiceOver, NVDA), a real on-screen keyboard, forced colors and 200% text size.</>,
          ]} />
        </Section>

        <Section title="Open design questions">
          <Notes items={[
            <>The 64 px margin and the slide were decided by the design owner on 29 Dec 2026. The Figma documentation still says 16 to 24 px and that motion is not specified, and needs updating.</>,
            <>Which keyboard shortcut moves focus to the message?</>,
          ]} />
        </Section>
      </div>
    </SnackbarProvider>
  );
}
