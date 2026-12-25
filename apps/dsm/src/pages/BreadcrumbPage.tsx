import { Card, ContrastTable, FigmaLink, Notes, PageHeader, Section, SpecTable, TokenTable } from '../components';

const link = 'rounded-small text-link underline underline-offset-2 focus-visible:focus-ring';

const CONTRAST: [string, string, string, number, string][] = [
  ['Ancestor link', 'text-button.text.default', 'color.canvas.default', 4.5, 'WCAG 1.4.3'],
  ['Ancestor link, Pressed', 'text-button.text.pressed', 'color.canvas.default', 4.5, 'WCAG 1.4.3'],
  ['Current page', 'color.text.secondary', 'color.canvas.default', 4.5, 'WCAG 1.4.3'],
  ['Separator', 'color.text.secondary', 'color.canvas.default', 3, 'WCAG 1.4.11'],
  ['Focus ring', 'color.focus.ring', 'color.canvas.default', 3, 'WCAG 1.4.11'],
];

export function BreadcrumbPage() {
  return (
    <>
      <PageHeader title="Breadcrumb" intro={<>The location trail on a record detail page. It shows which exchange and list a record belongs to and links back up. Mirrors the component set <FigmaLink node="958:2726">Components / Navigation → Breadcrumb</FigmaLink> and its documentation <FigmaLink node="1088:57125">Breadcrumbs component</FigmaLink>. It is documented here from Figma only: there is no Breadcrumb component in <code>@vcube/ui</code> yet, so this page has no live example.</>} />

      <Section title="Not built yet" intro="What that means for a team using this page.">
        <Notes items={[
          <>The design is approved and published in Figma (confirmed by the design owner, 18 Dec 2026). The component is not in the library, so build it from the Figma component set, one change at a time, and add it to <code>@vcube/ui</code> with its own page behavior and browser checks.</>,
          <>The accessibility section below is the proposed implementation from the Figma documentation. It is not tested in a browser or with assistive technology.</>,
          <>It is listed with the other Figma-only components on the <a className={link} href="#/components/in-figma-not-in-code">component index</a>.</>,
        ]} />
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
            ['1 Ancestor link', 'Underlined text button for the exchange and the parent list.'],
            ['2 Separator', 'A chevron. Decorative and hidden from assistive technology.'],
            ['3 Current page', 'Quiet text, not a link, marked aria-current="page".'],
            ['4 Overflow', 'In Compact, a “…” icon button replaces the middle ancestors.'],
          ]}
        />
      </Section>

      <Section title="Variants and states" intro="Layout is Full or Compact; Levels is 2, 3 or 4. Full is for Desktop and Tablet, Compact for Mobile.">
        <SpecTable
          testId="breadcrumb-variants"
          head={['Layout', 'Levels', 'What shows']}
          rows={[
            ['Full', '2 · 3 · 4', 'Every ancestor, then the current page.'],
            ['Compact', '2 · 3 · 4', 'The exchange and the parent list. Middle ancestors move into the overflow button. Compact 4 levels is the only one with the overflow button.'],
          ]}
        />
        <SpecTable
          head={['State', 'Notes']}
          rows={[
            ['Default', 'Ancestors are underlined at rest, so they are not told apart from the current page by color alone.'],
            ['Hover', 'Comes from the Text Button instance. In Figma, Hover currently looks the same as Default; the intended hover color is an open question (below).'],
            ['Pressed', 'Distinct from Default (text-button/text/pressed).'],
            ['Focus visible', 'The focus ring is drawn on the ancestor link. Disabled is not used for ancestors.'],
          ]}
        />
        <p className="type-body-compact max-w-[80ch] text-secondary">Light and Dark use the same semantic tokens, with no per-theme overrides.</p>
      </Section>

      <Section title="Properties and specifications" intro="From the Figma component set. Token values are provisional.">
        <SpecTable
          head={['Property', 'Value']}
          rows={[
            ['Layout', 'Full · Compact (Desktop and Tablet · Mobile)'],
            ['Levels', '2 · 3 · 4 (Compact 4 collapses the middle ancestor into the overflow button)'],
            ['Current page', 'Text property, one line, truncates with an ellipsis and fills the remaining width.'],
            ['Show current page', 'Boolean, on by default. Hidden first when the row is too narrow.'],
            ['Ancestor 1 to 3', 'Exposed Text Button instances (Medium, underlined). Edit the label on the nested instance.'],
            ['Overflow', 'Exposed Icon Button “Show more breadcrumbs” (more_horiz).'],
            ['Row height', '40 px (Medium). Items never wrap.'],
            ['Item spacing', '4 px (space/1).'],
            ['Narrow widths', 'Truncate, then hide the current record first, then move middle ancestors into the “…” overflow button. The exchange and the parent list are never hidden.'],
          ]}
        />
      </Section>

      <Section title="Contrast" intro="Measured for the active theme against the page canvas. Text needs 4.5:1 (WCAG 1.4.3); the separator and focus ring need 3:1 (1.4.11).">
        <ContrastTable pairs={CONTRAST} testId="breadcrumb-contrast" />
      </Section>

      <Section title="Tokens" intro="The token bindings in the Figma component set. They are tokens that already exist in code.">
        <TokenTable paths={['text-button.text.default', 'text-button.text.pressed', 'color.text.secondary', 'space.1', 'button.radius', 'button.size.medium.min-height']} />
        <Card>
          <p className="type-body-compact">The ancestor label uses the Label/Control underline text style, and the current page uses Body/Compact. The separator is chevron_right in color/text/secondary.</p>
        </Card>
      </Section>

      <Section title="Keyboard and accessibility" intro="A proposed implementation from the Figma documentation. Verified in Figma: the focus ring on the first ancestor. Everything else needs browser and assistive-technology testing.">
        <Notes items={[
          <>Wrap the trail in <code>{'<nav aria-label="Breadcrumb">'}</code> so it is a labelled navigation landmark.</>,
          <>Use an ordered list: each item is an <code>li</code>. Ancestors are links; the current record is plain text with <code>aria-current="page"</code>.</>,
          <>Separators are CSS or <code>aria-hidden</code> icons and are never announced.</>,
          <>The overflow is a disclosure button labelled “Show more breadcrumbs” with <code>aria-expanded</code> and <code>aria-controls</code>. It reveals a list of links, not <code>role="menu"</code>.</>,
          <>Keyboard: Tab and Shift+Tab move through the links. Enter or Space opens the overflow; Escape closes it and returns focus to the button.</>,
          <>The focus ring uses the Focus/Ring style (2 px gap and 2 px ring) on <code>:focus-visible</code>. Links are underlined so they do not depend on color alone.</>,
        ]} />
      </Section>

      <Section title="Open design questions">
        <Notes items={[
          <>Hover: the intended hover color (<code>text-button/text/pressed</code>) is not yet drawn; Hover looks the same as Default in Figma.</>,
          <>Arrow keys inside the overflow list are an open question.</>,
          <>Not verified: landmark and list semantics, aria-current, the overflow keyboard behavior, focus return, and truncation at real widths.</>,
        ]} />
      </Section>
    </>
  );
}
