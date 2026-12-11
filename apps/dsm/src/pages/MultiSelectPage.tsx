import { useState } from 'react';
import { Button, MultiSelect, type MultiSelectOption } from '@vcube/ui';
import { Card, Code, ContrastTable, FigmaLink, Notes, PageHeader, Section, Segmented, TokenTable, Toggle } from '../components';

const FACILITIES: MultiSelectOption[] = [
  { value: 'boston', label: 'Boston' }, { value: 'canton', label: 'Canton' }, { value: 'providence', label: 'Providence' },
];
const MORE: MultiSelectOption[] = [
  ...FACILITIES, { value: 'albany', label: 'Albany' }, { value: 'hartford', label: 'Hartford' }, { value: 'buffalo', label: 'Buffalo' },
  { value: 'annex', label: 'Boston Seaport Annex, Receiving and cross-dock facility with a long name' }, { value: 'closed', label: 'Worcester (closed)', disabled: true },
];
const ORDERS = [
  { id: 'TO-1042', fac: 'boston', item: 'Sodium Citrate' }, { id: 'TO-1043', fac: 'canton', item: 'Dextrose' }, { id: 'TO-1047', fac: 'providence', item: 'Saline' },
  { id: 'TO-1048', fac: 'boston', item: 'Heparin' }, { id: 'TO-1052', fac: 'canton', item: 'Albumin' }, { id: 'TO-1053', fac: 'boston', item: 'Gauze' }, { id: 'TO-1060', fac: 'providence', item: 'Syringes' },
];

export function MultiSelectPage() {
  const [size, setSize] = useState<'small' | 'medium'>('medium');
  const [searchable, setSearchable] = useState(false);
  const [required, setRequired] = useState(false);
  const [error, setError] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [value, setValue] = useState<string[]>([]);

  const [filter, setFilter] = useState<string[]>([]);
  const shown = filter.length === 0 ? ORDERS : ORDERS.filter((o) => filter.includes(o.fac));

  const [draft, setDraft] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | undefined>();
  const [saved, setSaved] = useState('');

  return (
    <>
      <PageHeader title="Multi-select" intro={<>Choose any number of options from a short list, for dashboard filters (applies immediately) and form fields (a draft; the parent form owns Save). Mirrors <FigmaLink node="136:3471">Component / Forms → Multi-select</FigmaLink> and uses the exported React component <code>MultiSelect</code> from <code>@vcube/ui</code>.</>} />
      <Section title="Try it" intro="Enter, Space or Down open the panel. Down, Up, Home and End move focus (never selection); Space toggles and the panel stays open; Escape closes and returns focus; Tab leaves; a click outside closes. The trigger shows a summary, and Clear sits beside it as its own button.">
        <div className="grid gap-4 @min-[56rem]:grid-cols-[minmax(0,1fr)_20rem] [&>*]:min-w-0">
          <Card className="flex min-h-72 flex-col justify-start">
            <MultiSelect
              label="Facilities"
              size={size}
              options={MORE}
              value={value}
              onValueChange={setValue}
              placeholder="Select facilities"
              required={required}
              disabled={disabled}
              clearable
              clearLabel="Clear facilities"
              searchable={searchable}
              searchLabel="Search facilities"
              noResultsMessage={(q) => `No facilities match ‘${q}’`}
              resultsMessage={(n) => `${n} ${n === 1 ? 'facility' : 'facilities'} available`}
              helperText="Choose any number."
              error={error ? 'Select at least one facility.' : undefined}
            />
            <p className="mt-3 type-meta-default text-secondary" aria-live="polite" data-testid="ms-value">Selected: {value.length ? value.join(', ') : 'none'}</p>
          </Card>
          <Card className="flex flex-col gap-3">
            <Segmented label="Size" value={size} options={[{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }]} onChange={setSize} labelAlways />
            <Toggle label="Searchable" checked={searchable} onChange={setSearchable} />
            <Toggle label="Required" checked={required} onChange={setRequired} />
            <Toggle label="Error" checked={error} onChange={setError} />
            <Toggle label="Disabled" checked={disabled} onChange={setDisabled} />
          </Card>
        </div>
      </Section>
      <Section title="Dashboard filter: facilities" intro="Each toggle applies immediately and the table updates; focus does not move. The summary is “All facilities” when none is selected, the name when one is, and “N selected” otherwise. The count is announced in a polite live region.">
        <Card className="flex flex-col gap-3">
          <div className="max-w-[20rem]">
            <MultiSelect label="Facilities" options={FACILITIES} value={filter} onValueChange={setFilter} emptyLabel="All facilities" formatSummary={(s) => (s.length === 1 ? s[0].label : `${s.length} facilities selected`)} clearable clearLabel="Clear facility filter" />
          </div>
          <div className="relative overflow-x-auto rounded-container border border-subtle">
            <table className="w-full min-w-[24rem] border-collapse text-left" data-testid="ms-table">
              <thead className="bg-surface-subtle"><tr>{['Order', 'Facility', 'Item'].map((h) => <th key={h} scope="col" className="px-3 py-2 type-heading-group">{h}</th>)}</tr></thead>
              <tbody>{shown.map((o) => <tr key={o.id} className="border-t border-subtle bg-surface"><td className="px-3 py-2 type-data-value-strong">{o.id}</td><td className="px-3 py-2 type-body-compact">{FACILITIES.find((f) => f.value === o.fac)?.label}</td><td className="px-3 py-2 type-body-compact">{o.item}</td></tr>)}</tbody>
            </table>
          </div>
          <p role="status" className="type-meta-default text-secondary" data-testid="ms-live">Showing {shown.length} of {ORDERS.length} orders</p>
        </Card>
      </Section>
      <Section title="Required form field" intro="Press Save with nothing chosen. The error clears the moment a valid selection exists, while the panel is still open. The field only holds a draft; the form owns Save.">
        <Card className="flex max-w-[24rem] flex-col gap-4">
          <MultiSelect label="Facilities" required options={FACILITIES} value={draft} onValueChange={(v) => { setDraft(v); if (v.length) setFormError(undefined); }} placeholder="Select facilities" error={formError} />
          <Button onClick={() => { if (draft.length === 0) { setFormError('Select at least one facility.'); setSaved(''); } else setSaved(`Saved ${draft.length} ${draft.length === 1 ? 'facility' : 'facilities'}`); }}>Save</Button>
          <p role="status" className="type-meta-default text-secondary">{saved}</p>
        </Card>
      </Section>
      <Section title="Contrast" intro="Measured for the active theme. Text needs 4.5:1 (WCAG 1.4.3); option boxes, the trigger boundary, icons and focus indicators 3:1 (1.4.11, 2.4.7). Disabled is exempt.">
        <ContrastTable testId="ms-contrast" pairs={[
          ['Summary on the trigger', 'select.text.value', 'select.background.default', 4.5, '1.4.3'],
          ['Placeholder on the trigger', 'select.text.placeholder', 'select.background.default', 4.5, '1.4.3'],
          ['Trigger border', 'select.border.default', 'select.background.default', 3, '1.4.11'],
          ['Clear and chevron on the trigger', 'select.icon.default', 'select.background.default', 3, '1.4.11'],
          ['Option text on the panel', 'select-option.text.default', 'select-list.background', 4.5, '1.4.3'],
          ['Option text on the hovered row', 'select-option.text.default', 'select-option.background.hover', 4.5, '1.4.3'],
          ['Option text on the focused row', 'select-option.text.default', 'select-option.background.highlighted', 4.5, '1.4.3'],
          ['Unchecked box on the panel', 'checkbox.box.border.default', 'select-list.background', 3, '1.4.11'],
          ['Unchecked box on the hovered row', 'checkbox.box.border.default', 'select-option.background.hover', 3, '1.4.11'],
          ['Unchecked box on the focused row', 'checkbox.box.border.default', 'select-option.background.highlighted', 3, '1.4.11'],
          ['Checked box on the panel', 'checkbox.selected.background.default', 'select-list.background', 3, '1.4.11'],
          ['Checkmark on the checked box', 'checkbox.mark.default', 'checkbox.selected.background.default', 3, '1.4.11'],
          ['Focus ring on the focused row', 'select-option.highlight', 'select-option.background.highlighted', 3, '2.4.7 / 1.4.11'],
          ['Focus ring on a surface', 'button.focus.ring', 'color.surface.default', 3, '2.4.7 / 1.4.11'],
        ]} />
      </Section>
      <Section title="Tokens" intro="The field and panel reuse the select/* tokens and the rows reuse select-option/* and checkbox/*; multi-select/list/max-height is the only token of its own.">
        <TokenTable paths={['multi-select.list.max-height', 'select.background.default', 'select.border.default', 'select-list.background', 'select-option.background.hover', 'select-option.background.highlighted', 'select-option.highlight', 'checkbox.box.border.default', 'checkbox.selected.background.default', 'checkbox.mark.default']} />
      </Section>
      <Section title="Usage">
        <Code>{`import { MultiSelect } from '@vcube/ui';

<MultiSelect
  label="Facilities" options={facilities} value={selected} onValueChange={setSelected}
  emptyLabel="All facilities"                       // shown when nothing is selected (filters)
  clearable clearLabel="Clear facility filter"      // a separate button beside the trigger
  searchable searchLabel="Search facilities"        // optional search above the list
/>

// Dashboard: apply each change immediately (debounce the data request, not the UI) and announce the result
// in your own role="status" region. Form: it only holds a draft; the form owns Save.
// Required: required + error="Select at least one facility."; clear the error as soon as one option is chosen.`}</Code>
      </Section>
      <Section title="Keyboard and accessibility">
        <Notes items={[
          'Trigger: a <button> with aria-haspopup="listbox", aria-expanded and aria-controls, named by the label plus the summary. It does not say which options are checked; reopening shows exactly that.',
          'Clear is a real button drawn inside the field but a DOM sibling of the trigger (an interactive element is never nested in a button). Activating it empties the selection and moves focus to the trigger.',
          'List: role="listbox" with aria-multiselectable="true"; each row is role="option" with its own aria-selected. The checkbox drawing is decorative, not a nested input. Selection, hover and keyboard focus are independent.',
          'Keyboard: Enter, Space or Down open and focus the search field, else the first checked option, else the first. Down, Up, Home, End move focus and stop at the ends; Space toggles; Escape closes and returns focus; Tab closes and moves on (no trap); typing type-aheads when there is no search field.',
          'Search is a labelled input above the list, not a combobox. Filtering hides options but keeps their selection, and the summary counts hidden selections. “Clear search” clears only the query and keeps focus in the search field.',
          'Result counts and the no-results message are announced from polite live regions. The panel is portaled, as wide as the trigger, scrolls past 340px, and flips above when there is not enough room below.',
          'Still to check by a person: screen readers, forced-colors mode, touch scrolling and tap targets on devices, a real viewport for the flip.',
        ]} />
      </Section>
      <Section title="Open design questions" intro="From the Figma file; the implementation made the call noted here.">
        <Notes items={[
          'Enter in the open list: Figma keeps Space as the only toggle and leaves Enter unassigned. Implemented that way.',
          'Dashboard apply-on-toggle: the table updates on every click. Confirm that is wanted over an explicit Apply, and agree how to debounce requests.',
          'Row height is 48px (a 32px checkbox target plus padding), taller than Select’s 44px rows.',
          'Whether the summary should also expose the selected names to assistive technology, or show them on hover or focus (not touch-safe).',
        ]} />
      </Section>
    </>
  );
}
