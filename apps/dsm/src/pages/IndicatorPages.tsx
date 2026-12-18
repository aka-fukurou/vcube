import { useState } from 'react';
import { Badge, IconButton, Tabs, Tooltip, type BadgeAppearance } from '@vcube/ui';
import { Card, Code, ContrastTable, FigmaLink, MaskIcon, Notes, PageHeader, Section, OptionSelect, TokenTable, Toggle } from '../components';
import starIcon from '../assets/star.svg';

/* ---------------------------------------------------------------- Badge */

export function BadgePage() {
  const [type, setType] = useState<'count' | 'dot'>('count');
  const [appearance, setAppearance] = useState<BadgeAppearance>('neutral');
  const [count, setCount] = useState(5);
  const [cutout, setCutout] = useState(false);
  return (
    <>
      <PageHeader title="Badge" intro={<>A small, non-interactive indicator attached to another element. Mirrors <FigmaLink node="260:68">Components / Indicators → Badge</FigmaLink>. It is hidden from assistive technology: the element it belongs to must say the same thing in its accessible name.</>} />
      <Section title="Playground">
        <div className="grid gap-6 @min-[56rem]:grid-cols-[minmax(0,1fr)_20rem] [&>*]:min-w-0">
          <Card className="flex min-h-40 items-center justify-center" data-testid="badge-demo">
            <Badge type={type} appearance={appearance} count={count} cutout={cutout} />
          </Card>
          <Card className="flex flex-col gap-3">
            <OptionSelect label="Type" value={type} options={[{ value: 'count', label: 'Count' }, { value: 'dot', label: 'Dot' }]} onChange={setType} />
            <OptionSelect label="Appearance" value={appearance} options={[{ value: 'neutral', label: 'Neutral' }, { value: 'accent', label: 'Accent' }, { value: 'attention', label: 'Attention' }]} onChange={setAppearance} />
            <label className="flex flex-col gap-1">
              <span className="type-label-control">Count</span>
              <input type="number" min={0} value={count} onChange={(e) => setCount(Number(e.target.value))} className="h-9 rounded-control border border-default bg-surface px-3 type-body-compact text-primary focus-visible:focus-ring" />
            </label>
            <Toggle label="Show cutout" checked={cutout} onChange={setCutout} />
          </Card>
        </div>
      </Section>
      <Section title="Examples" intro="Counts grow with their content and cap at 99+. Label/Status 12/16 at every density.">
        <Card className="flex flex-wrap items-center gap-6" data-testid="badge-examples">
          {(['neutral', 'accent', 'attention'] as const).map((a) => (
            <div key={a} className="flex items-center gap-3">
              <span className="w-20 type-label-status text-secondary">{a[0].toUpperCase() + a.slice(1)}</span>
              <Badge type="dot" appearance={a} />
              <Badge appearance={a} count={1} />
              <Badge appearance={a} count={12} />
              <Badge appearance={a} count={128} />
            </div>
          ))}
        </Card>
      </Section>
      <Section title="Contrast" intro="Measured for the active theme. Count text needs 4.5:1 on its fill; the fill needs 3:1 against what it sits on.">
        <ContrastTable testId="badge-contrast" pairs={[
          ['Neutral count text', 'badge.neutral.text', 'badge.neutral.background', 4.5, '1.4.3'],
          ['Accent count text', 'badge.accent.text', 'badge.accent.background', 4.5, '1.4.3'],
          ['Attention count text', 'badge.attention.text', 'badge.attention.background', 4.5, '1.4.3'],
          ['Neutral fill on a surface', 'badge.neutral.background', 'color.surface.default', 3, '1.4.11'],
          ['Accent fill on a surface', 'badge.accent.background', 'color.surface.default', 3, '1.4.11'],
          ['Attention fill on a surface', 'badge.attention.background', 'color.surface.default', 3, '1.4.11'],
        ]} />
      </Section>
      <Section title="Tokens"><TokenTable paths={['badge.neutral.background', 'badge.neutral.text', 'badge.accent.background', 'badge.accent.text', 'badge.attention.background', 'badge.attention.text', 'color.status.danger.emphasis', 'badge.cutout', 'badge.size.count', 'badge.size.dot']} /></Section>
      <Section title="Usage">
        <Code>{`import { Badge } from '@vcube/ui';

<Badge count={5} appearance="accent" cutout />   // "5"; 128 shows "99+"
<Badge type="dot" appearance="accent" />

// The badge is aria-hidden. Put the same information in the parent's name,
// e.g. aria-label="Notifications, 5 unread". The parent decides when to hide it.`}</Code>
      </Section>
      <Section title="Keyboard and accessibility">
        <Notes items={[
          'Never interactive and never the only carrier of information: it is aria-hidden, so the parent exposes the number in its accessible name (the real number, not "99+").',
          'Neutral and Accent are for routine counts. Attention is only for genuinely urgent conditions and is never a default.',
          'Attention uses the new semantic token color/status/danger/emphasis (approved 2 Dec 2026): red/700 Light, red/300 Dark. red/600 measured 4.48:1 with white text.',
          'In forced-colors mode the fill is removed, so a 1 px outline keeps the shape visible. Still to check by a person: forced colors, 200% zoom.',
        ]} />
      </Section>
    </>
  );
}

/* ---------------------------------------------------------------- Tooltip */

const Star = () => <MaskIcon src={starIcon} width={16.6667} height={15.8333} />;

export function TooltipPage() {
  return (
    <>
      <PageHeader title="Tooltip" intro={<>A short label shown on hover and on keyboard focus of an icon-only control. Mirrors <FigmaLink node="260:70">Components / Indicators → Tooltip</FigmaLink>. It repeats the control's name; it is never the only name.</>} />
      <Section title="Playground" intro="Hover the button (after a short delay) or Tab to it (at once). Escape hides the tooltip without moving focus; you can move the pointer onto the tooltip.">
        <Card className="flex min-h-40 items-center justify-center gap-6" data-testid="tooltip-demo">
          <Tooltip content="Add to favorites" delay={300}>
            <IconButton aria-label="Add to favorites" icon={<Star />} data-testid="tooltip-trigger" />
          </Tooltip>
          <Tooltip content="Saved items are listed under Favorites" announce="description" delay={300}>
            <IconButton aria-label="Add to favorites, with description" icon={<Star />} data-testid="tooltip-trigger-described" />
          </Tooltip>
        </Card>
      </Section>
      <Section title="Contrast">
        <ContrastTable testId="tooltip-contrast" pairs={[
          ['Tooltip text', 'tooltip.text', 'tooltip.background', 4.5, '1.4.3'],
          ['Tooltip against the page', 'tooltip.background', 'color.canvas.default', 3, '1.4.11'],
        ]} />
      </Section>
      <Section title="Tokens"><TokenTable paths={['tooltip.background', 'tooltip.text']} /></Section>
      <Section title="Usage">
        <Code>{`import { Tooltip, IconButton } from '@vcube/ui';

<Tooltip content="Add to favorites">
  <IconButton aria-label="Add to favorites" icon={<StarIcon />} />
</Tooltip>

// announce="none" (default): a visual duplicate of the name, aria-hidden.
// announce="description": extra text, linked with aria-describedby while shown.`}</Code>
      </Section>
      <Section title="Keyboard and accessibility">
        <Notes items={[
          'WCAG 1.4.13: dismissible (Escape), hoverable (the pointer can move onto it), persistent (stays while hovered or focused).',
          'Shows on keyboard focus (:focus-visible) at once and on mouse hover after a delay (default 500 ms). Not on touch.',
          'Body/Compact, max width 240 px, radius/small, 4 × 8 padding. Never put links or buttons in a tooltip.',
        ]} />
      </Section>
    </>
  );
}

/* ---------------------------------------------------------------- Tabs */

export function TabsPage() {
  const [tab, setTab] = useState('tasks');
  const [counts, setCounts] = useState(true);
  return (
    <>
      <PageHeader title="Tabs" intro={<>A tab list of two to four tabs with a 1 px divider. Mirrors <FigmaLink node="683:54210">Components / Navigation → Tabs</FigmaLink> and <FigmaLink node="262:138">Tabs/Tab</FigmaLink>. Height and side padding follow density; on touch the 44 px floor wins.</>} />
      <Section title="Playground" intro="Click a tab, or Tab to the selected tab and use Left/Right (they select at once), Home and End. Tab again moves into the panel.">
        <Card className="flex flex-col gap-4" data-testid="tabs-demo">
          <Tabs value={tab} onValueChange={setTab}>
            <Tabs.List aria-label="Example tabs">
              <Tabs.Tab value="tasks" count={counts ? 5 : undefined} countLabel=", 5 open tasks">My tasks</Tabs.Tab>
              <Tabs.Tab value="updates" count={counts ? 3 : undefined} countLabel=", 3 unread">Updates</Tabs.Tab>
              <Tabs.Tab value="archive">Archive</Tabs.Tab>
            </Tabs.List>
            {['tasks', 'updates', 'archive'].map((v) => (
              <Tabs.Panel key={v} value={v} className="rounded-small p-3">
                <p className="type-body-compact text-secondary">Panel for “{v}”.</p>
              </Tabs.Panel>
            ))}
          </Tabs>
          <Toggle label="Show counts" checked={counts} onChange={setCounts} />
        </Card>
      </Section>
      <Section title="Contrast">
        <ContrastTable testId="tabs-contrast" pairs={[
          ['Unselected label', 'tab.text.default', 'color.surface.default', 4.5, '1.4.3'],
          ['Selected label', 'tab.text.selected', 'color.surface.default', 4.5, '1.4.3'],
          ['Unselected label on hover', 'tab.text.default', 'tab.background.hover', 4.5, '1.4.3'],
          ['Selected indicator', 'tab.indicator', 'color.surface.default', 3, '1.4.11'],
          ['Focus ring', 'tab.focus', 'color.surface.default', 3, '2.4.7'],
        ]} />
      </Section>
      <Section title="Tokens"><TokenTable paths={['tab.text.default', 'tab.text.selected', 'tab.indicator', 'tab.background.hover', 'tab.divider', 'tab.focus']} /></Section>
      <Section title="Usage">
        <Code>{`import { Tabs } from '@vcube/ui';

<Tabs value={tab} onValueChange={setTab}>
  <Tabs.List aria-label="Notification types">
    <Tabs.Tab value="tasks" count={5} countLabel=", 5 open tasks">My tasks</Tabs.Tab>
    <Tabs.Tab value="updates">Updates</Tabs.Tab>
  </Tabs.List>
  <Tabs.Panel value="tasks">…</Tabs.Panel>
  <Tabs.Panel value="updates">…</Tabs.Panel>
</Tabs>`}</Code>
      </Section>
      <Section title="Keyboard and accessibility">
        <Notes items={[
          'role="tablist", role="tab" with aria-selected and aria-controls, role="tabpanel" labelled by its tab.',
          'Automatic activation: Left/Right select the next tab (wrapping), Home/End jump. Only the selected tab is in the Tab sequence.',
          'Selection is shown by the 2 px underline and the text color together, never color alone. The count badge is aria-hidden; countLabel is read instead.',
        ]} />
      </Section>
    </>
  );
}
