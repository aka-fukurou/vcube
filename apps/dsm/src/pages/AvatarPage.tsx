import { useState } from 'react';
import {
  ActionMenu, ActionMenuItem, Avatar, AvatarButton, AvatarGroup, AvatarIdentity, DataTable, MultiSelect, PersonCell, Select,
  type AvatarSize, type DataTableColumn,
} from '@vcube/ui';
import { Card, Code, ContrastTable, FigmaLink, Notes, PageHeader, Section, OptionSelect, TokenTable, Toggle } from '../components';

/** Flat illustrations, not photographs of real people (fictional demo data). */
const art = (bg: string, fg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${bg}"/><circle cx="32" cy="25" r="11" fill="${fg}"/><path d="M10 64c2-16 12-22 22-22s20 6 22 22z" fill="${fg}"/></svg>`)}`;
const IMG_A = art('#F4D6A0', '#9A4B1F');
const IMG_B = art('#BFE3D3', '#1F6B52');

const SIZES: { id: AvatarSize; px: number; label: string }[] = [
  { id: 'xs', px: 24, label: 'X-small 24' }, { id: 'sm', px: 32, label: 'Small 32' }, { id: 'md', px: 40, label: 'Medium 40' },
  { id: 'lg', px: 48, label: 'Large 48' }, { id: 'xl', px: 64, label: 'X-large 64' },
];

const PEOPLE = [
  { name: 'Priya Raman', role: 'Inventory planner', id: 'u-1001' },
  { name: 'Marcus Feld', role: 'Logistics coordinator', id: 'u-1002' },
  { name: 'Dana Okafor', role: 'Demand planner', id: 'u-1003' },
  { name: 'Tomás Alvarez', role: 'Facility manager', id: 'u-1004' },
  { name: 'Mei Lin Chen', role: 'Procurement lead', id: 'u-1005' },
  { name: 'Sam Whitaker', role: 'Carrier relations', id: 'u-1006' },
  { name: 'Ahmed Haddad', role: 'Warehouse supervisor', id: 'u-1007' },
];
/** Group members carry only what Avatar accepts: a name and a color key. Passing the whole person would put their id and role on the DOM node. */
const MEMBERS = PEOPLE.map((p) => ({ name: p.name, colorKey: p.id }));

interface Row { id: string; order: string; assignee: { name: string; role: string; ai?: boolean } | null }
const ROWS: Row[] = [
  { id: '1', order: 'TO-104721', assignee: { name: 'Priya Raman', role: 'Inventory planner' } },
  { id: '2', order: 'TO-104722', assignee: { name: 'Inventory Planning AI', role: 'AI assistant', ai: true } },
  { id: '3', order: 'TO-104723', assignee: null },
  { id: '4', order: 'TO-104724', assignee: { name: 'Maximilian Alexander von Hohenzollern-Sigmaringen', role: 'Regional logistics coordinator, Northern Europe' } },
];
const COLUMNS: DataTableColumn<Row>[] = [
  { key: 'order', header: 'Order', width: '9rem' },
  { key: 'assignee', header: 'Assigned to', cell: (r) => (r.assignee ? <PersonCell name={r.assignee.name} secondary={r.assignee.role} ai={r.assignee.ai} /> : <span className="text-secondary">—</span>) },
];

function Playground() {
  const [size, setSize] = useState<AvatarSize>('lg');
  const [content, setContent] = useState<'image' | 'initials' | 'icon' | 'ai'>('initials');
  const [tint, setTint] = useState(false);
  const [name, setName] = useState('Priya Raman');
  return (
    <div className="grid gap-6 @min-[56rem]:grid-cols-[minmax(0,1fr)_20rem] [&>*]:min-w-0">
      <Card className="flex min-h-40 items-center justify-center">
        <Avatar
          data-testid="avatar-demo"
          size={size}
          name={name}
          src={content === 'image' ? IMG_A : undefined}
          identity={content === 'ai' ? 'ai' : 'person'}
          {...(content === 'icon' ? { initials: '', name: undefined, label: 'User' } : {})}
          identityColor={tint ? 'auto' : 'none'}
          colorKey="u-1001"
        />
      </Card>
      <Card className="flex flex-col gap-3">
        <OptionSelect label="Size" value={size} options={SIZES.map((s) => ({ value: s.id, label: String(s.px) }))} onChange={setSize} />
        <OptionSelect label="Content" value={content} options={[{ value: 'initials', label: 'Initials' }, { value: 'image', label: 'Image' }, { value: 'icon', label: 'Icon' }, { value: 'ai', label: 'AI' }]} onChange={setContent} />
        <label className="flex flex-col gap-1">
          <span className="type-label-control">Name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} className="h-9 rounded-control border border-default bg-surface px-3 type-body-compact text-primary focus-visible:focus-ring" />
        </label>
        <Toggle label="Tint initials (several people)" checked={tint} onChange={setTint} />
      </Card>
    </div>
  );
}

function AccountMenuDemo() {
  const [last, setLast] = useState('');
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-end gap-2 rounded-container bg-canvas p-3" data-testid="avatar-header">
        <ActionMenu
          label="Account menu"
          identity={{ name: 'Priya Raman', secondary: 'Supply Chain Planner' }}
          trigger={(p) => <AvatarButton {...p} data-testid="avatar-button-demo" name="Priya Raman" role="Supply Chain Planner" expanded={p['aria-expanded']} />}
        >
          <ActionMenuItem onSelect={() => setLast('Profile opened')}>Profile</ActionMenuItem>
          <ActionMenuItem onSelect={() => setLast('Preferences opened')}>Preferences</ActionMenuItem>
          <ActionMenuItem onSelect={() => setLast('Signed out')}>Sign out</ActionMenuItem>
        </ActionMenu>
      </div>
      <p className="type-meta-default text-secondary" aria-live="polite" data-testid="avatar-menu-status">{last || 'Open the account menu, then choose an item.'}</p>
    </div>
  );
}

function PickerDemo() {
  const [one, setOne] = useState('u-1001');
  const [many, setMany] = useState<string[]>(['u-1002']);
  const options = PEOPLE.map((p) => ({ value: p.id, label: p.name, avatar: {} }));
  return (
    <div className="grid gap-4 @min-[48rem]:grid-cols-2 [&>*]:min-w-0">
      <Select label="Assign to" popup="custom" options={options} value={one} onValueChange={setOne} />
      <MultiSelect label="Participants" options={options} value={many} onValueChange={setMany} />
    </div>
  );
}

export function AvatarPage() {
  return (
    <>
      <PageHeader title="Avatar" intro={<>A round identity mark for a person or an AI agent, with a group, a user-info lockup and an account button. Mirrors <FigmaLink node="840:45">Components / Avatar</FigmaLink> and the Avatar Button on <FigmaLink node="844:1691">Components / Buttons</FigmaLink>; documentation in <FigmaLink node="859:33530">Documentation / Standard / Avatar</FigmaLink>. Exports <code>Avatar</code>, <code>AvatarGroup</code>, <code>AvatarIdentity</code>, <code>AvatarButton</code> and <code>PersonCell</code> from <code>@vcube/ui</code>.</>} />

      <Section title="Playground" intro="The avatar is not interactive. Change the name to see initials derive and the fit rule shorten them at the smaller sizes.">
        <Playground />
      </Section>

      <Section title="Sizes" intro="24, 32, 40, 48 and 64. Density never changes them. 32 is the default (header, lists, chat); 24 is for tables, select options, activity and groups.">
        <Card className="flex flex-wrap items-end gap-6" data-testid="avatar-sizes">
          {SIZES.map((s) => (
            <div key={s.id} className="flex flex-col items-center gap-2">
              <Avatar name="Priya Raman" size={s.id} />
              <span className="type-meta-default text-secondary">{s.label}</span>
            </div>
          ))}
        </Card>
      </Section>

      <Section title="Content and fallback" intro="Image, then initials, then the person icon. While an image loads, or if it fails, the initials show at once. AI is icon-only: it never has a face, photo or initials.">
        <Card className="flex flex-wrap items-center gap-6" data-testid="avatar-content">
          <figure className="flex flex-col items-center gap-2"><Avatar name="Priya Raman" size="lg" src={IMG_A} /><figcaption className="type-meta-default text-secondary">Image</figcaption></figure>
          <figure className="flex flex-col items-center gap-2"><Avatar name="Priya Raman" size="lg" src="/no-such-image.png" /><figcaption className="type-meta-default text-secondary">Image fails → initials</figcaption></figure>
          <figure className="flex flex-col items-center gap-2"><Avatar name="Priya Raman" size="lg" /><figcaption className="type-meta-default text-secondary">Initials</figcaption></figure>
          <figure className="flex flex-col items-center gap-2"><Avatar size="lg" label="User" /><figcaption className="type-meta-default text-secondary">No name → icon</figcaption></figure>
          <figure className="flex flex-col items-center gap-2"><Avatar size="lg" identity="ai" name="Inventory Planning AI" /><figcaption className="type-meta-default text-secondary">AI</figcaption></figure>
        </Card>
      </Section>

      <Section title="Color" intro="Neutral for a single person (header, table, menus). Tinted initials only where several people appear together (chat, participants, activity, groups, selection). The tint comes from a stable key (a user ID), is the same in both brands, and never means status, role or team.">
        <Card className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-4" data-testid="avatar-tints">
            {PEOPLE.slice(0, 6).map((p) => <Avatar key={p.id} name={p.name} colorKey={p.id} identityColor="auto" size="lg" />)}
            <Avatar name="Neutral" initials="NE" size="lg" />
          </div>
        </Card>
      </Section>

      <Section title="Initials" intro="First letter of the first and last word. One character for Han, Kana, Hangul and Thai names. At 24 px the initials shorten to one character when wider than 20 px, at 32 px when wider than 26 px; larger sizes never shorten. The rule measures the rendered text.">
        <Card className="flex flex-wrap items-center gap-4" data-testid="avatar-initials">
          <Avatar name="Priya Raman" size="xs" /><Avatar name="Wen Wang" size="xs" /><Avatar name="Wim Wouters" size="xs" /><Avatar name="Madonna" size="xs" />
          <Avatar name="Wim Wouters" size="sm" /><Avatar name="Wim Wouters" size="md" />
          <Avatar name="陈明" size="md" /><Avatar name="山田 太郎" size="md" /><Avatar name="김민수" size="md" /><Avatar name="Émile Zola" size="md" /><Avatar name="Ana María de la Cruz" size="md" /><Avatar name="12345" size="md" label="User" />
        </Card>
      </Section>

      <Section title="Avatar Group" intro="Up to 4 slots including “+N”. Members tint because several people are together. The group has one accessible name; show the names elsewhere.">
        <Card className="flex flex-col gap-4" data-testid="avatar-groups">
          {(['xs', 'sm', 'md'] as const).map((s) => (
            <div key={s} className="flex flex-wrap items-center gap-8">
              <AvatarGroup size={s} label="3 participants" items={MEMBERS.slice(0, 3)} data-testid={`avatar-group-${s}-3`} />
              <AvatarGroup size={s} label="4 participants" items={MEMBERS.slice(0, 4)} data-testid={`avatar-group-${s}-4`} />
              <AvatarGroup size={s} label="7 participants" items={MEMBERS} total={7} data-testid={`avatar-group-${s}-7`} />
              <AvatarGroup size={s} label="120 participants" items={MEMBERS.slice(0, 4)} total={120} data-testid={`avatar-group-${s}-120`} />
            </div>
          ))}
        </Card>
      </Section>

      <Section title="Avatar with user info" intro="Small, Medium and Large. The AI label is mandatory for every AI agent: the icon alone is never the identifier.">
        <Card className="flex flex-wrap items-start gap-8" data-testid="avatar-identity">
          <AvatarIdentity size="sm" name="Priya Raman" />
          <AvatarIdentity size="md" name="Priya Raman" secondary="Inventory planner" />
          <AvatarIdentity size="lg" name="Priya Raman" secondary="Inventory planner" avatar={{ src: IMG_B }} />
          <AvatarIdentity size="md" name="Inventory Planning AI" secondary="AI assistant" ai />
        </Card>
      </Section>

      <Section title="Avatar Button and account menu" intro={<>The account control in the global header. Its own page, <a className="rounded-small text-link underline underline-offset-2 focus-visible:focus-ring" href="#/buttons/avatar-button">Avatar Button</a>, has the states, tokens and contrast. At least 44 × 44. Above 1024 px it shows the name and role; below, only the avatar. It opens an Action Menu surface with an identity header.</>}>
        <Card><AccountMenuDemo /></Card>
        <Card className="flex flex-wrap items-center gap-6" data-testid="avatar-button-layouts">
          <AvatarButton name="Priya Raman" showName={false} expanded={false} />
          <AvatarButton name="Priya Raman" role="Supply Chain Planner" showName expanded={false} />
          <AvatarButton name="Priya Raman" role="Supply Chain Planner" showName expanded />
        </Card>
      </Section>

      <Section title="Person cell in a table" intro="X-small Neutral avatar with the name and an optional line. It fills the cell and wraps; nothing is truncated. “—” for an unassigned row.">
        <DataTable data-testid="avatar-table" caption="Open transfer orders" columns={COLUMNS} rows={ROWS} getRowKey={(r) => r.id} />
      </Section>

      <Section title="User pickers" intro="Select (custom popup) and Multi-select options can show an X-small avatar before the name. A native select cannot draw it, so use the custom popup for user pickers.">
        <Card><PickerDemo /></Card>
      </Section>

      <Section title="Contrast" intro="Measured for the active theme. Initials and the AI label need 4.5:1, the AI icon and focus ring 3:1. The neutral disc against its surface is about 1.2:1; it is decorative, the initials or icon carry identity (accepted at Gate 5).">
        <ContrastTable testId="avatar-contrast" pairs={[
          ['Neutral initials on the disc', 'color.text.secondary', 'color.surface.subtle', 4.5, '1.4.3'],
          ['Teal initials', 'color.identity.teal.text', 'color.identity.teal.background', 4.5, '1.4.3'],
          ['Violet initials', 'color.identity.violet.text', 'color.identity.violet.background', 4.5, '1.4.3'],
          ['Magenta initials', 'color.identity.magenta.text', 'color.identity.magenta.background', 4.5, '1.4.3'],
          ['Forest initials', 'color.identity.forest.text', 'color.identity.forest.background', 4.5, '1.4.3'],
          ['AI icon on the info tint', 'color.status.info.icon', 'color.status.info.background', 3, '1.4.11'],
          ['AI label text', 'color.status.info.text', 'color.status.info.background', 4.5, '1.4.3'],
          ['Name on the hover fill', 'color.text.primary', 'color.surface.subtle', 4.5, '1.4.3'],
          ['Focus ring on the page', 'button.focus.ring', 'color.surface.default', 3, '2.4.7 / 1.4.11'],
        ]} />
      </Section>

      <Section title="Tokens"><TokenTable paths={['color.identity.teal.background', 'color.identity.teal.text', 'color.identity.violet.background', 'color.identity.violet.text', 'color.identity.magenta.background', 'color.identity.magenta.text', 'color.identity.forest.background', 'color.identity.forest.text', 'color.surface.subtle', 'color.text.secondary', 'color.status.info.background', 'notification-button.background.expanded']} /></Section>

      <Section title="Usage">
        <Code>{`import { Avatar, AvatarGroup, AvatarIdentity, AvatarButton, PersonCell, ActionMenu } from '@vcube/ui';

<Avatar name="Priya Raman" />                                  // Neutral initials "PR", 32 px
<Avatar name="Priya Raman" src={url} size="lg" />              // image → initials → icon
<Avatar identity="ai" name="Inventory Planning AI" />          // icon-only AI avatar
<AvatarGroup label="5 participants" items={people} total={5} />   // tinted, max 4 slots incl. "+N"
<AvatarIdentity name="Priya Raman" secondary="Inventory planner" />
<AvatarIdentity name="Inventory Planning AI" ai />             // mandatory "AI" text label

<ActionMenu
  label="Account menu"
  identity={{ name: 'Priya Raman', secondary: 'Supply Chain Planner' }}
  trigger={(p) => <AvatarButton {...p} name="Priya Raman" role="Supply Chain Planner" expanded={p['aria-expanded']} />}
>
  <ActionMenuItem onSelect={signOut}>Sign out</ActionMenuItem>
</ActionMenu>

// DataTable: { key: 'assignee', header: 'Assigned to', cell: (r) => <PersonCell name={r.name} secondary={r.role} /> }
// Select (custom popup) and MultiSelect: options={[{ value, label, avatar: {} }]}`}</Code>
      </Section>

      <Section title="Keyboard and accessibility">
        <Notes items={[
          'An avatar next to a visible name is decorative (aria-hidden). Standalone it is role="img" named by the person’s name. AI is named by its text, never by colour or icon alone.',
          'Avatar Button is a native button named “Account menu, <name>” with aria-haspopup="menu" and aria-expanded. It is at least 44 × 44. Enter, Space and Down open the menu; Escape closes it and returns focus to the button.',
          'A group exposes one name (role="group", aria-label); its members are decorative and not focusable.',
          'The identity header in the account menu is not an item: arrow keys move between items only.',
          'Tints are decorative and never carry meaning. Forced colours: each disc gets a border.',
          'Still to check by a person: screen-reader output (VoiceOver, NVDA), forced-colors mode, right-to-left mirroring of the group, 200% text resize and reduced motion. These are open (decision AV-053).',
        ]} />
      </Section>
    </>
  );
}
