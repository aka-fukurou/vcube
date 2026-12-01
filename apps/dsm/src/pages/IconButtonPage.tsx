import { useState } from 'react';
import { IconButton } from '@vcube/ui';
import { Card, Code, ContrastTable, FigmaLink, MaskIcon, Notes, PageHeader, Section, Segmented, TokenTable, Toggle } from '../components';
import starIcon from '../assets/star.svg';

const Star = () => <MaskIcon src={starIcon} width={16.6667} height={15.8333} />;

export function IconButtonPage() {
  const [type, setType] = useState<'icon' | 'number'>('icon');
  const [name, setName] = useState('Add to favorites');
  const [disabled, setDisabled] = useState(false);
  const [fav, setFav] = useState(false);
  const [clicks, setClicks] = useState(0);
  return (
    <>
      <PageHeader title="Icon Button" intro={<>A fixed 40 × 40 circular target holding a 20px glyph or a tabular number. Mirrors <FigmaLink node="54:217">Component / Buttons → Icon Button</FigmaLink> and uses the exported React component <code>IconButton</code> from <code>@vcube/ui</code>.</>} />
      <Section title="Try it" intro="Hover, press, Tab to focus, then Enter or Space. Every instance needs a purpose-specific accessible name; the glyph or figure is never the name.">
        <div className="grid gap-4 @min-[56rem]:grid-cols-[minmax(0,1fr)_20rem] [&>*]:min-w-0">
          <Card className="flex min-h-40 flex-col items-start justify-center gap-4">
            {type === 'icon'
              ? <IconButton aria-label={name} icon={<Star />} disabled={disabled} onClick={() => setClicks((n) => n + 1)} data-testid="icon-button-demo" />
              : <IconButton aria-label={name} number="01" disabled={disabled} onClick={() => setClicks((n) => n + 1)} data-testid="icon-button-demo" />}
            <p className="type-meta-default text-secondary" aria-live="polite">Activated {clicks} {clicks === 1 ? 'time' : 'times'}</p>
          </Card>
          <Card className="flex flex-col gap-3">
            <Segmented label="Type" value={type} options={[{ value: 'icon', label: 'Icon' }, { value: 'number', label: 'Number' }]} onChange={(v) => { setType(v); setName(v === 'icon' ? 'Add to favorites' : 'Open match 01'); }} labelAlways />
            <label className="flex flex-col gap-1">
              <span className="type-label-control">Accessible name (aria-label)</span>
              <input value={name} onChange={(e) => setName(e.target.value)} className="h-9 rounded-control border border-default bg-surface px-3 type-body-compact text-primary focus-visible:focus-ring" />
            </label>
            <Toggle label="Disabled" checked={disabled} onChange={setDisabled} />
          </Card>
        </div>
      </Section>
      <Section title="Examples" intro="Numbers use tabular figures (Data/Value strong), so 01, 08 and 12 share one width. A toggle button also needs aria-pressed.">
        <Card className="flex flex-wrap items-center gap-6">
          <IconButton aria-label="Add to favorites" aria-pressed={fav} icon={<Star />} onClick={() => setFav((v) => !v)} data-testid="icon-button-toggle" />
          <span className="type-body-compact text-secondary" aria-live="polite">{fav ? 'Favorited' : 'Not favorited'}</span>
          {['01', '08', '12'].map((n) => <IconButton key={n} aria-label={`Open match ${n}`} number={n} />)}
          <IconButton aria-label="Add to favorites (unavailable)" icon={<Star />} disabled />
        </Card>
      </Section>
      <Section title="Contrast" intro="Measured for the active theme. The glyph and focus ring need 3:1 (WCAG 1.4.11, 2.4.7). Disabled controls are exempt.">
        <ContrastTable testId="ib-contrast" pairs={[
          ['Glyph on the page', 'icon-button.foreground.default', 'color.canvas.default', 3, '1.4.11'],
          ['Glyph on a surface', 'icon-button.foreground.default', 'color.surface.default', 3, '1.4.11'],
          ['Glyph on the hover fill', 'icon-button.foreground.hover', 'icon-button.background.hover', 3, '1.4.11'],
          ['Glyph on the pressed fill', 'icon-button.foreground.hover', 'icon-button.background.pressed', 3, '1.4.11'],
          ['Focus ring on the page', 'button.focus.ring', 'color.canvas.default', 3, '2.4.7 / 1.4.11'],
        ]} />
      </Section>
      <Section title="Tokens"><TokenTable paths={['icon-button.foreground.default', 'icon-button.foreground.hover', 'icon-button.background.hover', 'icon-button.background.pressed', 'button.focus.ring', 'button.disabled.text']} /></Section>
      <Section title="Usage">
        <Code>{`import { IconButton } from '@vcube/ui';

<IconButton aria-label="Add to favorites" aria-pressed={fav} icon={<StarIcon />} onClick={toggle} />
<IconButton aria-label="Open match 01" number="01" onClick={open} />

// aria-label is required (TypeScript enforces it). The glyph and figure are aria-hidden.
// Fixed 40 x 40 circle; the whole circle is the target. Native <button>: Enter and Space activate.`}</Code>
      </Section>
      <Section title="Keyboard and accessibility">
        <Notes items={[
          'A native <button type="button"> sized 40 × 40 with a full radius; the whole circle is the target, not only the glyph. Do not re-implement it with a div.',
          'Name it for its purpose with aria-label ("Add to favorites", "Open match 01"); a visible "01" alone is not a name. Toggle buttons also need aria-pressed.',
          'The ring (2px, 2px offset) shows on :focus-visible only. Hover is :hover, pressed is :active. Disabled uses the disabled attribute.',
          'Numbers use tabular-nums. Still to check by a person: screen readers, forced-colors mode, 200% zoom.',
        ]} />
      </Section>
      <Section title="Design note" intro="Not a defect, a visual call for you.">
        <Notes items={['In Dark appearance the hover fill is neutral/200 and the pressed fill neutral/50: very light patches on a dark surface, with dark glyphs. Contrast passes in all four themes; confirm the look.']} />
      </Section>
    </>
  );
}
