import { useState } from 'react';
import { DataTable, StatusChip, TextField, type DataTableColumn, type StatusChipAppearance, type StatusChipTone } from '@vcube/ui';
import { Card, Code, ContrastTable, FigmaLink, Notes, OptionSelect, PageHeader, Section, SpecTable, TokenTable, Toggle } from '../components';

const link = 'rounded-small text-link underline underline-offset-2 focus-visible:focus-ring';

const TONES: { tone: StatusChipTone; name: string; glyph: string; example: string; words: string; when: string }[] = [
  { tone: 'neutral', name: 'Neutral', glyph: 'schedule', example: 'Draft', words: 'Draft, Created, Closed, Cancelled, Inactive, Archived', when: 'Not started, or finished with no outcome to judge.' },
  { tone: 'info', name: 'Info', glyph: 'info', example: 'In transit', words: 'Submitted, Pending approval, Confirmed, In progress, In transit', when: 'Moving normally through the process.' },
  { tone: 'success', name: 'Success', glyph: 'check_circle', example: 'Delivered', words: 'Approved, Completed, Delivered, Received, Paid', when: 'A positive end state.' },
  { tone: 'warning', name: 'Warning', glyph: 'warning', example: 'On hold', words: 'On hold, Needs review, At risk', when: 'Stalled but recoverable.' },
  { tone: 'danger', name: 'Danger', glyph: 'error', example: 'Rejected', words: 'Rejected, Failed, Blocked', when: 'A negative end state.' },
];

const CONTRAST: [string, string, string, number, string][] = TONES.flatMap(({ tone, name }) => [
  [`${name} glyph on its fill`, `color.status.${tone}.icon`, `color.status.${tone}.background`, 3, 'WCAG 1.4.11'] as [string, string, string, number, string],
  [`${name} glyph on a surface`, `color.status.${tone}.icon`, 'color.surface.default', 3, 'WCAG 1.4.11'] as [string, string, string, number, string],
  [`${name} label on its fill`, 'color.text.primary', `color.status.${tone}.background`, 4.5, 'WCAG 1.4.3'] as [string, string, string, number, string],
]);

type Order = { id: string; destination: string; status: string; tone: StatusChipTone };
const ORDERS: Order[] = [
  { id: 'TO-104727', destination: 'WH-412', status: 'In transit', tone: 'info' },
  { id: 'TO-104728', destination: 'WH-118', status: 'On hold', tone: 'warning' },
  { id: 'TO-104729', destination: 'WH-230', status: 'Delivered', tone: 'success' },
];
const COLUMNS: DataTableColumn<Order>[] = [
  { key: 'id', header: 'Order' },
  { key: 'destination', header: 'Destination' },
  { key: 'status', header: 'Status', cell: (o) => <StatusChip appearance="minimal" tone={o.tone} label={o.status} /> },
];

function Playground() {
  const [appearance, setAppearance] = useState<StatusChipAppearance>('filled');
  const [tone, setTone] = useState<StatusChipTone>('success');
  const [label, setLabel] = useState('Delivered');
  const [showIcon, setShowIcon] = useState(true);
  return (
    <div className="grid gap-4 @min-[48rem]:grid-cols-[minmax(0,1fr)_18rem] [&>*]:min-w-0">
      <Card className="flex min-h-40 items-center justify-center overflow-x-auto">
        <StatusChip data-testid="status-chip-demo" appearance={appearance} tone={tone} label={label || 'Status'} showIcon={showIcon} />
      </Card>
      <Card className="flex flex-col gap-3">
        <OptionSelect<StatusChipAppearance> label="Appearance" value={appearance} options={[{ value: 'filled', label: 'Filled' }, { value: 'minimal', label: 'Minimal' }]} onChange={setAppearance} />
        <OptionSelect<StatusChipTone> label="Tone" value={tone} options={TONES.map((t) => ({ value: t.tone, label: t.name }))} onChange={setTone} />
        <TextField size="small" label="Label" value={label} onChange={(e) => setLabel(e.target.value)} />
        <Toggle label="Show icon" checked={showIcon} onChange={setShowIcon} />
      </Card>
    </div>
  );
}

export function StatusChipPage() {
  return (
    <>
      <PageHeader title="Status chip" intro={<>A static label for the state of a record: one fixed icon plus one word, in one of five tones. Mirrors the component set <FigmaLink node="1099:520">Components / Indicators → Status chip</FigmaLink> and its documentation <FigmaLink node="1302:65487">Status chip</FigmaLink>.</>} />

      <Section title="Playground" intro="Change the appearance, tone and word. The icon follows the tone and can only be hidden, not swapped.">
        <Playground />
      </Section>

      <Section title="When to use it" intro="For the current stage of an order, request or other record.">
        <Notes items={[
          <><strong className="type-heading-group">Filled</strong> when the chip stands alone: record headers, cards and panels. <strong className="type-heading-group">Minimal</strong> in table cells and lists, where a filled shape would repeat down the column.</>,
          <>It is not a button, filter or tag. Never make it clickable; put a <a className={link} href="#/buttons/button">Button</a> or filter beside it.</>,
          <>Urgency (Critical, High) is a severity, not a status. “Overdue” is a stage plus a severity, so show the stage here and the severity separately.</>,
          <>Inventory terms such as Available or Match are not statuses. Do not use a chip for them.</>,
        ]} />
      </Section>

      <Section title="Variants and states" intro="Two appearances and five tones. The chip has no hover, focus or disabled state.">
        <div className="grid gap-4 @min-[48rem]:grid-cols-2" data-testid="status-chip-specimens">
          {(['filled', 'minimal'] as StatusChipAppearance[]).map((a) => (
            <Card key={a} className="flex flex-col gap-3">
              <h3 className="type-heading-group">{a === 'filled' ? 'Filled' : 'Minimal'}</h3>
              <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-3 p-0">
                {TONES.map((t) => <li key={t.tone} className="flex"><StatusChip appearance={a} tone={t.tone} label={t.example} /></li>)}
              </ul>
            </Card>
          ))}
        </div>
        <SpecTable
          testId="status-chip-tones"
          head={['Tone', 'Icon', 'Status words', 'Use when']}
          rows={TONES.map((t) => [t.name, t.glyph, t.words, t.when])}
        />
        <p className="type-body-compact max-w-[80ch] text-secondary">Pick the tone in this order: a positive end state is Success, a negative one is Danger, not started or no outcome is Neutral, stalled but recoverable is Warning, and moving normally is Info.</p>
      </Section>

      <Section title="In a table" intro="Minimal uses the same text style as the other cells, so the column stays quiet.">
        <DataTable data-testid="status-chip-table" caption="Transfer orders with a status" columns={COLUMNS} rows={ORDERS} getRowKey={(o) => o.id} />
      </Section>

      <Section title="Properties and specifications" intro="From the Figma component set. Token values are provisional.">
        <SpecTable
          head={['Property', 'Value']}
          rows={[
            ['Label', 'Text, required. One line, never truncated; the chip grows to fit.'],
            ['Tone', 'Neutral (default) · Info · Success · Warning · Danger.'],
            ['Appearance', 'Filled (default) · Minimal.'],
            ['Show icon', 'Boolean, on by default. 16 px, one fixed icon per tone.'],
            ['Filled', '24 px high, radius/large, 8 px sides and 4 px top and bottom, Label/Status 12/16.'],
            ['Minimal', '20 px high, no container, Body/Compact 14/20.'],
            ['Gap', '4 px between the icon and the word.'],
            ['Density', 'The size does not change with density.'],
          ]}
        />
        <Notes items={[
          <>Write the business word in sentence case, one to three words, with no punctuation: “Pending approval”.</>,
          <>Never write the tone name or a color as the label, and leave out dates, counts and durations.</>,
        ]} />
      </Section>

      <Section title="Contrast" intro="Measured for the active theme. Icons need 3:1 (WCAG 1.4.11) and text needs 4.5:1 (1.4.3). The fill is decorative, so its contrast with the page is not measured.">
        <ContrastTable pairs={CONTRAST} testId="status-chip-contrast" />
      </Section>

      <Section title="Tokens" intro="The token bindings in the Figma component set. They already exist in code; Status chip has no component tokens of its own. They never follow the brand.">
        <TokenTable paths={[...TONES.flatMap((t) => [`color.status.${t.tone}.background`, `color.status.${t.tone}.icon`]), 'color.text.primary', 'space.1', 'space.2', 'radius.large']} />
      </Section>

      <Section title="Usage">
        <Code>{`import { StatusChip } from '@vcube/ui';

<StatusChip tone="info" label="In transit" />                       // Filled
<StatusChip appearance="minimal" tone="warning" label="On hold" />  // in a table cell
<StatusChip tone="success" label="Delivered" showIcon={false} />`}</Code>
      </Section>

      <Section title="Keyboard and accessibility">
        <Notes items={[
          <>It is plain text: no role, no focus and nothing to press. A screen reader reads the label; the icon is hidden from it.</>,
          <>Meaning never rests on color alone. The label is always a word, and each tone has its own icon.</>,
          <>If a status changes while the person is on the page, the chip does not announce it. Announce important changes in the screen’s own status message.</>,
          <>In forced-colors mode the fill goes away, and the icon and word use the system text color. This was checked with browser emulation only.</>,
          <>Not yet verified with a person: screen-reader output (VoiceOver, NVDA), forced colors, color-vision differences and 200% text size.</>,
        ]} />
      </Section>

      <Section title="Open design questions">
        <Notes items={[
          <>In Dark, a Filled Neutral chip placed directly on the page background has no visible container, because both are the same color. The word and icon still show.</>,
          <>Severity (Critical, High, Medium, Low) is planned as a separate indicator. In Figma it is an exploration, not a component.</>,
          <>The Data Table has its own Status cell in Figma, which shares the Minimal icons and tokens. It is not in code; this page uses the Minimal chip in a cell instead.</>,
        ]} />
      </Section>
    </>
  );
}
