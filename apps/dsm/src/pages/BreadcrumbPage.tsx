import { useState } from 'react';
import { Breadcrumb, type BreadcrumbLayout } from '@vcube/ui';
import { Card, Code, ContrastTable, FigmaLink, Notes, OptionSelect, PageHeader, Section, SpecTable, TokenTable, Toggle } from '../components';

const link = 'rounded-small text-link underline underline-offset-2 focus-visible:focus-ring';
const HERE = '#/navigation/breadcrumb';

type Levels = '2' | '3' | '4';
const TRAIL = [
  { label: 'Internal Exchange', href: HERE },
  { label: 'Replenishment', href: HERE },
  { label: 'Transfer Orders', href: HERE },
];
const ancestorsFor = (levels: Levels) => (levels === '2' ? [TRAIL[0]] : levels === '3' ? [TRAIL[0], TRAIL[2]] : TRAIL);

const CONTRAST: [string, string, string, number, string][] = [
  ['Ancestor link', 'text-button.text.default', 'color.canvas.default', 4.5, 'WCAG 1.4.3'],
  ['Ancestor link, Pressed', 'text-button.text.pressed', 'color.canvas.default', 4.5, 'WCAG 1.4.3'],
  ['Current page', 'color.text.secondary', 'color.canvas.default', 4.5, 'WCAG 1.4.3'],
  ['Separator', 'color.text.secondary', 'color.canvas.default', 3, 'WCAG 1.4.11'],
  ['Focus ring', 'color.focus.ring', 'color.canvas.default', 3, 'WCAG 1.4.11'],
];

function Playground() {
  const [layout, setLayout] = useState<BreadcrumbLayout>('full');
  const [levels, setLevels] = useState<Levels>('3');
  const [showCurrent, setShowCurrent] = useState(true);
  return (
    <div className="grid gap-4 @min-[48rem]:grid-cols-[minmax(0,1fr)_18rem] [&>*]:min-w-0">
      <Card className="flex min-h-40 items-center">
        <Breadcrumb
          data-testid="breadcrumb-demo"
          className="w-full"
          ancestors={ancestorsFor(levels)}
          current="TO-104727"
          layout={layout}
          showCurrent={showCurrent}
        />
      </Card>
      <Card className="flex flex-col gap-3">
        <OptionSelect<BreadcrumbLayout> label="Layout" value={layout} options={[{ value: 'full', label: 'Full' }, { value: 'compact', label: 'Compact' }, { value: 'auto', label: 'Automatic (follows the viewport)' }]} onChange={setLayout} />
        <OptionSelect<Levels> label="Levels" value={levels} options={[{ value: '2', label: '2' }, { value: '3', label: '3' }, { value: '4', label: '4' }]} onChange={setLevels} />
        <Toggle label="Show current page" checked={showCurrent} onChange={setShowCurrent} />
      </Card>
    </div>
  );
}

export function BreadcrumbPage() {
  return (
    <>
      <PageHeader title="Breadcrumb" intro={<>The location trail on a record detail page. It shows which exchange and list a record belongs to and links back up. Mirrors the component set <FigmaLink node="958:2726">Components / Navigation → Breadcrumb</FigmaLink> and its documentation <FigmaLink node="1088:57125">Breadcrumbs component</FigmaLink>.</>} />

      <Section title="Playground" intro="Change the layout, the number of levels and whether the current page shows. Hover for the underline, press for the pressed color, and Tab through the links; in Compact with 4 levels, open the “…” button. Links go nowhere in this manual.">
        <Playground />
      </Section>

      <Section title="In a page header" intro="The trail above the page title on a detail page. Automatic layout is Full from 768 px and Compact below it, so resize the window to see the difference.">
        <Card className="flex flex-col gap-2">
          <Breadcrumb data-testid="breadcrumb-header" ancestors={ancestorsFor('4')} current="TO-104727" />
          <h3 className="type-heading-section">Transfer order TO-104727</h3>
        </Card>
      </Section>

      <Section title="When to use it" intro="Where the trail belongs, and where it does not.">
        <Notes items={[
          <>Use it on a record or detail page that sits under a list: Exchange › list › record. A planner who lands on a record from a task, a notification or the dashboard sees which exchange it belongs to and has one click back to the parent list.</>,
          <>Omit it on list pages and the Global Dashboard. The Left Navigation already says where you are. In the Page Template this is the Show breadcrumb property set to off.</>,
          <>Ancestors are real pages, ordered from broadest to narrowest, and use each page’s own name as it appears in navigation. The last item is the current record: quiet text, not a link.</>,
          <>Do not use it for steps in a flow or for the history of pages visited.</>,
        ]} />
      </Section>

      <Section title="Anatomy" intro="Four parts, numbered as in Figma. Example trail: Internal Exchange › Transfer Orders › TO-104727 (names are illustrative).">
        <SpecTable
          head={['Part', 'What it is']}
          rows={[
            ['1 Ancestor link', 'A link that looks like a Text Button, for the exchange and the parent list.'],
            ['2 Separator', 'A chevron. Decorative and hidden from assistive technology.'],
            ['3 Current page', 'Quiet text, not a link, marked aria-current="page".'],
            ['4 Overflow', 'In Compact, a “…” icon button replaces the middle ancestors.'],
          ]}
        />
      </Section>

      <Section title="Variants and states" intro={<>Layout is Full or Compact; Levels is 2, 3 or 4 (items including the current page). Full is for Desktop and Tablet, Compact for Mobile. The link states are the same as <a className={link} href="#/buttons/text-button">Text Button</a>.</>}>
        <SpecTable
          testId="breadcrumb-variants"
          head={['Layout', 'Levels', 'What shows']}
          rows={[
            ['Full', '2 · 3 · 4', 'Every ancestor, then the current page.'],
            ['Compact', '2 · 3 · 4', 'The exchange and the parent list. The current page is hidden, because the page title names it. At 4 levels the middle ancestor moves into the overflow button; more ancestors collapse the same way.'],
          ]}
        />
        <div className="flex flex-col gap-3" data-testid="breadcrumb-specimens">
          {(['2', '3', '4'] as Levels[]).flatMap((n) => (['full', 'compact'] as BreadcrumbLayout[]).map((l) => (
            <Card key={n + l} className="flex flex-col gap-1">
              <span className="type-meta-default text-secondary">{l === 'full' ? 'Full' : 'Compact'} · {n} levels</span>
              <Breadcrumb ancestors={ancestorsFor(n)} current="TO-104727" layout={l} label={`Breadcrumb, ${l} ${n} levels`} />
            </Card>
          )))}
        </div>
        <SpecTable
          head={['State', 'Notes']}
          rows={[
            ['Default', 'Primary color, no underline (text-button/text/default). The heavier Label/Control weight also sets links apart from the current page.'],
            ['Hover', 'Primary color, underlined.'],
            ['Pressed', 'Underlined, in text-button/text/pressed.'],
            ['Focus visible', 'The focus ring is drawn on the ancestor link, with no underline. Disabled is not used for ancestors.'],
          ]}
        />
        <p className="type-body-compact max-w-[80ch] text-secondary">Light and Dark use the same semantic tokens, with no per-theme overrides.</p>
      </Section>

      <Section title="Properties and specifications" intro="From the Figma component set. Token values are provisional.">
        <SpecTable
          head={['Property', 'Value']}
          rows={[
            ['Layout', 'Full · Compact. In code also “auto”: Full from 768 px, Compact below.'],
            ['Levels', '2 · 3 · 4. In code, 1 to 3 ancestors plus the current page; more collapse in Compact.'],
            ['Current page', 'Text, one line, truncates with an ellipsis and fills the remaining width.'],
            ['Show current page', 'Boolean, on by default.'],
            ['Ancestors', 'Links with the Text Button (Medium) styles and states.'],
            ['Overflow', 'Icon Button “Show more breadcrumbs” (more_horiz).'],
            ['Row height', '40 px (Medium). Items never wrap.'],
            ['Item spacing', '4 px (space/1).'],
            ['Narrow widths', 'The current record is hidden first, then middle ancestors move into the “…” overflow button. The exchange and the parent list are never hidden.'],
          ]}
        />
      </Section>

      <Section title="Contrast" intro="Measured for the active theme against the page canvas. Text needs 4.5:1 (WCAG 1.4.3); the separator and focus ring need 3:1 (1.4.11).">
        <ContrastTable pairs={CONTRAST} testId="breadcrumb-contrast" />
      </Section>

      <Section title="Tokens" intro="The token bindings in the Figma component set. They are tokens that already exist in code; Breadcrumb has no component tokens of its own.">
        <TokenTable paths={['text-button.text.default', 'text-button.text.pressed', 'color.text.secondary', 'space.1', 'button.radius', 'button.size.medium.min-height']} />
        <Card>
          <p className="type-body-compact">The ancestor label uses the Label/Control text style, and Label/Control underline on Hover and Pressed; the current page uses Body/Compact. The separator is chevron_right in color/text/secondary. The overflow list borrows the Action Menu surface tokens (see the open questions).</p>
        </Card>
      </Section>

      <Section title="Usage">
        <Code>{`import { Breadcrumb } from '@vcube/ui';

<Breadcrumb
  ancestors={[
    { label: 'Internal Exchange', href: '/internal' },
    { label: 'Transfer Orders', href: '/internal/transfer-orders' },
  ]}
  current="TO-104727"
/>

// layout: 'auto' (default: Full from 768 px), 'full' or 'compact'
// showCurrent={false} hides the current record (Full)`}</Code>
      </Section>

      <Section title="Keyboard and accessibility">
        <Notes items={[
          <>It renders <code>{'<nav aria-label="Breadcrumb"><ol>'}</code>. Ancestors are links in list items; the current record is plain text with <code>aria-current="page"</code>. Separators are decorative and never announced.</>,
          <>Hidden parts (the current record in Compact, the middle ancestors in Full, the overflow button in Full) are removed from the accessibility tree, not just from view.</>,
          <>The overflow is a disclosure button labelled “Show more breadcrumbs” with <code>aria-expanded</code> and <code>aria-controls</code>. It reveals a list of links, not <code>role="menu"</code>. Tab and Shift+Tab move through the links; Enter or Space opens the overflow; Escape closes it and returns focus to the button. A link choice or tabbing out also closes it.</>,
          <>The focus ring uses <code>focus-visible:focus-ring</code> on each link and the button. Links are not underlined at rest: they differ from the current page by weight as well as color, and by their place in the trail. Each link is at least 44 px wide and 40 px high.</>,
          <>Not yet verified with a person: screen-reader output (VoiceOver, NVDA), forced colors, 200% text size, and real truncation at narrow widths.</>,
        ]} />
      </Section>

      <Section title="Open design questions">
        <Notes items={[
          <>The overflow list is not drawn in Figma. In code it borrows the <a className={link} href="#/menus/action-menu">Action Menu</a> surface (border, fill, shadow and width) and link rows of the same height. This needs the design owner’s review.</>,
          <>Arrow keys inside the overflow list are an open question; today it is a list of links reached with Tab.</>,
          <>Levels above 4 are not in Figma. In code the middle ancestors collapse into the overflow button.</>,
        ]} />
      </Section>
    </>
  );
}
