import { useState } from 'react';
import { DeltaIndicator, type DeltaChange, type DeltaMeaning } from '@vcube/ui';
import { Card, Code, ContrastTable, FigmaLink, Notes, OptionSelect, PageHeader, Section, TokenTable, Toggle } from '../components';

const ROWS: [DeltaChange, DeltaMeaning, string, string][] = [
  ['increase', 'favorable', '+13.1%', 'Revenue up'],
  ['increase', 'unfavorable', '+8.4%', 'Returns up'],
  ['decrease', 'favorable', '−6.2%', 'Returns down'],
  ['decrease', 'unfavorable', '−4.7%', 'Revenue down'],
  ['none', 'neutral', '0.0%', 'No change'],
];

export function DeltaIndicatorPage() {
  const [change, setChange] = useState<DeltaChange>('increase');
  const [meaning, setMeaning] = useState<DeltaMeaning>('favorable');
  const [value, setValue] = useState('+13.1%');
  const [showIcon, setShowIcon] = useState(true);
  const [showComparison, setShowComparison] = useState(true);
  const [showMeaning, setShowMeaning] = useState(false);
  return (
    <>
      <PageHeader title="Delta indicator" intro={<>The change in a measure against a comparison period, such as “+13.1% vs prior 30d”. Mirrors <FigmaLink node="1099:499">Components / Indicators → Delta indicator</FigmaLink>. Static: it has no role and no interaction.</>} />
      <Section title="Try it">
        <div className="grid gap-6 @min-[56rem]:grid-cols-[minmax(0,1fr)_20rem] [&>*]:min-w-0">
          <Card className="flex min-h-40 items-center justify-center" data-testid="delta-demo">
            <DeltaIndicator value={value} change={change} meaning={change === 'none' ? 'neutral' : meaning} showIcon={showIcon} showComparison={showComparison} showMeaning={showMeaning} />
          </Card>
          <Card className="flex flex-col gap-3">
            <OptionSelect label="Change" value={change} options={[{ value: 'increase', label: 'Increase' }, { value: 'decrease', label: 'Decrease' }, { value: 'none', label: 'No change' }]} onChange={setChange} />
            <OptionSelect label="Meaning" value={meaning} options={[{ value: 'favorable', label: 'Favorable' }, { value: 'unfavorable', label: 'Unfavorable' }, { value: 'neutral', label: 'Neutral' }]} onChange={setMeaning} />
            <label className="flex flex-col gap-1">
              <span className="type-label-control">Value</span>
              <input type="text" value={value} onChange={(e) => setValue(e.target.value)} className="h-9 rounded-control border border-default bg-surface px-3 type-body-compact text-primary focus-visible:focus-ring" />
            </label>
            <Toggle label="Show icon" checked={showIcon} onChange={setShowIcon} />
            <Toggle label="Show comparison" checked={showComparison} onChange={setShowComparison} />
            <Toggle label="Show meaning" checked={showMeaning} onChange={setShowMeaning} />
          </Card>
        </div>
      </Section>
      <Section title="Direction and meaning" intro="Direction is the sign of the number; meaning is whether it is good. They differ: a fall in returns is a decrease and favorable. “No change” is always neutral.">
        <Card className="flex flex-col gap-3" data-testid="delta-matrix">
          {ROWS.map(([c, m, v, note]) => (
            <div key={c + m} className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <span className="w-40 type-label-status text-secondary">{note}</span>
              <DeltaIndicator value={v} change={c} meaning={m} />
              <DeltaIndicator value={v} change={c} meaning={m} showMeaning showComparison={false} />
            </div>
          ))}
        </Card>
      </Section>
      <Section title="Contrast" intro="Measured for the active theme. The arrow needs 3:1 against the surface it sits on; the text needs 4.5:1.">
        <ContrastTable testId="delta-contrast" pairs={[
          ['Favorable arrow on surface', 'color.status.success.icon', 'color.surface.default', 3, '1.4.11'],
          ['Unfavorable arrow on surface', 'color.status.danger.icon', 'color.surface.default', 3, '1.4.11'],
          ['Neutral arrow on surface', 'color.text.secondary', 'color.surface.default', 3, '1.4.11'],
          ['Value on surface', 'color.text.primary', 'color.surface.default', 4.5, '1.4.3'],
          ['Comparison and meaning on surface', 'color.text.secondary', 'color.surface.default', 4.5, '1.4.3'],
        ]} />
      </Section>
      <Section title="Tokens" intro="Figma binds dataviz/favorable and dataviz/unfavorable (Data visualization collection), which alias the status icon tokens below. That collection is not in code yet, so the component uses the aliases directly.">
        <TokenTable paths={['color.status.success.icon', 'color.status.danger.icon', 'color.text.primary', 'color.text.secondary']} />
      </Section>
      <Section title="Usage">
        <Code>{`import { DeltaIndicator } from '@vcube/ui';

<DeltaIndicator value="+13.1%" />                                    // increase, favorable
<DeltaIndicator value="+8.4%" meaning="unfavorable" />                // returns up
<DeltaIndicator value="−6.2%" change="decrease" meaning="favorable" />
<DeltaIndicator value="0.0%" change="none" />
<DeltaIndicator value="+13.1%" showMeaning showComparison={false} />  // adds the word Favorable

// Static: no role, no focus stop. Name the measure in the parent, for example a KPI card heading.`}</Code>
      </Section>
      <Section title="Accessibility">
        <Notes items={[
          'Meaning is never color alone: the value is signed, the arrow shape shows direction, and Show meaning adds the word. Turn it on where the card does not already say whether the change is good.',
          'Static text with no role. The arrow is decorative (aria-hidden); the parent supplies the name of the measure.',
          'Light unfavorable arrow on the surface is 4.48:1 and on the subtle surface 3.80:1; both meet 3:1 for graphics. Dark favorable on the subtle surface is 4.43:1.',
          'The comparison wraps to the next line when the container is narrow; nothing is truncated.',
          'Still to check by a person: screen reader reading order, forced colors, color-vision simulation.',
        ]} />
      </Section>
      <Section title="Open items">
        <Notes items={[
          'The Data visualization token collection (dataviz/favorable, dataviz/unfavorable) exists in Figma but not in the token JSON; adding it needs a matching parity update.',
          'Where a delta shows only plain text such as “38 SKUs”, Figma instances hide the icon, meaning and comparison. In code, render the text directly instead of a DeltaIndicator.',
        ]} />
      </Section>
    </>
  );
}
