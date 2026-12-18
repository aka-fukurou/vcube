import { useMemo, useState } from 'react';
import { Checkbox } from '@vcube/ui';
import { Card, Code, ContrastTable, FigmaLink, Notes, PageHeader, Section, TokenTable, Toggle } from '../components';

const FACILITIES = [
  { id: 'wh-201', label: 'WH-201 (Buffalo)' },
  { id: 'wh-300', label: 'WH-300 (Boston)' },
  { id: 'wh-412', label: 'WH-412 Annex, Receiving and cross-dock facility with a long name that wraps onto a second line' },
];
const ORDERS = [
  { id: 'TO-1043', route: 'WH-201 → WH-300', status: 'Requested', eligible: true },
  { id: 'TO-1047', route: 'WH-114 → WH-300', status: 'Approved', eligible: true },
  { id: 'TO-1052', route: 'WH-201 → WH-118', status: 'Delivered', eligible: false },
];

export function CheckboxPage() {
  const [label, setLabel] = useState('Include expired lots');
  const [helper, setHelper] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [mixed, setMixed] = useState(false);
  const [checked, setChecked] = useState(false);

  const [facilities, setFacilities] = useState<string[]>(['wh-201']);
  const [touched, setTouched] = useState(false);
  const facilityError = touched && facilities.length === 0 ? 'Select at least one facility to see transfer orders.' : undefined;

  const [rows, setRows] = useState<string[]>([]);
  const [opened, setOpened] = useState('');
  const eligible = useMemo(() => ORDERS.filter((o) => o.eligible).map((o) => o.id), []);
  const selectedEligible = rows.filter((r) => eligible.includes(r));
  const headerState = selectedEligible.length === 0 ? 'none' : selectedEligible.length === eligible.length ? 'all' : 'mixed';

  return (
    <>
      <PageHeader title="Checkbox" intro={<>An independent on/off selection for filter options and table rows. Mirrors <FigmaLink node="455:58070">Components / Forms → Checkbox</FigmaLink> and uses the exported React component <code>Checkbox</code> from <code>@vcube/ui</code>.</>} />
      <Section title="Playground" intro="Click the box or the label, or Tab to it and press Space (Enter does not toggle). Hover, press and Tab show the other states.">
        <div className="grid gap-6 @min-[56rem]:grid-cols-[minmax(0,1fr)_20rem] [&>*]:min-w-0">
          <Card className="flex min-h-40 flex-col items-start justify-center gap-4">
            <Checkbox label={label} helperText={helper ? 'Optional helper text' : undefined} disabled={disabled} indeterminate={mixed} checked={checked} onChange={(e) => { setChecked(e.target.checked); setMixed(false); }} data-testid="checkbox-demo" />
            <p className="type-meta-default text-secondary" aria-live="polite">{mixed ? 'Mixed' : checked ? 'Checked' : 'Unchecked'}</p>
          </Card>
          <Card className="flex flex-col gap-3">
            <label className="flex flex-col gap-1"><span className="type-label-control">Label</span><input value={label} onChange={(e) => setLabel(e.target.value)} className="h-9 rounded-control border border-default bg-surface px-3 type-body-compact text-primary focus-visible:focus-ring" /></label>
            <Toggle label="Helper text" checked={helper} onChange={setHelper} />
            <Toggle label="Mixed (indeterminate)" checked={mixed} onChange={setMixed} />
            <Toggle label="Disabled" checked={disabled} onChange={setDisabled} />
          </Card>
        </div>
      </Section>
      <Section title="Selections and states" intro="Unchecked, checked and indeterminate, enabled and disabled. Disabled keeps its selection appearance (muted).">
        <Card className="flex flex-wrap gap-x-8 gap-y-3">
          <Checkbox label="Unchecked" defaultChecked={false} />
          <Checkbox label="Checked" defaultChecked />
          <Checkbox label="Indeterminate" indeterminate />
          <Checkbox label="Disabled" disabled />
          <Checkbox label="Disabled checked" disabled defaultChecked />
          <Checkbox label="Disabled mixed" disabled indeterminate />
        </Card>
      </Section>
      <Section title="Filter panel: a group of options" intro="A fieldset with a legend. The whole row (box and text) is the target, a long label wraps with the box aligned to its first line, and the group has one error with a specific correction.">
        <Card className="max-w-[24rem]">
          <fieldset aria-describedby="facility-error" className="m-0 flex min-w-0 flex-col gap-1 border-0 p-0" data-testid="facility-group">
            <legend className="mb-1 p-0 type-label-control">Facility</legend>
            {FACILITIES.map((f) => (
              <Checkbox
                key={f.id}
                label={f.label}
                className="max-w-none"
                checked={facilities.includes(f.id)}
                onChange={(e) => { setTouched(true); setFacilities((cur) => (e.target.checked ? [...cur, f.id] : cur.filter((x) => x !== f.id))); }}
              />
            ))}
            <div id="facility-error" aria-live="polite" data-testid="facility-error">
              {facilityError ? <p className="mt-1 type-body-compact text-feedback-error">{facilityError}</p> : null}
            </div>
          </fieldset>
        </Card>
      </Section>
      <Section title="Transfer Orders table" intro="The header checkbox is derived: selecting some rows makes it mixed, activating a mixed header selects every eligible row, and activating it again clears them. Row checkboxes are named for their row. Clicking the order number opens details; clicking a checkbox only changes selection. The delivered order is not eligible.">
        <div className="relative overflow-x-auto rounded-container border border-subtle">
          <table className="w-full min-w-[36rem] border-collapse text-left" data-testid="orders-table">
            <thead className="bg-surface-subtle">
              <tr>
                <th scope="col" className="w-12 px-1 py-1">
                  <Checkbox
                    aria-label="Select all eligible orders on this page"
                    checked={headerState === 'all'}
                    indeterminate={headerState === 'mixed'}
                    onChange={() => setRows(headerState === 'all' ? rows.filter((r) => !eligible.includes(r)) : [...new Set([...rows, ...eligible])])}
                    data-testid="header-checkbox"
                  />
                </th>
                {['Order', 'Route', 'Status'].map((h) => <th key={h} scope="col" className="px-3 py-2 type-heading-group">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {ORDERS.map((o) => (
                <tr key={o.id} onClick={() => setOpened(o.id)} className={`cursor-pointer border-t border-subtle ${rows.includes(o.id) ? 'bg-surface-selected' : 'bg-surface'}`}>
                  <td className="px-1 py-1" onClick={(e) => e.stopPropagation()}>
                    <Checkbox aria-label={`Select order ${o.id}`} disabled={!o.eligible} checked={rows.includes(o.id)} onChange={(e) => setRows((cur) => (e.target.checked ? [...cur, o.id] : cur.filter((x) => x !== o.id)))} />
                  </td>
                  <td className="px-3 py-2"><button type="button" onClick={(e) => { e.stopPropagation(); setOpened(o.id); }} className="rounded-small type-data-value-strong text-link underline underline-offset-2 focus-visible:focus-ring">{o.id}</button></td>
                  <td className="px-3 py-2 type-body-compact">{o.route}</td>
                  <td className="px-3 py-2 type-body-compact">{o.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="type-body-compact text-secondary" role="status" data-testid="orders-status">{selectedEligible.length} of {eligible.length} eligible orders selected{opened ? ` · Details open for ${opened}` : ''}</p>
      </Section>
      <Section title="Contrast" intro="Measured for the active theme. Text needs 4.5:1 (WCAG 1.4.3); box boundaries, filled boxes, marks and focus indicators 3:1 (1.4.11, 2.4.7). The focus ring has a 2px offset from the box, so it is measured against the surface. Disabled is exempt.">
        <ContrastTable testId="cb-contrast" pairs={[
          ['Label on a surface', 'checkbox.label.default', 'color.surface.default', 4.5, '1.4.3'],
          ['Helper text on a surface', 'checkbox.helper.default', 'color.surface.default', 4.5, '1.4.3'],
          ['Unchecked boundary on a surface', 'checkbox.box.border.default', 'color.surface.default', 3, '1.4.11'],
          ['Unchecked boundary on the table header', 'checkbox.box.border.default', 'color.surface.subtle', 3, '1.4.11'],
          ['Hover boundary on a surface', 'checkbox.box.border.hover', 'color.surface.default', 3, '1.4.11'],
          ['Checked fill on a surface', 'checkbox.selected.background.default', 'color.surface.default', 3, '1.4.11'],
          ['Checkmark on the checked fill', 'checkbox.mark.default', 'checkbox.selected.background.default', 3, '1.4.11'],
          ['Focus ring on a surface', 'button.focus.ring', 'color.surface.default', 3, '2.4.7 / 1.4.11'],
        ]} />
      </Section>
      <Section title="Tokens"><TokenTable paths={['checkbox.box.background.default', 'checkbox.box.border.default', 'checkbox.box.border.hover', 'checkbox.box.background.pressed', 'checkbox.selected.background.default', 'checkbox.selected.background.hover', 'checkbox.selected.background.pressed', 'checkbox.mark.default', 'checkbox.label.default', 'checkbox.helper.default', 'checkbox.size.box', 'checkbox.size.target']} /></Section>
      <Section title="Usage">
        <Code>{`import { Checkbox } from '@vcube/ui';

<Checkbox label="Include expired lots" checked={on} onChange={(e) => setOn(e.target.checked)} />

// A group is a fieldset + legend; do not put required on every checkbox.
<fieldset aria-describedby="facility-error"><legend>Facility</legend> … </fieldset>

// No visible label (table cells): name the row.
<Checkbox aria-label="Select order TO-1043" … />

// Mixed parent: indeterminate is derived from the group, never set by the user.
<Checkbox aria-label="Select all eligible orders on this page" indeterminate={some && !all} checked={all} … />`}</Code>
      </Section>
      <Section title="Keyboard and accessibility">
        <Notes items={[
          'A native <input type="checkbox"> over a 32 × 32px target with an 18px box; the label and box are one clickable target. Tab focuses, Space toggles, Enter does not.',
          'The ring is an outline on :focus-visible (2px, 2px offset), drawn inside the target so layout never shifts and forced-colors mode keeps it.',
          'Indeterminate is the DOM property, kept in sync from the `indeterminate` prop. A native click clears it, so handle onChange by recomputing it from the group.',
          'Without a visible label, give each checkbox an aria-label that identifies the row ("Select order TO-1043"); "Select row" is not enough. The header is named "Select all eligible orders on this page".',
          'Stop the click on a checkbox from reaching a row handler, and give the order number a real button or link so keyboard users can open details.',
          'Still to check by a person: screen readers (label, checked, mixed, disabled, fieldset legend and group error), forced-colors mode, 400% zoom, touch targets on real devices.',
        ]} />
      </Section>
      <Section title="Open design questions" intro="From the Figma file.">
        <Notes items={[
          'The header checkbox has no visible label. Decide whether the name should also appear visibly (a tooltip or column caption).',
          'Activating a mixed header selects all eligible rows (implemented); clearing first is the common alternative.',
          'The target is 32 × 32px (WCAG 2.2 AA minimum is 24px). A touch-first table may want 44px, which changes a size token and the row height.',
          'Only the group-level error is styled; the boxes keep neutral borders. A tinted error box would need a checkbox error border token.',
        ]} />
      </Section>
    </>
  );
}
