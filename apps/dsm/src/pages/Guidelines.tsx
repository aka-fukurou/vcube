import type { ReactNode } from 'react';
import { Card, Notes, PageHeader, Section, StatusBadge } from '../components';
import { STATUS_HELP, type DocStatus } from '../lib/docs';

const link = 'rounded-small text-link underline underline-offset-2 focus-visible:focus-ring';

function Table({ head, rows, min = '44rem' }: { head: string[]; rows: ReactNode[][]; min?: string }) {
  return (
    <div className="relative overflow-x-auto rounded-container border border-subtle">
      <table className="w-full border-collapse text-left" style={{ minWidth: min }}>
        <thead className="bg-surface-subtle"><tr>{head.map((h) => <th key={h} scope="col" className="px-3 py-2 type-heading-group">{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-subtle bg-surface align-top">
              {r.map((c, j) => (j === 0 ? <th key={j} scope="row" className="px-3 py-2 text-left type-heading-group">{c}</th> : <td key={j} className="px-3 py-2 type-body-compact">{c}</td>))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Guidelines() {
  return (
    <>
      <PageHeader title="Guidelines" intro="How to read this manual, which component to reach for, where Figma and code differ, and what is not covered yet." />
      <Section title="Review status" intro="Every foundation and component page carries one of three labels, shown under its title and in the sidebar. Labels follow the approvals recorded in the repository (docs/handoff.md, as of 8 Dec 2026).">
        <div className="grid gap-6 @min-[48rem]:grid-cols-3">
          {(['approved', 'open-items', 'review'] as DocStatus[]).map((k) => (
            <Card key={k} className="flex flex-col items-start gap-2">
              <StatusBadge status={k} />
              <p className="type-body-compact">{STATUS_HELP[k]}</p>
            </Card>
          ))}
        </div>
        <Notes items={[
          'A label describes the design decision, not the code. Every component here is built, tested and rendered from the real library.',
          'Token values are provisional on every page until the four themes are reviewed in this manual. “Design approved” does not make a color final.',
          'Pages without a label (Overview, Getting started, Guidelines, Accessibility, Component index, Figma sync status) describe the system rather than a design decision.',
          'Open design questions sit at the end of the page they affect.',
        ]} />
      </Section>
      <Section title="Which component for which job" intro="Taken from each component’s own page. Follow the link for states, keyboard use and tokens.">
        <Table head={['Need', 'Use', 'Why']} rows={[
          ['Run an action', <a className={link} href="#/buttons/button">Button</a>, 'Primary, Secondary or Ghost, with a visible label.'],
          ['Run a familiar action in a tight space', <a className={link} href="#/buttons/icon-button">Icon Button</a>, 'A glyph or a number, with a purpose-specific accessible name. Add a Tooltip that repeats the name.'],
          ['A quiet, label-only action', <a className={link} href="#/buttons/text-button">Text Button</a>, 'Action-colored text with an underline on hover and press.'],
          ['Several commands behind one control', <a className={link} href="#/menus/action-menu">Action Menu</a>, 'Each item runs an action. It is not a way to choose a value.'],
          ['Choose one value from a short list', <><a className={link} href="#/forms/select">Select</a> or <a className={link} href="#/forms/radio">Radio Group</a></>, 'Select when the list is a field; Radio Group when every option should stay visible.'],
          ['Choose any number of options', <a className={link} href="#/forms/multi-select">Multi-select</a>, 'For dashboard filters (applies immediately) and form fields (a draft).'],
          ['An independent on/off choice', <a className={link} href="#/forms/checkbox">Checkbox</a>, 'Filter options and table rows, with an indeterminate state.'],
          ['Group related content', <a className={link} href="#/cards/card">Card</a>, 'A static container. Put the link or button inside; do not make the card clickable.'],
          ['Compare operational records', <a className={link} href="#/tables/data-table">Data Table</a>, 'A semantic table that follows density and stacks in narrow containers.'],
          ['Show who or what', <a className={link} href="#/avatar/avatar">Avatar</a>, 'A person or an AI agent; AI is icon-only with a mandatory “AI” label.'],
          ['Mark a count or a change', <a className={link} href="#/indicators/badge">Badge</a>, 'Non-interactive and hidden from assistive technology, so the element it belongs to must say the same thing.'],
          ['Switch between views', <a className={link} href="#/navigation/tabs">Tabs</a>, 'Two to four tabs.'],
          ['Move around the product', <a className={link} href="#/navigation/left-navigation">Left Navigation</a>, 'A rail of destinations and a Pages panel; a drawer on phones.'],
          ['Tell the reader about notifications', <><a className={link} href="#/buttons/notification-button">Notification Button</a> and <a className={link} href="#/patterns/notifications">Notification Center</a></>, 'One global entry point, one panel.'],
        ]} />
      </Section>
      <Section title="Figma and code differences" intro="Differences that change how you use a component today. A difference is a defect in one of the two, and it is fixed in Figma first.">
        <Table min="50rem" head={['Where', 'Figma', 'Code', 'Status']} rows={[
          ['Focus ring gap', 'A fixed white 2 px gap.', 'A 2 px outline with a 2 px offset, so the gap shows the surface.', 'Decided 1 Dec 2026: Figma should bind the gap to color/surface/default. The code is unaffected.'],
          ['Multi-select options', 'Option rows follow density.', 'Option rows are a fixed 48 px.', 'Open.'],
          ['Icon Button, Checkbox, Radio', 'Not bound to density.', 'Not bound to density.', 'Both agree; density rollout to them is open.'],
          ['Text Field Clear button', '—', '24 × 28 px, which meets the 24 px floor but not the 44 px touch preference.', 'Open.'],
          ['Notification Button on touch', '40 × 40.', '40 × 40, like Icon Button, with no 44 px floor.', 'Accepted at approval.'],
          ['Notification Center height', 'List max height 440.', 'Capped further by the viewport.', 'Code is stricter.'],
          ['Action Menu trigger', 'An Avatar Button opens the menu.', 'A new trigger render prop makes that possible; the default button is unchanged.', 'Needs review (AV-059).'],
          ['Left Navigation rail', '96 px, approved.', '96 px, synced.', 'Waiting for final approval of the code phase.'],
          ['Button height', 'Medium is 40 px.', 'Medium is 40 px (was 36 px in the first release).', 'Migration note on the Button page.'],
          ['Select on mobile', '—', 'A long value truncates.', 'Pre-existing; open.'],
        ]} />
      </Section>
      <Section title="Not in code yet" intro="Pages that exist in the Figma file with no component in the library. See the table on the component index.">
        <Notes items={[
          <>AI recommendation item, Breadcrumb, Delta indicator, Page Template, Sheet, Side panel, Snackbar and Status chip. <a className={link} href="#/components/in-figma-not-in-code">See the list</a>.</>,
          <>Not built inside built components: the Data Table selection, status, link and skeleton cells and its toolbar, bulk action bar, pagination and message patterns; Tabs Large size and scrolling; the Logo Container Header compact placement and a dark wordmark; avatar presence (reserved); Data Table inline editing and sticky columns. <a className={link} href="#/components/in-code-but-figma-has-more">See the list</a>.</>,
          'The library is not published. It is private and unlicensed for redistribution.',
        ]} />
      </Section>
      <Section title="Using this manual in public" intro="The repository is public. Keep it that way by following these rules when you add a page.">
        <Notes items={[
          'Use synthetic data only: invented names, SKUs, facilities and numbers. Never paste production records or customer artwork.',
          'Do not add internal product rules, pricing, partner names, credentials, or unreleased plans. Describe a component, not the business logic around it.',
          'Link to the Figma file with a node id only; do not copy comments or review threads.',
          'Add a component only after it exists in Figma, with a page, a review label and browser checks.',
        ]} />
      </Section>
    </>
  );
}
