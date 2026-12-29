import { useState } from 'react';
import { Button, Stepper, type Step, type StepperLayout } from '@vcube/ui';
import { Card, Code, ContrastTable, FigmaLink, Notes, OptionSelect, PageHeader, Section, SpecTable, TokenTable } from '../components';

const link = 'rounded-small text-link underline underline-offset-2 focus-visible:focus-ring';
const LAYOUTS: { value: StepperLayout; label: string }[] = [
  { value: 'auto', label: 'Auto' }, { value: 'horizontal', label: 'Horizontal' }, { value: 'vertical', label: 'Vertical' }, { value: 'summary', label: 'Summary' },
];
const NAMES = ['Select inventory', 'Transfer details', 'Review', 'Submit'];
const at = (current: number): Step[] => NAMES.map((label, i) => ({ id: String(i), label, state: i < current ? 'completed' : i === current ? 'current' : 'upcoming' }));
const STATES: Step[] = [
  { id: 'a', label: 'Select inventory', state: 'completed' },
  { id: 'b', label: 'Transfer details', state: 'error', error: 'Error: quantity is missing' },
  { id: 'c', label: 'Attach documents', state: 'skipped' },
  { id: 'd', label: 'Review', state: 'current' },
  { id: 'e', label: 'Submit', state: 'upcoming' },
];

export const PROGRESS_CONTRAST: [string, string, string, number, string][] = [
  ['Label on a surface', 'color.text.primary', 'color.surface.default', 4.5, 'WCAG 1.4.3'],
  ['Secondary text on a surface', 'color.text.secondary', 'color.surface.default', 4.5, 'WCAG 1.4.3'],
  ['Secondary text on hover', 'color.text.secondary', 'color.surface.subtle', 4.5, 'WCAG 1.4.3'],
  ['Error text on a surface', 'color.status.danger.emphasis', 'color.surface.default', 4.5, 'WCAG 1.4.3'],
  ['Current number on its disc', 'progress.indicator.current.text', 'progress.indicator.current.background', 4.5, 'WCAG 1.4.3'],
  ['Upcoming number on its disc', 'progress.indicator.upcoming.text', 'progress.indicator.upcoming.background', 4.5, 'WCAG 1.4.3'],
  ['Check on the completed disc', 'progress.indicator.completed.icon', 'progress.indicator.completed.background', 3, 'WCAG 1.4.11'],
  ['Exclamation on the error disc', 'progress.indicator.error.icon', 'progress.indicator.error.background', 3, 'WCAG 1.4.11'],
  ['Upcoming ring on a surface', 'progress.indicator.upcoming.border', 'color.surface.default', 3, 'WCAG 1.4.11'],
  ['Filled connector on a surface', 'progress.connector.filled', 'color.surface.default', 3, 'WCAG 1.4.11'],
  ['Empty connector on a surface', 'progress.connector.empty', 'color.surface.default', 3, 'WCAG 1.4.11'],
  ['Focus ring on a surface', 'color.focus.ring', 'color.surface.default', 3, 'WCAG 2.4.7'],
];

function Playground() {
  const [layout, setLayout] = useState<StepperLayout>('auto');
  const [current, setCurrent] = useState(1);
  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-col gap-4">
        <Stepper data-testid="stepper-demo" label="Create transfer order" layout={layout} steps={at(current)} onStepSelect={(id) => setCurrent(Number(id))} />
        <div className="flex flex-wrap gap-2">
          <Button size="small" variant="secondary" disabled={current === 0} onClick={() => setCurrent(current - 1)}>Back</Button>
          <Button size="small" disabled={current === NAMES.length} onClick={() => setCurrent(current + 1)}>Next</Button>
        </div>
      </Card>
      <OptionSelect<StepperLayout> label="Layout" value={layout} options={LAYOUTS} onChange={setLayout} />
    </div>
  );
}

export function StepperPage() {
  return (
    <>
      <PageHeader title="Stepper" intro={<>The numbered steps of a task the person is completing. Mirrors the component set <FigmaLink node="1445:8421">Components / Indicators → Stepper</FigmaLink> and the shared <FigmaLink node="1454:2303">Stepper and Tracker documentation</FigmaLink>.</>} />

      <Section title="Playground" intro="Press Next and Back. Completed steps can be selected to go back.">
        <Playground />
      </Section>

      <Section title="When to use it" intro="For a task with three to six ordered steps.">
        <Notes items={[
          <>Use a Stepper for something the person does. For the progress of an order or request, use a <a className={link} href="#/indicators/tracker">Tracker</a>.</>,
          <>Fewer than three steps: use headings. More than six: group them or use Vertical.</>,
          <>Steps that can be done in any order are a checklist. Switching pages or sections is navigation: use <a className={link} href="#/navigation/tabs">Tabs</a>.</>,
        ]} />
      </Section>

      <Section title="States" intro="The shape carries the state: check, number, exclamation or dash. Errors and skips are also written.">
        <div className="grid gap-4 @min-[48rem]:grid-cols-2" data-testid="stepper-states">
          <Card><Stepper label="States, vertical" layout="vertical" steps={STATES} /></Card>
          <Card><Stepper label="States, summary" layout="summary" steps={STATES} /></Card>
        </div>
        <Card><div data-testid="stepper-horizontal"><Stepper label="States, horizontal" layout="horizontal" steps={at(1)} /></div></Card>
      </Section>

      <Section title="Layouts and responsive behavior" intro="Auto follows the width the component is given, not the screen width.">
        <SpecTable head={['Width available', 'Layout']} rows={[
          ['Below 480 px', 'Summary, with “Show all steps” for the full list.'],
          ['Room for 90 px per step, up to six steps', 'Horizontal.'],
          ['Otherwise', 'Vertical.'],
        ]} />
        <Notes items={[<>Long or translated labels wrap and are never cut. If they break mid-word in Horizontal, set <code>layout="vertical"</code>.</>]} />
      </Section>

      <Section title="Properties and specifications" intro="Token values are provisional.">
        <SpecTable head={['Property', 'Value']} rows={[
          ['steps', 'id, label, state (completed, current, upcoming, error, skipped), description, error.'],
          ['label', 'Required. Names the list for assistive technology.'],
          ['layout', 'auto (default), horizontal, vertical, summary.'],
          ['onStepSelect', 'Optional. Makes completed and error steps buttons.'],
          ['text', 'Optional. State words, counts and button labels, for translation.'],
          ['Indicator', '24 px circle, 16 px icon.'],
          ['Connector', '2 px. Filled once the earlier step is completed or skipped.'],
          ['Density', 'Changes only the space between Vertical steps (16, 24, 32 px).'],
          ['Targets', 'At least 24 px with a pointer and 44 px on touch.'],
        ]} />
      </Section>

      <Section title="Contrast" intro="Measured for the active theme.">
        <ContrastTable pairs={PROGRESS_CONTRAST} testId="stepper-contrast" />
      </Section>

      <Section title="Tokens" intro="The progress/* component tokens, shared with Tracker.">
        <TokenTable paths={['progress.indicator.size', 'progress.indicator.completed.background', 'progress.indicator.completed.border', 'progress.indicator.current.background', 'progress.indicator.current.text', 'progress.indicator.upcoming.border', 'progress.indicator.error.background', 'progress.indicator.skipped.icon', 'progress.connector.filled', 'progress.connector.empty', 'progress.connector.thickness', 'progress.segment.height']} />
      </Section>

      <Section title="Usage">
        <Code>{`import { Stepper } from '@vcube/ui';

<Stepper
  label="Create transfer order"
  steps={[
    { id: 'items', label: 'Select inventory', state: 'completed' },
    { id: 'details', label: 'Transfer details', state: 'error', error: 'Error: quantity is missing' },
    { id: 'review', label: 'Review', state: 'upcoming' },
  ]}
  onStepSelect={goToStep}
/>`}</Code>
      </Section>

      <Section title="Keyboard and accessibility">
        <Notes items={[
          <>An ordered list. The current step has <code>aria-current="step"</code>, and each step is preceded by a hidden state word.</>,
          <>Only completed and error steps are buttons, reached with Tab and pressed with Enter or Space. There is no arrow-key model.</>,
          <>Summary announces the step count and name when they change.</>,
          <>Not yet verified with a person: screen-reader output, real forced colors, color-vision differences and 200% text size.</>,
        ]} />
      </Section>

      <Section title="Open design questions">
        <Notes items={[<>The space between Vertical steps borrows <code>density/layout/section-gap</code>. A token of its own would let the two change separately.</>, <>Indicator sizes do not change with density.</>]} />
      </Section>
    </>
  );
}
