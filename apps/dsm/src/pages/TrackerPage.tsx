import { useState } from 'react';
import { Tracker, type Milestone, type TrackerLayout } from '@vcube/ui';
import { Card, Code, ContrastTable, FigmaLink, Notes, OptionSelect, PageHeader, Section, SpecTable, TokenTable } from '../components';
import { PROGRESS_CONTRAST } from './StepperPage';

const link = 'rounded-small text-link underline underline-offset-2 focus-visible:focus-ring';
const LAYOUTS: { value: TrackerLayout; label: string }[] = [
  { value: 'auto', label: 'Auto' }, { value: 'horizontal', label: 'Horizontal' }, { value: 'vertical', label: 'Vertical' }, { value: 'summary', label: 'Summary' },
];
const TRANSFER: Milestone[] = [
  { id: 'req', label: 'Requested', state: 'completed', timestamp: '8 Dec, 9:12' },
  { id: 'app', label: 'Approved', state: 'completed', timestamp: '8 Dec, 14:30' },
  { id: 'pick', label: 'Picking', state: 'completed', timestamp: '9 Dec, 8:05' },
  { id: 'transit', label: 'In transit', state: 'current', timestamp: '10 Dec, 6:40', description: 'Carrier missed the Dallas connection. New arrival 14 Dec.', chip: { label: 'Delayed 2 days' }, details: [{ label: 'Carrier', value: 'Lone Star Freight' }, { label: 'Updated by', value: 'Carrier feed' }, { label: 'Original date', value: '12 Dec' }] },
  { id: 'receipt', label: 'Awaiting receipt', state: 'upcoming', timestamp: 'Due 14 Dec' },
  { id: 'done', label: 'Delivered', state: 'upcoming' },
];
const FAILED: Milestone[] = [
  { id: 'req', label: 'Requested', state: 'completed', timestamp: '3 Dec, 10:05' },
  { id: 'ship', label: 'Shipped', state: 'completed', timestamp: '5 Dec, 16:45' },
  { id: 'qa', label: 'Quality inspection', state: 'error', reason: 'Failed: purity below specification', timestamp: '9 Dec, 13:10' },
  { id: 'dec', label: 'Decision', state: 'upcoming' },
];
const CANCELLED: Milestone[] = [
  { id: 'req', label: 'Sample requested', state: 'completed', timestamp: '8 Dec, 9:12' },
  { id: 'neg', label: 'Negotiating', state: 'completed', timestamp: '8 Dec, 14:30' },
  { id: 'x', label: 'Cancelled', state: 'cancelled', reason: 'Cancelled by requester', timestamp: '9 Dec, 11:20' },
];

function Playground() {
  const [layout, setLayout] = useState<TrackerLayout>('auto');
  return (
    <div className="flex flex-col gap-4">
      <Card><Tracker data-testid="tracker-demo" label="Transfer order TO-154" layout={layout} milestones={TRANSFER} /></Card>
      <OptionSelect<TrackerLayout> label="Layout" value={layout} options={LAYOUTS} onChange={setLayout} />
    </div>
  );
}

export function TrackerPage() {
  return (
    <>
      <PageHeader title="Tracker" intro={<>The stages of an order or request, moved on by business events. Read-only. Mirrors the component set <FigmaLink node="1445:8897">Components / Indicators → Tracker</FigmaLink> and the shared <FigmaLink node="1454:2303">Stepper and Tracker documentation</FigmaLink>. All data here is made up.</>} />

      <Section title="Playground" intro="Vertical shows details behind a chevron. A delayed stage starts open.">
        <Playground />
      </Section>

      <Section title="When to use it" intro="To follow a record the person does not move along themselves.">
        <Notes items={[
          <>For a task the person completes, use a <a className={link} href="#/indicators/stepper">Stepper</a>. For one business status, use a <a className={link} href="#/indicators/status-chip">Status chip</a>.</>,
          <>It is not an activity history. Split shipments get one Tracker each.</>,
          <>A delay or hold is not a stage: keep the stage current and add a chip.</>,
          <>After a cancelled stage, leave the later stages out.</>,
        ]} />
      </Section>

      <Section title="Exceptions" intro="Failures and cancellations always carry a written reason.">
        <div className="grid gap-4 @min-[48rem]:grid-cols-2" data-testid="tracker-states">
          <Card><Tracker label="Sample request SR-0118" layout="vertical" milestones={FAILED} /></Card>
          <Card><Tracker label="Cancelled purchase order" layout="vertical" milestones={CANCELLED} /></Card>
        </div>
        <Card><div data-testid="tracker-summary"><Tracker label="Sample request, summary" layout="summary" milestones={FAILED} /></div></Card>
      </Section>

      <Section title="Layouts and responsive behavior" intro="Auto follows the width the component is given, not the screen width.">
        <SpecTable head={['Width available', 'Layout']} rows={[
          ['Below 480 px', 'Vertical.'],
          ['Room for 90 px per stage, up to six stages', 'Horizontal.'],
          ['Otherwise', 'Vertical.'],
          ['Chosen by you', 'Summary, for small cards.'],
        ]} />
      </Section>

      <Section title="Properties and specifications" intro="Token values are provisional.">
        <SpecTable head={['Property', 'Value']} rows={[
          ['milestones', 'id, label, state (completed, current, upcoming, error, skipped, cancelled), description, reason, timestamp, chip, details.'],
          ['label', 'Required. Names the list for assistive technology.'],
          ['layout', 'auto (default), horizontal, vertical, summary.'],
          ['text', 'Optional. State words, counts and button labels, for translation.'],
          ['details', 'Vertical and the expanded Summary only.'],
          ['Freshness', 'The component has no “Last updated” line. Put one beside it when data may be stale.'],
        ]} />
      </Section>

      <Section title="Contrast" intro="Measured for the active theme.">
        <ContrastTable pairs={PROGRESS_CONTRAST} testId="tracker-contrast" />
      </Section>

      <Section title="Tokens" intro="The progress/* component tokens, shared with Stepper.">
        <TokenTable paths={['progress.indicator.size', 'progress.indicator.dot-size', 'progress.indicator.cancelled.background', 'progress.indicator.cancelled.border', 'progress.indicator.cancelled.icon', 'progress.connector.filled', 'progress.connector.empty']} />
      </Section>

      <Section title="Usage">
        <Code>{`import { Tracker } from '@vcube/ui';

<Tracker
  label="Transfer order TO-154"
  milestones={[
    { id: 'picking', label: 'Picking', state: 'completed', timestamp: '9 Dec, 8:05' },
    { id: 'transit', label: 'In transit', state: 'current', chip: { label: 'Delayed 2 days' } },
    { id: 'done', label: 'Delivered', state: 'upcoming', timestamp: 'Due 14 Dec' },
  ]}
/>`}</Code>
      </Section>

      <Section title="Keyboard and accessibility">
        <Notes items={[
          <>An ordered list. The current stage has <code>aria-current="step"</code>, and each stage is preceded by a hidden state word.</>,
          <>A row with details is a button with <code>aria-expanded</code>, pressed with Enter or Space. Nothing else is interactive.</>,
          <>Not yet verified with a person: screen-reader output, real forced colors, color-vision differences and 200% text size.</>,
        ]} />
      </Section>

      <Section title="Open design questions">
        <Notes items={[
          <>The stage names for a transfer order need confirming.</>,
          <>Whether a failed order can resume, and a cancelled one cannot, is assumed.</>,
        ]} />
      </Section>
    </>
  );
}
