import { useState } from 'react';
import { ActionMenu, ActionMenuItem, AvatarButton } from '@vcube/ui';
import { Card, Code, ContrastTable, FigmaLink, Notes, OptionSelect, PageHeader, Section, SpecTable, TokenTable, Toggle } from '../components';

type Layout = 'avatar-only' | 'avatar-and-name';

function ButtonPlayground() {
  const [layout, setLayout] = useState<Layout>('avatar-and-name');
  const [expanded, setExpanded] = useState(false);
  const [role, setRole] = useState(true);
  return (
    <div className="grid gap-4 @min-[48rem]:grid-cols-[minmax(0,1fr)_18rem] [&>*]:min-w-0">
      <Card className="flex min-h-40 items-center justify-center">
        <AvatarButton
          data-testid="avatar-button-playground"
          name="Priya Raman"
          role={role ? 'Supply Chain Planner' : undefined}
          showName={layout === 'avatar-and-name'}
          expanded={expanded}
          onClick={() => setExpanded((e) => !e)}
        />
      </Card>
      <Card className="flex flex-col gap-3">
        <OptionSelect<Layout> label="Layout" value={layout} options={[{ value: 'avatar-only', label: 'Avatar only' }, { value: 'avatar-and-name', label: 'Avatar and name' }]} onChange={setLayout} />
        <Toggle label="Expanded (menu open)" checked={expanded} onChange={setExpanded} />
        <Toggle label="Show role" checked={role} onChange={setRole} />
      </Card>
    </div>
  );
}

function AccountMenuDemo() {
  const [last, setLast] = useState('');
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-end gap-2 rounded-container bg-canvas p-3">
        <ActionMenu
          label="Account menu"
          identity={{ name: 'Priya Raman', secondary: 'Supply Chain Planner' }}
          trigger={(p) => <AvatarButton {...p} data-testid="avatar-button-menu-demo" name="Priya Raman" role="Supply Chain Planner" expanded={p['aria-expanded']} />}
        >
          <ActionMenuItem onSelect={() => setLast('Profile opened')}>Profile</ActionMenuItem>
          <ActionMenuItem onSelect={() => setLast('Preferences opened')}>Preferences</ActionMenuItem>
          <ActionMenuItem onSelect={() => setLast('Signed out')}>Sign out</ActionMenuItem>
        </ActionMenu>
      </div>
      <p className="type-meta-default text-secondary" aria-live="polite">{last || 'Open the account menu, then choose an item.'}</p>
    </div>
  );
}

const CONTRAST: [string, string, string, number, string][] = [
  ['Name, Hover and Pressed', 'color.text.primary', 'color.surface.subtle', 4.5, 'WCAG 1.4.3'],
  ['Role, Hover and Pressed', 'color.text.secondary', 'color.surface.subtle', 4.5, 'WCAG 1.4.3'],
  ['Name, Expanded', 'color.text.primary', 'color.surface.selected', 4.5, 'WCAG 1.4.3'],
  ['Role, Expanded', 'color.text.secondary', 'color.surface.selected', 4.5, 'WCAG 1.4.3'],
  ['Pressed border', 'color.border.strong', 'color.surface.subtle', 3, 'WCAG 1.4.11'],
  ['Focus ring', 'color.focus.ring', 'color.surface.default', 3, 'WCAG 1.4.11'],
];

export function AvatarButtonPage() {
  return (
    <>
      <PageHeader title="Avatar Button" intro={<>The control in the application header that opens the account menu: an Avatar, optionally with the name and role, and a chevron. It is the only interactive use of an Avatar. Mirrors <FigmaLink node="1329:40137">Components / Buttons → Avatar Button Component</FigmaLink> and the component set <FigmaLink node="844:1691">Avatar Button</FigmaLink>. The Avatar itself is on the <a className="rounded-small text-link underline underline-offset-2 focus-visible:focus-ring" href="#/avatar/avatar">Avatar page</a>.</>} />

      <Section title="Playground" intro="Change the layout, the expanded state and the role. Press the button to toggle Expanded; Tab to see the focus ring; hover and press for the surface changes.">
        <ButtonPlayground />
      </Section>

      <Section title="In the account menu" intro="In the global header the button opens an Action Menu with an identity header. The menu takes the button through the trigger render prop, so the button receives its expanded state from the menu. Escape closes the menu and returns focus to the button.">
        <Card><AccountMenuDemo /></Card>
      </Section>

      <Section title="Anatomy" intro="Four parts, numbered as in Figma.">
        <SpecTable
          head={['Part', 'What it is']}
          rows={[
            ['1 Avatar', 'Small (32 px), Neutral, decorative. It is never the only carrier of the name.'],
            ['2 Name and role', 'Heading/Group for the name and Meta/Default for the role. The role is optional and only in the Avatar and name layout.'],
            ['3 Chevron', '20 px. Shows that a menu opens.'],
            ['4 Container', 'A pill, at least 44 px high.'],
          ]}
        />
      </Section>

      <Section title="Variants and states" intro="Layout is Avatar only or Avatar and name. Expanded is False or True. Expanded is independent of the interaction state.">
        <SpecTable
          testId="avatar-button-variants"
          head={['Property', 'Values', 'Notes']}
          rows={[
            ['Layout', 'Avatar only · Avatar and name', 'Avatar only drops the name, role and chevron and is 44 × 44. Avatar and name is used from 1024 px; Avatar only below it. The Avatar stays Small (32 px) in both.'],
            ['Expanded', 'False · True', 'True while the account menu is open. Brand-tinted fill, the same as Notification Button Expanded.'],
            ['State', 'Default · Hover · Pressed · Focus visible', 'Hover and Pressed use neutral surface tokens; Pressed adds a 1 px strong border. The focus ring is drawn outside the pill. There is no Disabled state: the account menu is always available.'],
          ]}
        />
        <Card className="flex flex-wrap items-center gap-6" data-testid="avatar-button-layouts-page">
          <AvatarButton name="Priya Raman" showName={false} expanded={false} />
          <AvatarButton name="Priya Raman" role="Supply Chain Planner" showName expanded={false} />
          <AvatarButton name="Priya Raman" role="Supply Chain Planner" showName expanded />
        </Card>
        <p className="type-meta-default text-secondary">Avatar only · Avatar and name · Avatar and name, Expanded.</p>
      </Section>

      <Section title="Properties and specifications" intro="From the Figma component set. Token values are provisional.">
        <SpecTable
          head={['Property', 'Value']}
          rows={[
            ['Touch target', 'At least 44 × 44 at every layout; pill shape.'],
            ['Composition', 'A nested Avatar (Small 32 px, Neutral) with the name, role and chevron.'],
            ['Name and role', 'Text properties; the role is optional.'],
            ['Accessible name', 'Text annotation; default “Account menu, Paul Smith” in Figma, built from the label prop and the person’s name in code.'],
            ['Hover and Pressed fill', 'surface/subtle, plus border/strong on Pressed.'],
            ['Expanded fill', 'notification-button/background/expanded.'],
          ]}
        />
      </Section>

      <Section title="Usage guidelines">
        <Notes items={[
          <>Use one Avatar Button in the global header to open the account menu. Place it with the other global actions, for example next to Notification Button.</>,
          <>Show Avatar and name from 1024 px, matching the Left Navigation breakpoints, and Avatar only below it. The accessible name is the same in both.</>,
          <>Always use the Neutral Avatar of one person: no tinted initials, no AI avatar, no group.</>,
          <>Do not use it to switch organizations or to pick a person. Use a Select with avatars for that.</>,
          <>Everywhere else an avatar is decorative or sits inside another control, such as a Select option or a table cell.</>,
        ]} />
      </Section>

      <Section title="Contrast" intro="Measured for the active theme. Text needs 4.5:1 (WCAG 1.4.3); the pressed border and the focus ring need 3:1 (1.4.11).">
        <ContrastTable pairs={CONTRAST} testId="avatar-button-contrast" />
      </Section>

      <Section title="Tokens" intro="Semantic tokens the button uses. It has no component tokens of its own in code; the expanded fill is the Notification Button token.">
        <TokenTable paths={['notification-button.background.expanded', 'color.surface.subtle', 'color.border.strong', 'color.text.primary', 'color.text.secondary', 'color.focus.ring', 'input.target.min-size']} />
      </Section>

      <Section title="Usage">
        <Code>{`import { ActionMenu, ActionMenuItem, AvatarButton } from '@vcube/ui';

<ActionMenu
  label="Account menu"
  identity={{ name: 'Priya Raman', secondary: 'Supply Chain Planner' }}
  trigger={(p) => <AvatarButton {...p} name="Priya Raman" role="Supply Chain Planner" expanded={p['aria-expanded']} />}
>
  <ActionMenuItem onSelect={openProfile}>Profile</ActionMenuItem>
  <ActionMenuItem onSelect={signOut}>Sign out</ActionMenuItem>
</ActionMenu>

// Avatar only at every width:
<AvatarButton name="Priya Raman" showName={false} expanded={false} />`}</Code>
      </Section>

      <Section title="Keyboard and accessibility">
        <Notes items={[
          <>It renders a <code>button</code> with <code>aria-haspopup="menu"</code>, <code>aria-expanded</code> and an <code>aria-label</code> of “Account menu, Priya Raman”. The name is the <code>label</code> prop (default “Account menu”) plus the person’s name, so it is the same when the visible name is hidden below 1024 px.</>,
          <>The Avatar, name, role and chevron are not announced twice: the Avatar is decorative and the visible name is already part of the accessible name. Never let the Avatar image or initials carry the name alone.</>,
          <>Focus visible uses <code>focus-visible:focus-ring</code>, an outline with an offset that survives forced-colors mode, drawn outside the pill. The target is at least 44 × 44 at every layout, including Avatar only.</>,
          <>It opens the account menu from the keyboard and the pointer. Escape closes the menu and returns focus to the button. Arrow keys, Home and End follow the Action Menu page. The identity header in the menu is not a menu item.</>,
          <>Not yet verified with a person: screen-reader output (VoiceOver, NVDA), forced colors, 200% text size and reduced motion.</>,
        ]} />
      </Section>

      <Section title="Open design questions">
        <Notes items={[
          <>AV-059: the Action Menu <code>trigger</code> render prop that lets this button open the menu was approved on 17 Dec 2026. Real touch devices are still open (AV-053).</>,
          <>There is no Disabled state, by design: the account menu is always available.</>,
        ]} />
      </Section>
    </>
  );
}
