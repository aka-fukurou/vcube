import { useState } from 'react';
import { StatusChip, type StatusChipAppearance, type StatusChipTone } from '@vcube/ui';
import { Card, Code, ContrastTable, FigmaLink, Notes, OptionSelect, PageHeader, Section, TokenTable, Toggle } from '../components';

const TONES: { tone: StatusChipTone; label: string; sample: string }[] = [
  { tone: 'neutral', label: 'Neutral', sample: 'Draft' },
  { tone: 'info', label: 'Info', sample: 'In transit' },
  { tone: 'success', label: 'Success', sample: 'Delivered' },
  { tone: 'warning', label: 'Warning', sample: 'On hold' },
  { tone: 'danger', label: 'Danger', sample: 'Rejected' },
];

/** Which tone for which status word (docs/handoff.md, Status chip). Tone is the visual meaning, not the business status. */
const MAPPING: [StatusChipTone, string, string, string][] = [
  ['neutral', 'schedule', 'Draft, Created, Closed, Cancelled, Inactive, Archived, Contingent', 'Not started, or finished with no outcome to judge'],
  ['info', 'info', 'Submitted, Pending approval, Confirmed, Order preparation, In progress, In transit, Quality inspection, Partially fulfilled', 'Moving normally through the process'],
  ['success', 'check_circle', 'Approved, Completed, Delivered, Received, Paid', 'A positive end state'],
  ['warning', 'warning', 'On hold, Needs review, At risk', 'Stalled but recoverable'],
  ['danger', 'error', 'Rejected, Failed, Blocked', 'A negative end state'],
];

export function StatusChipPage() {
  const [tone, setTone] = useState<StatusChipTone>('success');
  const [appearance, setAppearance] = useState<StatusChipAppearance>('filled');
  const [label, setLabel] = useState('Delivered');
  const [showIcon, setShowIcon] = useState(true);
  return (
    <>
      <PageHeader title="Status chip" intro={<>A static label for the state of a record or a workflow stage: one fixed glyph plus one word, in one of five tones. Mirrors <FigmaLink node="1099:520">Components / Indicators → Status chip</FigmaLink>. It is not a button, a filter or a tag, and it never truncates its label.</>} />
      <Section title="Try it">
        <div className="grid gap-6 @min-[56rem]:grid-cols-[minmax(0,1fr)_20rem] [&>*]:min-w-0">
          <Card className="flex min-h-40 items-center justify-center" data-testid="status-chip-demo">
            <StatusChip tone={tone} appearance={appearance} showIcon={showIcon}>{label}</StatusChip>
          </Card>
          <Card className="flex flex-col gap-3">
            <OptionSelect label="Tone" value={tone} options={TONES.map((t) => ({ value: t.tone, label: t.label }))} onChange={setTone} />
            <OptionSelect label="Appearance" value={appearance} options={[{ value: 'filled', label: 'Filled' }, { value: 'minimal', label: 'Minimal' }]} onChange={setAppearance} />
            <label className="flex flex-col gap-1">
              <span className="type-label-control">Label</span>
              <input type="text" value={label} onChange={(e) => setLabel(e.target.value)} className="h-9 rounded-control border border-default bg-surface px-3 type-body-compact text-primary focus-visible:focus-ring" />
            </label>
            <Toggle label="Show icon" checked={showIcon} onChange={setShowIcon} />
          </Card>
        </div>
      </Section>
      <Section title="Tones and appearances" intro="Filled is a 24 px pill with Label/Status 12/16 for standalone use. Minimal has no container, is 20 px high and uses Body/Compact 14/20, so it matches table cell text.">
        <Card className="flex flex-col gap-4" data-testid="status-chip-matrix">
          {(['filled', 'minimal'] as const).map((a) => (
            <div key={a} className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <span className="w-20 type-label-status text-secondary">{a === 'filled' ? 'Filled' : 'Minimal'}</span>
              {TONES.map((t) => <StatusChip key={t.tone} tone={t.tone} appearance={a}>{t.sample}</StatusChip>)}
            </div>
          ))}
        </Card>
      </Section>
      <Section title="Which tone for which status" intro="Tone is the visual meaning, not the business status: map each status word to one tone. Urgency is not a status; it belongs to a separate severity indicator that is not built yet.">
        <div className="relative overflow-x-auto rounded-container border border-subtle">
          <table className="w-full min-w-[44rem] border-collapse text-left" data-testid="status-chip-tones">
            <thead className="bg-surface-subtle">
              <tr>{['Tone', 'Glyph', 'Status words', 'Use when'].map((h) => <th key={h} scope="col" className="px-3 py-2 type-heading-group">{h}</th>)}</tr>
            </thead>
            <tbody>
              {MAPPING.map(([t, g, words, use]) => (
                <tr key={t} className="border-t border-subtle bg-surface">
                  <td className="px-3 py-2"><StatusChip tone={t} appearance="minimal">{t[0].toUpperCase() + t.slice(1)}</StatusChip></td>
                  <td className="px-3 py-2 type-data-value">{g}</td>
                  <td className="px-3 py-2 type-body-compact">{words}</td>
                  <td className="px-3 py-2 type-body-compact">{use}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Section title="Contrast" intro="Measured for the active theme. The glyph needs 3:1 against its fill (or the surface, for Minimal); the label needs 4.5:1.">
        <ContrastTable testId="status-chip-contrast" pairs={[
          ...TONES.map((t): [string, string, string, number, string] => [`${t.label} glyph on fill`, `color.status.${t.tone}.icon`, `color.status.${t.tone}.background`, 3, '1.4.11']),
          ...TONES.map((t): [string, string, string, number, string] => [`${t.label} label on fill`, 'color.text.primary', `color.status.${t.tone}.background`, 4.5, '1.4.3']),
          ...TONES.map((t): [string, string, string, number, string] => [`${t.label} glyph on a surface (Minimal)`, `color.status.${t.tone}.icon`, 'color.surface.default', 3, '1.4.11']),
        ]} />
      </Section>
      <Section title="Tokens"><TokenTable paths={TONES.flatMap((t) => [`color.status.${t.tone}.background`, `color.status.${t.tone}.icon`]).concat(['color.text.primary'])} /></Section>
      <Section title="Usage">
        <Code>{`import { StatusChip } from '@vcube/ui';

<StatusChip tone="success">Delivered</StatusChip>
<StatusChip tone="warning" appearance="minimal">On hold</StatusChip>   // table cells and lists
<StatusChip tone="info" showIcon={false}>In transit</StatusChip>

// Static: no role, no focus stop. The glyph is aria-hidden; the word is the content.
// Never put a date or a count in the label; use sentence case, one to three words.`}</Code>
      </Section>
      <Section title="Accessibility">
        <Notes items={[
          'Meaning is never color alone: every tone has its own glyph (schedule, info, check_circle, warning, error) and the label is always a word.',
          'The chip is plain text. It has no role and is not focusable; do not make it clickable. Put a Button or a filter beside it.',
          'The container is a quiet tint of 1.07 to 1.26:1 against the surface by design, so it is not a required boundary. In Dark, the Neutral Filled fill equals the page canvas, so on the canvas it shows no container; the glyph and word still identify it.',
          'Light Warning is the weakest glyph at 3.66:1 on its fill; the word and the glyph shape carry the meaning too.',
          'In forced-colors mode the fill is removed, so a 1 px outline keeps the Filled shape visible. Still to check by a person: forced colors, screen readers, color-vision simulation.',
        ]} />
      </Section>
      <Section title="Open items">
        <Notes items={[
          'Code keeps the Label default open: Figma’s default label is “Critical” for compatibility with existing instances; the component takes the label as its children, so there is no default.',
          'A severity indicator (Critical, High, Medium, Low) is a separate exploration in Figma and is not built.',
          'Data Table/Cell content/Status is a separate Figma component that already shares the Minimal glyphs and tokens. It is not built in code.',
        ]} />
      </Section>
    </>
  );
}
