import { useRef, useState } from 'react';
import { Button, Radio, RadioGroup } from '@vcube/ui';
import { Card, Code, ContrastTable, FigmaLink, Notes, PageHeader, Section, TokenTable, Toggle } from '../components';

const FACILITIES = [
  { value: 'northgate', label: 'WH-110 Northgate', help: 'Refrigerated and frozen · Receiving dock B · 41 mi · Ships tomorrow by 6 pm' },
  { value: 'eastside', label: 'WH-204 Eastside', help: 'Ambient · Receiving dock A · 12 mi · Ships today by 4 pm' },
  { value: 'riverside', label: 'WH-312 Riverside', help: undefined },
];

export function RadioPage() {
  const [source, setSource] = useState<string | undefined>();
  const [error, setError] = useState<string | undefined>();
  const [done, setDone] = useState('');
  const [disabledOption, setDisabledOption] = useState(false);
  const first = useRef<HTMLInputElement>(null);
  return (
    <>
      <PageHeader title="Radio and Radio Group" intro={<>A single choice from a short list. Radio is always used inside a Radio Group, which supplies the question, hint, required marker and the one group error. Mirrors <FigmaLink node="123:2833">Components / Forms → Radio</FigmaLink> and <FigmaLink node="124:2871">Radio Group</FigmaLink> and uses the exported React components <code>Radio</code> and <code>RadioGroup</code> from <code>@vcube/ui</code>.</>} />
      <Section title="Playground: source facility" intro="Tab enters the group on the selected option (or the first); a second Tab leaves. Arrow keys move and select, wrapping at the ends. Press Continue with nothing selected to see the group error: it appears with an icon and text, focus moves to the first option, and it clears as soon as you choose.">
        <div className="grid gap-6 @min-[56rem]:grid-cols-[minmax(0,1fr)_20rem] [&>*]:min-w-0">
          <Card className="flex max-w-[24rem] flex-col gap-4">
            <RadioGroup legend="Source facility" required hint="Choose where the transfer ships from." name="source" value={source} onValueChange={(v) => { setSource(v); setError(undefined); setDone(''); }} error={error}>
              {FACILITIES.map((f, i) => <Radio key={f.value} ref={i === 0 ? first : undefined} value={f.value} label={f.label} helperText={f.help} disabled={disabledOption && f.value === 'eastside'} />)}
            </RadioGroup>
            <Button
              onClick={() => {
                if (!source) { setError('Select a source facility to continue.'); first.current?.focus(); setDone(''); } else { setDone(`Continuing from ${FACILITIES.find((f) => f.value === source)?.label}`); }
              }}
            >Continue</Button>
            <p className="type-meta-default text-secondary" role="status" data-testid="radio-status">{done}</p>
          </Card>
          <Card className="flex flex-col gap-3">
            <Toggle label="Disable the Eastside option" checked={disabledOption} onChange={setDisabledOption} />
            <p className="type-meta-default text-secondary">A disabled option is skipped by the arrow keys. Facility names are illustrative data.</p>
          </Card>
        </div>
      </Section>
      <Section title="Selections and states" intro="Unselected and selected, enabled and disabled. A disabled selected option keeps its dot so the value stays recognisable.">
        <Card className="flex flex-wrap gap-x-8 gap-y-3">
          <RadioGroup legend="Enabled" name="states-a" defaultValue="b" className="w-56"><Radio value="a" label="Unselected" /><Radio value="b" label="Selected" /></RadioGroup>
          <RadioGroup legend="Disabled" name="states-b" defaultValue="b" disabled className="w-56"><Radio value="a" label="Unselected" /><Radio value="b" label="Selected" /></RadioGroup>
        </Card>
      </Section>
      <Section title="Horizontal and error" intro="Horizontal is only for two short options. The error is one message for the whole group, with the unselected circles drawn in the error color.">
        <div className="grid gap-4 @min-[48rem]:grid-cols-2 [&>*]:min-w-0">
          <Card><RadioGroup legend="Ship by air?" name="air" orientation="horizontal" defaultValue="no"><Radio value="yes" label="Yes" /><Radio value="no" label="No" /></RadioGroup></Card>
          <Card><RadioGroup legend="Source facility" name="err" required hint="Optional hint text" error="Select an option to continue."><Radio value="a" label="Option one" /><Radio value="b" label="Option two" /></RadioGroup></Card>
        </div>
      </Section>
      <Section title="Contrast" intro="Measured for the active theme. Text needs 4.5:1; the circle, dot and focus ring 3:1 (non-text). The ring has a 2px offset, so it is measured against the surface. Disabled is exempt.">
        <ContrastTable testId="rd-contrast" pairs={[
          ['Label on a surface', 'radio.label.default', 'color.surface.default', 4.5, '1.4.3'],
          ['Supporting text on a surface', 'radio.helper.default', 'color.surface.default', 4.5, '1.4.3'],
          ['Group question', 'radio-group.legend', 'color.surface.default', 4.5, '1.4.3'],
          ['Group hint', 'radio-group.hint', 'color.surface.default', 4.5, '1.4.3'],
          ['Group error text', 'radio-group.error.text', 'color.surface.default', 4.5, '1.4.3'],
          ['Unselected circle border', 'radio.indicator.border.default', 'radio.indicator.background.default', 3, '1.4.11'],
          ['Error circle border', 'radio.indicator.border.error', 'radio.indicator.background.default', 3, '1.4.11'],
          ['Selected fill on a surface', 'radio.selected.background.default', 'color.surface.default', 3, '1.4.11'],
          ['Dot on the selected fill', 'radio.dot.default', 'radio.selected.background.default', 3, '1.4.11'],
          ['Group error icon', 'radio-group.error.icon', 'color.surface.default', 3, '1.4.11'],
          ['Focus ring on a surface', 'button.focus.ring', 'color.surface.default', 3, '2.4.7 / 1.4.11'],
        ]} />
      </Section>
      <Section title="Tokens"><TokenTable paths={['radio.indicator.background.default', 'radio.indicator.border.default', 'radio.indicator.border.hover', 'radio.indicator.border.error', 'radio.selected.background.default', 'radio.dot.default', 'radio.label.default', 'radio.helper.default', 'radio-group.legend', 'radio-group.hint', 'radio-group.error.text', 'radio-group.error.icon', 'radio.size.indicator', 'radio.size.dot', 'radio.size.target']} /></Section>
      <Section title="Usage">
        <Code>{`import { Radio, RadioGroup } from '@vcube/ui';

<RadioGroup legend="Source facility" required hint="Choose where the transfer ships from."
            value={source} onValueChange={setSource} error={error}>
  <Radio value="northgate" label="WH-110 Northgate" helperText="Refrigerated and frozen · Ships tomorrow" />
  <Radio value="eastside" label="WH-204 Eastside" />
  <Radio value="riverside" label="WH-312 Riverside" disabled />
</RadioGroup>

// Native radios sharing one name. The legend is the question. One group error, announced from a live region;
// when you show it, move focus to the first radio yourself (see the demo above).
// orientation="horizontal" is for two short options only.`}</Code>
      </Section>
      <Section title="Keyboard and accessibility">
        <Notes items={[
          'Native <input type="radio"> elements share one name, each with its own label, so the circle and text are one target. The group is a <fieldset> whose <legend> is the question; do not use div role="radio".',
          'Tab enters the group on the selected option, or the first when none is selected; a second Tab leaves. Arrow Down/Right select the next option, Arrow Up/Left the previous, wrapping at the ends. Space selects the focused option; a selected radio is never toggled off. Disabled options are skipped.',
          'The ring is an outline on :focus-visible only (2px, 2px offset), so it survives forced-colors mode and stays visible with an error.',
          'One message per group, in an element listed in the fieldset aria-describedby with the hint; every radio gets aria-invalid while it is shown. The icon and text carry it, never color alone.',
          'Still to check by a person: real Tab and arrow behavior across browsers, screen readers (legend with the first option and its position, required and invalid state, hint, error), forced-colors mode.',
        ]} />
      </Section>
    </>
  );
}
