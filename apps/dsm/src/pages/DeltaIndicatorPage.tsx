import { useState } from 'react';
import { DeltaIndicator, TextField, type DeltaChange, type DeltaIndicatorProps } from '@vcube/ui';
import { Card, Code, ContrastTable, FigmaLink, Notes, OptionSelect, PageHeader, Section, SpecTable, TokenTable, Toggle } from '../components';

const link = 'rounded-small text-link underline underline-offset-2 focus-visible:focus-ring';

type Pair = { change: 'increase' | 'decrease'; meaning: 'favorable' | 'unfavorable' } | { change: 'no-change'; meaning: 'neutral' };
const VARIANTS: { pair: Pair; name: string; value: string; when: string; example: string }[] = [
  { pair: { change: 'increase', meaning: 'favorable' }, name: 'Increase · Favorable', value: '+13.1%', when: 'A rise that is good for the business.', example: 'Revenue +13.1%' },
  { pair: { change: 'increase', meaning: 'unfavorable' }, name: 'Increase · Unfavorable', value: '+6.8%', when: 'A rise that is bad.', example: 'Backorders +6.8%' },
  { pair: { change: 'decrease', meaning: 'favorable' }, name: 'Decrease · Favorable', value: '−$262,780', when: 'A fall that is good.', example: 'Cost −$262,780' },
  { pair: { change: 'decrease', meaning: 'unfavorable' }, name: 'Decrease · Unfavorable', value: '−7.4%', when: 'A fall that is bad.', example: 'On-time rate −1.8 pts' },
  { pair: { change: 'no-change', meaning: 'neutral' }, name: 'No change · Neutral', value: '0.0%', when: 'No movement.', example: 'Fill rate 0.0%' },
];

const SURFACES: [string, string][] = [['a surface', 'color.surface.default'], ['the page background', 'color.canvas.default'], ['a subtle surface', 'color.surface.subtle']];
const CONTRAST: [string, string, string, number, string][] = SURFACES.flatMap(([where, bg]) => [
  [`Favorable arrow on ${where}`, 'color.status.success.icon', bg, 3, 'WCAG 1.4.11'] as [string, string, string, number, string],
  [`Unfavorable arrow on ${where}`, 'color.status.danger.icon', bg, 3, 'WCAG 1.4.11'] as [string, string, string, number, string],
  [`Meaning, comparison and Neutral arrow on ${where}`, 'color.text.secondary', bg, 4.5, 'WCAG 1.4.3'] as [string, string, string, number, string],
  [`Value on ${where}`, 'color.text.primary', bg, 4.5, 'WCAG 1.4.3'] as [string, string, string, number, string],
]);

const KPIS: { label: string; figure: string; delta: DeltaIndicatorProps }[] = [
  { label: 'Value recovered', figure: '$1,284,300', delta: { change: 'increase', meaning: 'favorable', value: '+13.1%' } },
  { label: 'Backorders', figure: '214', delta: { change: 'increase', meaning: 'unfavorable', value: '+6.8%' } },
  { label: 'Carrying cost', figure: '$486,120', delta: { change: 'decrease', meaning: 'favorable', value: '−4.2%' } },
];

function Playground() {
  const [change, setChange] = useState<DeltaChange>('increase');
  const [meaning, setMeaning] = useState<'favorable' | 'unfavorable'>('favorable');
  const [value, setValue] = useState('+13.1%');
  const [comparison, setComparison] = useState('vs prior 30d');
  const [showMeaning, setShowMeaning] = useState(false);
  const [showComparison, setShowComparison] = useState(true);
  const [showIcon, setShowIcon] = useState(true);
  const [narrow, setNarrow] = useState(false);
  const pair: Pair = change === 'no-change' ? { change, meaning: 'neutral' } : { change, meaning };
  return (
    <div className="grid gap-4 @min-[48rem]:grid-cols-[minmax(0,1fr)_18rem] [&>*]:min-w-0">
      <Card className="flex min-h-40 items-center justify-center">
        <div data-testid="delta-demo-box" className={narrow ? 'w-28' : 'max-w-full'}>
          <DeltaIndicator data-testid="delta-demo" {...pair} value={value || '0.0%'} comparison={showComparison ? comparison : undefined} showMeaning={showMeaning} showIcon={showIcon} />
        </div>
      </Card>
      <Card className="flex flex-col gap-3">
        <OptionSelect<DeltaChange> label="Change" value={change} options={[{ value: 'increase', label: 'Increase' }, { value: 'decrease', label: 'Decrease' }, { value: 'no-change', label: 'No change' }]} onChange={setChange} />
        {change === 'no-change'
          ? <p className="type-body-compact text-secondary">Meaning is Neutral. No change has no other meaning.</p>
          : <OptionSelect<'favorable' | 'unfavorable'> label="Meaning" value={meaning} options={[{ value: 'favorable', label: 'Favorable' }, { value: 'unfavorable', label: 'Unfavorable' }]} onChange={setMeaning} />}
        <TextField size="small" label="Value" value={value} onChange={(e) => setValue(e.target.value)} />
        <TextField size="small" label="Comparison" value={comparison} onChange={(e) => setComparison(e.target.value)} />
        <Toggle label="Show meaning" checked={showMeaning} onChange={setShowMeaning} />
        <Toggle label="Show comparison" checked={showComparison} onChange={setShowComparison} />
        <Toggle label="Show icon" checked={showIcon} onChange={setShowIcon} />
        <Toggle label="Narrow container (112px)" checked={narrow} onChange={setNarrow} />
      </Card>
    </div>
  );
}

export function DeltaIndicatorPage() {
  return (
    <>
      <PageHeader title="Delta indicator" intro={<>How a measure moved against a prior period, and whether that is good or bad: a value, an arrow and an optional comparison. Mirrors the component set <FigmaLink node="1099:499">Components / Indicators → Delta indicator</FigmaLink> and its documentation <FigmaLink node="1310:72871">Delta indicator</FigmaLink>.</>} />

      <Section title="Playground" intro="Change and Meaning are set separately. Turn on the narrow container to see the comparison move to the next line.">
        <Playground />
      </Section>

      <Section title="When to use it" intro="Under or beside a KPI figure, to say how it changed.">
        <Notes items={[
          <><strong className="type-heading-group">Change</strong> is the direction of the number. <strong className="type-heading-group">Meaning</strong> is whether that is good or bad for the business. Set Meaning from the business rule for the metric, never from the sign: a cost decrease is Favorable.</>,
          <>Turn on Show meaning when the indicator stands alone or the page has no legend. Without it, Favorable and Unfavorable differ only by color.</>,
          <>A plain supporting figure, such as “38 SKUs”, is not a change. Use meta text for it.</>,
          <>For the state of a record, use a <a className={link} href="#/indicators/status-chip">Status chip</a>.</>,
        ]} />
      </Section>

      <Section title="Variants and states" intro="Five pairs of change and meaning. The indicator has no hover, focus or disabled state.">
        <div className="grid gap-4 @min-[40rem]:grid-cols-2" data-testid="delta-variants">
          {(['comparison', 'meaning'] as const).map((part) => (
            <Card key={part} className="flex flex-col gap-3">
              <h3 className="type-heading-group">{part === 'comparison' ? 'With a comparison (default)' : 'With the meaning word'}</h3>
              <ul className="m-0 flex list-none flex-col gap-3 p-0">
                {VARIANTS.map((v) => (
                  <li key={v.name} className="flex">
                    {part === 'comparison' ? <DeltaIndicator {...v.pair} value={v.value} comparison="vs prior 30d" /> : <DeltaIndicator {...v.pair} value={v.value} showMeaning />}
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
        <SpecTable head={['Variant', 'Use when', 'Example']} rows={VARIANTS.map((v) => [v.name, v.when, v.example])} />
      </Section>

      <Section title="With a KPI figure" intro="Keep the comparison short and the same on every card. If the page header already states the period, leave it out.">
        <ul className="m-0 grid list-none gap-4 p-0 @min-[40rem]:grid-cols-3" data-testid="delta-kpis">
          {KPIS.map((k) => (
            <li key={k.label} className="min-w-0">
              <Card className="flex h-full flex-col gap-1">
                <span className="type-body-compact text-secondary">{k.label}</span>
                <span className="type-data-metric">{k.figure}</span>
                <DeltaIndicator {...k.delta} comparison="vs prior 30d" showMeaning />
              </Card>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Properties and specifications" intro="From the Figma component set. Token values are provisional.">
        <SpecTable
          head={['Property', 'Value']}
          rows={[
            ['Value', 'Text, required. The number with its sign and unit.'],
            ['Change', 'Increase · Decrease · No change. Required in code; Increase is the default in Figma.'],
            ['Meaning', 'Favorable · Unfavorable. Required for Increase and Decrease. No change is always Neutral.'],
            ['Comparison', 'Optional text, such as “vs prior 30d”. In code it has no default: leave it out to hide it.'],
            ['Show meaning', 'Boolean, off by default. Adds “· Favorable”, “· Unfavorable” or “· Neutral”.'],
            ['Show icon', 'Boolean, on by default. 16 px arrow.'],
            ['Text', 'Body/Compact 14/20. 20 px high on one line.'],
            ['Gap', '4 px between the parts, none between wrapped lines.'],
            ['Density', 'The size does not change with density.'],
          ]}
        />
        <Notes items={[
          <>Format the value in code, with a true minus sign (−, not a hyphen) and a fixed number of decimals for each metric.</>,
          <>Write the comparison in lower case and keep it short: “vs prior 30d”, “vs last quarter”.</>,
          <>The meaning words come from the component. Do not rewrite them.</>,
        ]} />
      </Section>

      <Section title="Contrast" intro="Measured for the active theme. Arrows need 3:1 (WCAG 1.4.11) and text needs 4.5:1 (1.4.3).">
        <ContrastTable pairs={CONTRAST} testId="delta-contrast" />
      </Section>

      <Section title="Tokens" intro="No new tokens. In Figma the arrow uses dataviz/favorable and dataviz/unfavorable, which are not in code yet. They alias the success and danger status icon colors, so code uses those directly. They never follow the brand.">
        <TokenTable paths={['color.status.success.icon', 'color.status.danger.icon', 'color.text.primary', 'color.text.secondary', 'space.1']} />
      </Section>

      <Section title="Usage">
        <Code>{`import { DeltaIndicator } from '@vcube/ui';

<DeltaIndicator change="increase" meaning="favorable" value="+13.1%" comparison="vs prior 30d" />
<DeltaIndicator change="decrease" meaning="unfavorable" value="−1.8 pts" showMeaning />
<DeltaIndicator change="no-change" value="0.0%" />`}</Code>
      </Section>

      <Section title="Keyboard and accessibility">
        <Notes items={[
          <>It is plain text: no role, no focus and nothing to press. A screen reader reads the value, the meaning word when shown, and the comparison. The arrow is hidden from it, so keep the sign in the value.</>,
          <>Direction is the arrow’s shape and meaning is a word, so color is not the only signal when Show meaning is on. When it is off, put the meaning in nearby text or the parent’s accessible name: “Value recovered, down 7.4 percent, unfavorable”.</>,
          <>In forced-colors mode the arrow uses the system text color, so favorable and unfavorable look the same unless Show meaning is on. This was checked with browser emulation only.</>,
          <>Not yet verified with a person: screen-reader output (VoiceOver, NVDA), including how the minus sign is read, forced colors, color-vision differences and 200% text size.</>,
        ]} />
      </Section>

      <Section title="Open design questions">
        <Notes items={[
          <>A rise or fall that is neither good nor bad has no variant in Figma. Neutral comes only with No change, which shows a flat arrow.</>,
          <>The Data visualization variables are waiting for a decision on how they fit the token tiers. When they are added to code, the arrow should use them.</>,
        ]} />
      </Section>
    </>
  );
}
