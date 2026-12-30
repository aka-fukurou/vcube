import { useId, useState } from 'react';
import { ProgressBar } from '@vcube/ui';
import { Card, Code, ContrastTable, FigmaLink, Notes, OptionSelect, PageHeader, Section, SpecTable, TokenTable, Toggle } from '../components';

const CONTRAST: [string, string, string, number, string][] = [
  ['Fill against the track', 'progress-bar.fill.background', 'progress-bar.track.background', 3, 'WCAG 1.4.11'],
  ['Fill against a surface', 'progress-bar.fill.background', 'color.surface.default', 3, 'WCAG 1.4.11'],
];

const VALUES = ['0', '10', '25', '50', '64', '75', '90', '100'] as const;

/** A bar with the text that must accompany it; the file name is the bar's accessible name. */
function Labelled({ name, status, value }: { name: string; status: string; value?: number }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <span id={id} className="type-label-control [overflow-wrap:anywhere]">{name}</span>
      <span className="type-meta-default text-secondary">{status}</span>
      <ProgressBar aria-labelledby={id} value={value} />
    </div>
  );
}

function Playground() {
  const [value, setValue] = useState<(typeof VALUES)[number]>('64');
  const [unknown, setUnknown] = useState(false);
  return (
    <div className="grid gap-4 @min-[48rem]:grid-cols-[minmax(0,1fr)_18rem] [&>*]:min-w-0">
      <Card className="flex min-h-40 flex-col justify-center" data-testid="progress-bar-demo">
        <Labelled name="Delivery_Note_DN-2291.pdf" status={unknown ? 'Checking file…' : `Uploading · ${value}%`} value={unknown ? undefined : Number(value)} />
      </Card>
      <Card className="flex flex-col gap-3">
        <OptionSelect label="Value" value={value} options={VALUES.map((v) => ({ value: v, label: `${v}%` }))} onChange={setValue} />
        <Toggle label="Unknown duration" checked={unknown} onChange={setUnknown} />
      </Card>
    </div>
  );
}

export function ProgressBarPage() {
  return (
    <>
      <PageHeader title="Progress bar" intro={<>A thin bar for how far a task has got. Mirrors the component set <FigmaLink node="1495:3688">Components / Indicators → Progress bar</FigmaLink>.</>} />

      <Section title="Playground" intro="Change the value, or switch to an unknown duration.">
        <Playground />
      </Section>

      <Section title="When to use it" intro="For one task with a wait the person can watch.">
        <Notes items={[
          <>Show one bar per file or task, not one combined bar, and put a text summary above a group.</>,
          <>Always write the percentage, size or status beside it. The bar is never the only cue.</>,
          <>Use an unknown duration only when there is no number to show. Switch to a value as soon as there is one.</>,
        ]} />
      </Section>

      <Section title="Variants" intro="Any value from 0 to 100, or unknown.">
        <Card className="flex flex-col gap-5" data-testid="progress-bar-specimens">
          <Labelled name="Transfer_Order_TO-10482.pdf" status="Waiting · 0%" value={0} />
          <Labelled name="Packing_List_TO-10482.pdf" status="Uploading · 25%" value={25} />
          <Labelled name="Warehouse_Inspection_01.jpg" status="Uploading · 64% of 4.8 MB" value={64} />
          <Labelled name="Certificate_of_Analysis.pdf" status="Uploaded · 100%" value={100} />
          <Labelled name="Inventory_December_2026.csv" status="Checking file…" />
        </Card>
      </Section>

      <Section title="Properties and specifications" intro="From the Figma component set. Token values are provisional.">
        <SpecTable
          head={['Property', 'Value']}
          rows={[
            ['value', '0 to 100, clamped. Leave it out for an unknown duration.'],
            ['Name', 'aria-label or aria-labelledby, required.'],
            ['Height', '4 px at every density.'],
            ['Shape', 'Pill track and fill.'],
            ['Width', 'Fills its container.'],
            ['Unknown duration', 'A 30% segment crosses the track every 1.5 s. With reduced motion it rests in the middle.'],
          ]}
        />
      </Section>

      <Section title="Contrast" intro="Measured for the active theme. The track against the page is very faint on purpose and is not measured, which is why the text beside the bar is required.">
        <ContrastTable pairs={CONTRAST} testId="progress-bar-contrast" />
      </Section>

      <Section title="Tokens" intro="Component tokens that alias semantic tokens. The fill follows the brand.">
        <TokenTable paths={['progress-bar.height', 'progress-bar.track.background', 'progress-bar.fill.background']} />
      </Section>

      <Section title="Usage">
        <Code>{`import { ProgressBar } from '@vcube/ui';

<ProgressBar aria-label="Uploading Delivery_Note.pdf" value={64} />
<ProgressBar aria-labelledby="file-name-id" />  // unknown duration`}</Code>
      </Section>

      <Section title="Keyboard and accessibility">
        <Notes items={[
          <>It uses the progressbar role and is not focusable. With an unknown duration it gives no current value.</>,
          <>It does not announce changes. The screen that owns the task announces start, finish and failure, not every percentage.</>,
          <>In forced-colors mode the track is outlined and the fill uses the system text color. This was checked with browser emulation only.</>,
          <>Not yet verified with a person: screen-reader output (VoiceOver, NVDA), forced colors and 200% text size.</>,
        ]} />
      </Section>
    </>
  );
}
