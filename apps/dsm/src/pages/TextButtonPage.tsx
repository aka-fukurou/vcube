import { useState } from 'react';
import { TextButton, type ButtonSize } from '@vcube/ui';
import { Card, Code, ContrastTable, FigmaLink, Notes, PageHeader, Section, Segmented, TokenTable, Toggle } from '../components';

const SIZES: { value: ButtonSize; label: string }[] = [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }];
const FILTERS = ['In transit', 'Requested', 'WH-201'];

export function TextButtonPage() {
  const [size, setSize] = useState<ButtonSize>('medium');
  const [disabled, setDisabled] = useState(false);
  const [filters, setFilters] = useState(FILTERS);
  const [more, setMore] = useState(false);
  return (
    <>
      <PageHeader title="Text Button" intro={<>A label-only quiet action: action-colored text, an underline on hover and press, and a keyboard ring. Mirrors <FigmaLink node="84:273">Component / Buttons → Text Button</FigmaLink> and uses the exported React component <code>TextButton</code> from <code>@vcube/ui</code>.</>} />
      <Section title="Try it" intro="Hover for the underline, press and hold for the pressed color, Tab for the ring.">
        <div className="grid gap-6 @min-[56rem]:grid-cols-[minmax(0,1fr)_20rem] [&>*]:min-w-0">
          <Card className="flex min-h-40 flex-col items-start justify-center gap-4">
            <TextButton size={size} disabled={disabled} data-testid="text-button-demo">Clear filters</TextButton>
          </Card>
          <Card className="flex flex-col gap-3">
            <Segmented label="Size" value={size} options={SIZES} onChange={setSize} labelAlways />
            <Toggle label="Disabled" checked={disabled} onChange={setDisabled} />
          </Card>
        </div>
      </Section>
      <Section title="In context" intro="Use a native button for actions on the current view. Use a link, not this component, to go to another page.">
        <div className="flex flex-col gap-4">
          <Card className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="type-label-control">Filters:</span>
              {filters.length ? filters.map((f) => <span key={f} className="rounded-pill border border-default px-2 py-0.5 type-label-status">{f}</span>) : <span className="type-body-compact text-secondary" data-testid="no-filters">No filters applied</span>}
              <TextButton size="small" disabled={filters.length === 0} onClick={() => setFilters([])} data-testid="clear-filters">Clear filters</TextButton>
            </div>
            <button type="button" onClick={() => setFilters(FILTERS)} className="self-start rounded-small type-meta-default text-secondary underline focus-visible:focus-ring">Restore the sample filters</button>
          </Card>
          <Card className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3">
              <h3 className="type-heading-group">Transfer TO-1042</h3>
              <TextButton aria-expanded={more} onClick={() => setMore((m) => !m)} data-testid="more-details">{more ? 'Show fewer details' : 'Show more details'}</TextButton>
            </div>
            <p className="type-body-compact text-secondary">WH-201 → WH-300 · In transit</p>
            {more ? <p className="type-body-compact">Sodium Citrate · Lot 1265-7 · 313 lb needed · Expires Dec 2027</p> : null}
          </Card>
        </div>
      </Section>
      <Section title="Contrast" intro="Measured for the active theme. Text needs 4.5:1 (WCAG 1.4.3). Disabled controls are exempt.">
        <ContrastTable testId="tb-contrast" pairs={[
          ['Label on a surface', 'text-button.text.default', 'color.surface.default', 4.5, '1.4.3'],
          ['Label on the page', 'text-button.text.default', 'color.canvas.default', 4.5, '1.4.3'],
          ['Pressed label on a surface', 'text-button.text.pressed', 'color.surface.default', 4.5, '1.4.3'],
          ['Focus ring on a surface', 'button.focus.ring', 'color.surface.default', 3, '2.4.7 / 1.4.11'],
        ]} />
      </Section>
      <Section title="Tokens"><TokenTable paths={['text-button.text.default', 'text-button.text.pressed', 'button.disabled.text', 'button.focus.ring', 'button.size.small.min-height', 'button.size.medium.min-height', 'button.size.large.min-height']} /></Section>
      <Section title="Usage">
        <Code>{`import { TextButton } from '@vcube/ui';

<TextButton onClick={clearFilters}>Clear filters</TextButton>
<TextButton size="small" aria-expanded={open} onClick={toggle}>Show fewer details</TextButton>

// Native <button type="button">: Enter and Space activate. Heights 32 / 40 / 48, at least 44 wide.
// The visible label is the accessible name; make it specific. For navigation use an <a href>, not this.`}</Code>
      </Section>
      <Section title="Keyboard and accessibility">
        <Notes items={[
          'Use a native <button type="button"> for actions on the current view (clear filters, expand or collapse). Enter and Space both activate it.',
          'Use a link for a destination. Links activate with Enter only; do not style a link as this component to trigger an in-page action.',
          'The visible label is the accessible name ("Clear filters", "Show fewer details"); use aria-expanded for show more or less.',
          'Hover is :hover (underline). Pressed is :active (underline and pressed color). The ring appears for :focus-visible only. Disabled uses the disabled attribute.',
          'Minimum height 32 / 40 / 48px and minimum width 44px, so short labels keep a usable target; padding is 4px so the label sits flush with nearby text.',
        ]} />
      </Section>
    </>
  );
}
