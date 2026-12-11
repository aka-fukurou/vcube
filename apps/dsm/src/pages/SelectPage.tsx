import { useState } from 'react';
import { Button, Select, type SelectOption } from '@vcube/ui';
import { Card, Code, ContrastTable, FigmaLink, Notes, PageHeader, Section, Segmented, TokenTable, Toggle } from '../components';

const STATUSES: SelectOption[] = [
  { value: 'all', label: 'All statuses' }, { value: 'requested', label: 'Requested' }, { value: 'approved', label: 'Approved' },
  { value: 'in-transit', label: 'In transit' }, { value: 'received', label: 'Received' },
];
const ORDERS = [
  { id: 'TO-1042', status: 'in-transit' }, { id: 'TO-1047', status: 'requested' }, { id: 'TO-1052', status: 'received' }, { id: 'TO-1060', status: 'approved' },
];
const FACILITIES: SelectOption[] = [
  { value: 'wh-201', label: 'WH-201 (Buffalo)' }, { value: 'wh-300', label: 'WH-300 (Boston)' }, { value: 'wh-310', label: 'WH-310 (Boston Seaport)' },
  { value: 'wh-412', label: 'WH-412 Annex, Receiving and cross-dock facility with a very long name' }, { value: 'wh-500', label: 'WH-500 (Closed)', disabled: true }, { value: 'wh-612', label: 'WH-612 (Providence)' },
  { value: 'wh-700', label: 'WH-700 (Albany)' }, { value: 'wh-815', label: 'WH-815 (Hartford)' },
];

export function SelectPage() {
  const [popup, setPopup] = useState<'native' | 'custom'>('custom');
  const [size, setSize] = useState<'small' | 'medium'>('medium');
  const [required, setRequired] = useState(false);
  const [error, setError] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [value, setValue] = useState('');

  const [status, setStatus] = useState('all');
  const shown = status === 'all' ? ORDERS : ORDERS.filter((o) => o.status === status);

  const [dest, setDest] = useState('');
  const [destError, setDestError] = useState<string | undefined>();
  const [requested, setRequested] = useState('');

  return (
    <>
      <PageHeader title="Select" intro={<>A single-selection field for choosing one value from a short, predefined list. Mirrors <FigmaLink node="95:681">Component / Forms → Select</FigmaLink> and uses the exported React component <code>Select</code> from <code>@vcube/ui</code>. Figma recommends the native popup wherever it meets the design, so that is the default; the custom popup is the select-only combobox.</>} />
      <Section title="Try it" intro="Native: the browser draws the list (always use it on touch devices). Custom: Enter, Space or Down open it; Up, Down, Home, End, Page Up and Page Down move the highlight; typing jumps by first letter; Enter or Space commits; Escape closes; Tab commits and moves on. Hover moves the highlight but never selects.">
        <div className="grid gap-6 @min-[56rem]:grid-cols-[minmax(0,1fr)_20rem] [&>*]:min-w-0">
          <Card className="flex min-h-56 flex-col justify-start">
            <Select
              label="Destination facility"
              popup={popup}
              size={size}
              required={required}
              disabled={disabled}
              options={FACILITIES}
              value={value}
              onValueChange={setValue}
              placeholder="Select an option"
              helperText="Where the transfer is delivered."
              error={error ? 'Select a destination facility.' : undefined}
              data-testid="select-demo"
            />
            <p className="mt-3 type-meta-default text-secondary" aria-live="polite" data-testid="select-value">Value: {value || 'none'}</p>
          </Card>
          <Card className="flex flex-col gap-3">
            <Segmented label="Popup" value={popup} options={[{ value: 'native', label: 'Native' }, { value: 'custom', label: 'Custom' }]} onChange={setPopup} labelAlways />
            <Segmented label="Size" value={size} options={[{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }]} onChange={setSize} labelAlways />
            <Toggle label="Required" checked={required} onChange={setRequired} />
            <Toggle label="Error" checked={error} onChange={setError} />
            <Toggle label="Disabled" checked={disabled} onChange={setDisabled} />
          </Card>
        </div>
      </Section>
      <Section title="Dashboard filter: order status" intro="Choosing an option updates the results in place. The count is announced in a polite live region; focus does not move and nothing submits on selection. “All statuses” clears the filter.">
        <Card className="flex max-w-[28rem] flex-col gap-3">
          <Select label="Order status" popup="custom" size="small" options={STATUSES} value={status} onValueChange={setStatus} data-testid="status-filter" />
          <ul className="type-data-value" data-testid="status-results">{shown.map((o) => <li key={o.id}>{o.id} · {STATUSES.find((s) => s.value === o.status)?.label}</li>)}</ul>
          <p role="status" className="type-meta-default text-secondary" data-testid="status-live">Showing {shown.length} of {ORDERS.length} transfer orders</p>
        </Card>
      </Section>
      <Section title="Required form field" intro="Press Request transfer with nothing chosen: the error appears with its correction, and it clears the moment a valid option is chosen (not on blur).">
        <Card className="flex max-w-[24rem] flex-col gap-4">
          <Select label="Destination facility" popup="native" required options={FACILITIES} value={dest} onValueChange={(v) => { setDest(v); setDestError(undefined); }} error={destError} data-testid="dest-native" />
          <Button onClick={() => { if (!dest) { setDestError('Select a destination facility.'); setRequested(''); } else setRequested(`Requested transfer to ${FACILITIES.find((f) => f.value === dest)?.label}`); }}>Request transfer</Button>
          <p role="status" className="type-meta-default text-secondary">{requested}</p>
        </Card>
      </Section>
      <Section title="Contrast" intro="Measured for the active theme. Text needs 4.5:1 (WCAG 1.4.3); the trigger boundary, chevron, checkmark and focus indicators 3:1 (1.4.11, 2.4.7). Disabled is exempt.">
        <ContrastTable testId="sel-contrast" pairs={[
          ['Value on the trigger', 'select.text.value', 'select.background.default', 4.5, '1.4.3'],
          ['Placeholder on the trigger', 'select.text.placeholder', 'select.background.default', 4.5, '1.4.3'],
          ['Helper text on a surface', 'select.text.helper', 'color.surface.default', 4.5, '1.4.3'],
          ['Trigger border', 'select.border.default', 'select.background.default', 3, '1.4.11'],
          ['Trigger border (open)', 'select.border.active', 'select.background.default', 3, '1.4.11'],
          ['Trigger border (error)', 'select.border.error', 'select.background.default', 3, '1.4.11'],
          ['Chevron on the trigger', 'select.icon.default', 'select.background.default', 3, '1.4.11'],
          ['Option text on the list', 'select-option.text.default', 'select-list.background', 4.5, '1.4.3'],
          ['Option text on the highlighted row', 'select-option.text.default', 'select-option.background.highlighted', 4.5, '1.4.3'],
          ['Option text on the selected row', 'select-option.text.default', 'select-option.background.selected', 4.5, '1.4.3'],
          ['Checkmark on the selected row', 'select-option.check', 'select-option.background.selected', 3, '1.4.11'],
          ['Highlight ring on the highlighted row', 'select-option.highlight', 'select-option.background.highlighted', 3, '2.4.7 / 1.4.11'],
          ['List border on the page', 'select-list.border', 'color.canvas.default', 3, '1.4.11'],
          ['Focus ring on a surface', 'button.focus.ring', 'color.surface.default', 3, '2.4.7 / 1.4.11'],
        ]} />
      </Section>
      <Section title="Tokens"><TokenTable paths={['select.background.default', 'select.border.default', 'select.border.hover', 'select.border.active', 'select.border.error', 'select.text.value', 'select.text.placeholder', 'select.text.helper', 'select.icon.default', 'select-list.background', 'select-list.border', 'select-list.max-height', 'select-option.background.hover', 'select-option.background.highlighted', 'select-option.background.selected', 'select-option.highlight', 'select-option.check', 'select-option.min-height', 'select.size.medium.height', 'select.size.small.height']} /></Section>
      <Section title="Usage">
        <Code>{`import { Select } from '@vcube/ui';

// Native popup (default, recommended): a styled <select>. The browser draws the list.
<Select label="Destination facility" required options={facilities} value={v} onValueChange={setV}
        helperText="Where the transfer is delivered." error={err} />

// Custom popup: the select-only combobox, only when you need rows a native list cannot render.
<Select popup="custom" label="Order status" size="small" options={statuses} value={s} onValueChange={setS} />

// options: { value, label, disabled? }. label is required (hideLabel keeps it for assistive technology).
// Announce filter results in your own role="status" region; do not move focus or submit on selection.`}</Code>
      </Section>
      <Section title="Keyboard and accessibility">
        <Notes items={[
          'Native (default): <label for> + <select required aria-invalid aria-describedby>. The placeholder is a hidden, disabled first option. You get mobile pickers, type-ahead, autofill, form participation and correct screen-reader semantics for free. Use it on touch devices.',
          'Custom: a select-only combobox. role="combobox" with aria-haspopup="listbox", aria-expanded, aria-controls, aria-activedescendant while open, and the label as its name; the list is role="listbox" with role="option" rows and aria-selected on the committed row only. Focus stays on the combobox; the highlighted row is exposed through aria-activedescendant.',
          'The list is portaled, as wide as the trigger, 320px high at most (then it scrolls), opens below and flips above when there is not enough room. Opening never moves surrounding layout.',
          'The trigger truncates a long value on one line; rows wrap in full. Put the distinguishing part of a long name first. The accessible value is always the full text.',
          'Selected (tint and checkmark: the committed value) and highlighted (2px inset ring and fill: keyboard active row) are separate cues, on different rows or the same row.',
          'Still to check by a person: screen readers (name, value, expanded state, active descendant), 400% zoom, forced-colors mode, a real viewport for the flip.',
        ]} />
      </Section>
      <Section title="Open design questions" intro="From the Figma file; the implementation made the call noted here.">
        <Notes items={[
          'Tab with the custom list open commits the highlighted option, like a native select (the APG pattern). Confirm the product rule and keep it consistent.',
          'Up and Down stop at the ends (Figma does not specify wrapping).',
          'Single selection only in this version. Touch devices should use the native popup.',
        ]} />
      </Section>
    </>
  );
}
