import { useMemo, useRef, useState } from 'react';
import {
  NotificationButton,
  NotificationCenter,
  defaultNotificationTab,
  notificationButtonName,
  type NotificationListStatus,
  type NotificationTab,
  type NotificationTask,
  type NotificationUpdate,
} from '@vcube/ui';
import { Card, Code, ContrastTable, FigmaLink, MaskIcon, Notes, PageHeader, Section, Segmented, TokenTable, Toggle } from '../components';
import inventoryIcon from '../assets/inventory-2.svg';
import shippingIcon from '../assets/local-shipping.svg';
import taskAltIcon from '../assets/task-alt.svg';

/* ---------------------------------------------------------------- Notification Button */

export function NotificationButtonPage() {
  const [unread, setUnread] = useState(5);
  const [unavailable, setUnavailable] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [disabled, setDisabled] = useState(false);
  return (
    <>
      <PageHeader title="Notification Button" intro={<>The single global entry point to the Notification Center: an Icon Button with a Badge on its top-right corner. Mirrors <FigmaLink node="263:344">Component / Buttons → Notification Button</FigmaLink>.</>} />
      <Section title="Try it" intro="The number is the total of unread notifications (tasks + updates). Hover or Tab to the button to see the tooltip.">
        <div className="grid gap-6 @min-[56rem]:grid-cols-[minmax(0,1fr)_20rem] [&>*]:min-w-0">
          <Card className="flex min-h-40 flex-col items-center justify-center gap-4">
            <NotificationButton unread={unread} unavailable={unavailable} expanded={expanded} disabled={disabled} onClick={() => setExpanded((v) => !v)} data-testid="nb-demo" />
            <p className="type-meta-default text-secondary" data-testid="nb-name">Accessible name: “{notificationButtonName({ unread, unavailable })}”</p>
          </Card>
          <Card className="flex flex-col gap-3">
            <label className="flex flex-col gap-1">
              <span className="type-label-control">Unread notifications</span>
              <input type="number" min={0} value={unread} onChange={(e) => setUnread(Number(e.target.value))} className="h-9 rounded-control border border-default bg-surface px-3 type-body-compact text-primary focus-visible:focus-ring" />
            </label>
            <Toggle label="Count unavailable (dot)" checked={unavailable} onChange={setUnavailable} />
            <Toggle label="Expanded (panel open)" checked={expanded} onChange={setExpanded} />
            <Toggle label="Disabled" checked={disabled} onChange={setDisabled} />
          </Card>
        </div>
      </Section>
      <Section title="Badge rule and accessible names" intro="Decided 1–2 Dec 2026. The badge is a visual duplicate; the name carries the real number.">
        <Card className="overflow-x-auto p-0" data-testid="nb-rules">
          <table className="w-full min-w-[36rem] border-collapse text-left">
            <thead><tr className="border-b border-subtle bg-surface-subtle">{['Unread', 'Bell', 'Accessible name'].map((h) => <th key={h} scope="col" className="px-4 py-2 type-heading-group">{h}</th>)}</tr></thead>
            <tbody>
              {[
                { u: 5, label: '5', bell: 'Count “5”' },
                { u: 12, label: '12', bell: 'Count “12”' },
                { u: 128, label: '128', bell: 'Count “99+”' },
                { u: 0, label: '0', bell: 'Plain bell' },
                { u: 0, label: 'Unknown', bell: 'Dot (never a zero)', na: true },
              ].map((r) => (
                <tr key={r.label} className="border-b border-subtle last:border-0">
                  <td className="px-4 py-3 type-data-value">{r.label}</td>
                  <td className="px-4 py-3"><span className="flex items-center gap-3"><NotificationButton unread={r.u} unavailable={r.na} tooltip={false} tabIndex={-1} /> <span className="type-body-compact">{r.bell}</span></span></td>
                  <td className="px-4 py-3 type-body-compact">{notificationButtonName({ unread: r.u, unavailable: r.na })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </Section>
      <Section title="Contrast">
        <ContrastTable testId="nb-contrast" pairs={[
          ['Bell on a surface', 'icon-button.foreground.default', 'color.surface.default', 3, '1.4.11'],
          ['Bell on the expanded fill', 'notification-button.foreground.expanded', 'notification-button.background.expanded', 3, '1.4.11'],
          ['Count text on the Accent badge', 'badge.accent.text', 'badge.accent.background', 4.5, '1.4.3'],
          ['Focus ring on the expanded fill', 'button.focus.ring', 'notification-button.background.expanded', 3, '2.4.7'],
        ]} />
      </Section>
      <Section title="Tokens"><TokenTable paths={['icon-button.foreground.default', 'icon-button.background.hover', 'icon-button.background.pressed', 'notification-button.background.expanded', 'notification-button.foreground.expanded', 'badge.accent.background', 'badge.accent.text', 'badge.cutout']} /></Section>
      <Section title="Usage">
        <Code>{`import { NotificationButton } from '@vcube/ui';

<NotificationButton
  ref={bellRef}
  unread={unreadTotal}            // tasks + updates, unread only
  unavailable={countFailed}       // shows the dot, never a zero
  expanded={open}
  aria-controls="notification-center"
  onClick={() => setOpen((o) => !o)}
/>`}</Code>
      </Section>
      <Section title="Keyboard and accessibility">
        <Notes items={[
          'Native <button type="button" aria-haspopup="dialog" aria-expanded aria-controls>. Enter or Space toggles the panel.',
          'Name: “Notifications, 5 unread” (the real number above 99), “Notifications, no unread notifications”, or “Notifications, unread count unavailable”.',
          'Changing counts update the name silently; nothing is announced on open. The badge and tooltip are aria-hidden duplicates.',
          'The count badge overlaps a small arc of the focus ring at the top-right corner (as designed in Figma); the ring stays visible around the rest of the button.',
        ]} />
      </Section>
    </>
  );
}

/* ---------------------------------------------------------------- Notification Center */

const Icon = ({ src, w, h }: { src: string; w: number; h: number }) => <MaskIcon src={src} width={w * (20 / 24)} height={h * (20 / 24)} />;
const INV = <Icon src={inventoryIcon} w={20} h={20} />;
const SHIP = <Icon src={shippingIcon} w={22} h={16} />;
const DONE = <Icon src={taskAltIcon} w={20} h={20} />;

const TASKS: NotificationTask[] = [
  { id: 't1', title: 'Potential inventory shortage — Boston facility', href: '#/patterns/notifications', priority: 'critical', overdue: 'Overdue · 1 day', icon: INV, unread: true },
  { id: 't2', title: 'Approve external exchange request', href: '#/patterns/notifications', priority: 'critical', due: 'Due today', icon: SHIP, unread: true },
  { id: 't3', title: 'Review AI inventory redistribution proposal', href: '#/patterns/notifications', priority: 'high', due: 'Due tomorrow', needsDecision: true, icon: INV },
  { id: 't4', title: 'Review delayed transfer order TO-1047', href: '#/patterns/notifications', priority: 'high', due: 'Due in 2 days', icon: SHIP },
  { id: 't5', title: 'Validate inventory match', href: '#/patterns/notifications', priority: 'normal', due: 'Due in 4 days', icon: DONE },
];
const UPDATES: NotificationUpdate[] = [
  { id: 'u1', title: 'Transfer order TO-1042 approved', href: '#/patterns/notifications', timestamp: '12 minutes ago', icon: SHIP },
  { id: 'u2', title: 'Exchange EX-311 completed', href: '#/patterns/notifications', timestamp: '1 hour ago', icon: DONE },
  { id: 'u3', title: 'Stock levels refreshed for 4 facilities', href: '#/patterns/notifications', timestamp: '3 hours ago', icon: INV },
  { id: 'u4', title: 'Transfer order TO-1031 delivered', href: '#/patterns/notifications', timestamp: 'Yesterday', icon: SHIP, read: true },
];

export function NotificationCenterPage() {
  const bell = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [tasks, setTasks] = useState(TASKS);
  const [updates, setUpdates] = useState(UPDATES);
  const [tasksStatus, setTasksStatus] = useState<NotificationListStatus>('ready');
  const [updatesStatus, setUpdatesStatus] = useState<NotificationListStatus>('ready');
  const [footer, setFooter] = useState(true);
  const [onlyUpdates, setOnlyUpdates] = useState(false);
  const shownTasks = onlyUpdates ? [] : tasks;
  const unread = useMemo(() => shownTasks.filter((t) => t.unread).length + updates.filter((u) => !u.read).length, [shownTasks, updates]);
  const countKnown = tasksStatus === 'ready' && updatesStatus === 'ready';
  const [tab, setTab] = useState<NotificationTab>('tasks');
  const [log, setLog] = useState('');

  const toggle = () => {
    if (!open) setTab(defaultNotificationTab({ openTasks: shownTasks.length, unreadUpdates: updates.filter((u) => !u.read).length }));
    setOpen((o) => !o);
  };
  const reset = () => { setTasks(TASKS); setUpdates(UPDATES); setTasksStatus('ready'); setUpdatesStatus('ready'); setOnlyUpdates(false); };
  const addCritical = () => setTasks((t) => [{ id: `t${Date.now()}`, title: 'Stock-out risk — Memphis Regional DC', href: '#/patterns/notifications', priority: 'critical', due: 'Due today', icon: INV, unread: true }, ...t]);

  return (
    <>
      <PageHeader title="Notification Center" intro={<>The panel the Notification Button opens: My tasks (open work assigned to you) and Updates (events that need no action). Mirrors <FigmaLink node="268:1142">Patterns / Notifications → Notification Center</FigmaLink> and the task and update items (<FigmaLink node="267:733">267:733</FigmaLink>, <FigmaLink node="267:815">267:815</FigmaLink>).</>} />
      <Section title="Try it" intro="A product header with the bell. Open the panel, switch tabs with Left/Right, Tab through the items, Escape to close. Below 768 px it becomes a full-screen sheet.">
        <Card className="flex flex-col gap-4 p-0">
          <div className="flex items-center justify-between gap-4 rounded-t-container border-b border-subtle px-4 py-3" data-testid="nc-header">
            <span className="type-heading-group">Global Dashboard</span>
            <NotificationButton ref={bell} unread={countKnown ? unread : 0} unavailable={!countKnown} expanded={open} aria-controls="dsm-notification-center" onClick={toggle} data-testid="nc-bell" />
          </div>
          <div className="grid gap-4 px-4 pb-4 @min-[56rem]:grid-cols-2">
            <div className="flex flex-col gap-3">
              <Segmented label="My tasks" value={tasksStatus} options={[{ value: 'ready', label: 'Items' }, { value: 'loading', label: 'Loading' }, { value: 'error', label: 'Error' }, { value: 'unavailable', label: 'Unavailable' }]} onChange={setTasksStatus} labelAlways />
              <Segmented label="Updates" value={updatesStatus} options={[{ value: 'ready', label: 'Items' }, { value: 'loading', label: 'Loading' }, { value: 'error', label: 'Error' }, { value: 'unavailable', label: 'Unavailable' }]} onChange={setUpdatesStatus} labelAlways />
            </div>
            <div className="flex flex-col gap-3">
              <Toggle label="No open tasks (updates only)" checked={onlyUpdates} onChange={setOnlyUpdates} />
              <Toggle label="Show footer" checked={footer} onChange={setFooter} />
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={addCritical} data-testid="nc-add-critical" className="inline-flex min-h-10 cursor-pointer items-center rounded-control border border-default bg-surface px-3 type-label-control focus-visible:focus-ring">Add a critical task</button>
                <button type="button" onClick={reset} className="inline-flex min-h-10 cursor-pointer items-center rounded-control border border-default bg-surface px-3 type-label-control focus-visible:focus-ring">Reset demo</button>
              </div>
            </div>
          </div>
          <p className="px-4 pb-4 type-meta-default text-secondary" aria-live="polite" data-testid="nc-log">{log}</p>
        </Card>
        <NotificationCenter
          id="dsm-notification-center"
          open={open}
          onClose={() => setOpen(false)}
          anchorRef={bell}
          tab={tab}
          onTabChange={setTab}
          tasks={shownTasks}
          updates={updates}
          tasksStatus={tasksStatus}
          updatesStatus={updatesStatus}
          unread={countKnown ? unread : 0}
          onMarkAllRead={() => { setTasks((t) => t.map((x) => ({ ...x, unread: false }))); setUpdates((u) => u.map((x) => ({ ...x, read: true }))); }}
          onRetry={(which) => (which === 'tasks' ? setTasksStatus('ready') : setUpdatesStatus('ready'))}
          onSelect={(s) => {
            if (s.kind === 'task') { setTasks((t) => t.map((x) => (x.id === s.task.id ? { ...x, unread: false } : x))); setLog(`Opened task “${s.task.title}”. It stays in My tasks until it is resolved.`); }
            else { setUpdates((u) => u.map((x) => (x.id === s.update.id ? { ...x, read: true } : x))); setLog(`Opened update “${s.update.title}”.`); }
          }}
          viewAllTasksHref={footer ? '#/patterns/notifications' : undefined}
          viewAllUpdatesHref={footer ? '#/patterns/notifications' : undefined}
        />
      </Section>
      <Section title="Rules" intro="Decided by the design owner, 1–2 Dec 2026. They live in the product layer; the components only render what they are given.">
        <Notes items={[
          'The bell counts unread notifications from both tabs. Opening the panel or switching tabs marks nothing as read; opening an item marks that item read.',
          '“My tasks 5” is the persistent count of open tasks. Reading never resolves a task: it stays until it is resolved, reassigned or cancelled.',
          '“Mark all as read” clears unread on both tabs and the bell; it is disabled when nothing is unread, and announces “All notifications marked as read”.',
          'Default tab: My tasks when open tasks exist; otherwise Updates when updates are unread; otherwise My tasks (defaultNotificationTab).',
          'Loading, Error and Unavailable never show a zero. If the unread count cannot be loaded, the bell shows the dot.',
          'A new Critical task that arrives while the panel is open is announced once: “New critical task: <title>” (polite).',
          'Critical and High tasks stay here (single inbox and history). Showing Critical items in context (a Banner component) is deferred.',
        ]} />
      </Section>
      <Section title="Contrast" intro="Measured for the active theme against the panel surface and the item hover fill.">
        <ContrastTable testId="nc-contrast" pairs={[
          ['Title on the panel', 'color.text.primary', 'notification-center.background', 4.5, '1.4.3'],
          ['Meta on the panel', 'color.text.secondary', 'notification-center.background', 4.5, '1.4.3'],
          ['Meta on hover', 'color.text.secondary', 'notification-item.background.hover', 4.5, '1.4.3'],
          ['Critical label', 'color.status.danger.text', 'notification-center.background', 4.5, '1.4.3'],
          ['High label', 'color.status.warning.text', 'notification-center.background', 4.5, '1.4.3'],
          ['Overdue text', 'color.feedback.error.text', 'notification-center.background', 4.5, '1.4.3'],
          ['AI tag text', 'color.status.info.text', 'color.status.info.background', 4.5, '1.4.3'],
          ['Unread dot', 'badge.accent.background', 'notification-center.background', 3, '1.4.11'],
          ['Item focus ring', 'notification-item.focus', 'notification-center.background', 3, '2.4.7'],
          ['Unselected tab', 'tab.text.default', 'notification-center.background', 4.5, '1.4.3'],
        ]} />
      </Section>
      <Section title="Tokens"><TokenTable paths={['notification-center.background', 'notification-center.border', 'notification-center.width', 'notification-center.list.max-height', 'notification-item.background.hover', 'notification-item.focus']} /></Section>
      <Section title="Usage">
        <Code>{`import { NotificationButton, NotificationCenter, defaultNotificationTab } from '@vcube/ui';

const bell = useRef<HTMLButtonElement>(null);
<NotificationButton ref={bell} unread={unread} expanded={open} aria-controls="notification-center"
  onClick={() => { if (!open) setTab(defaultNotificationTab({ openTasks, unreadUpdates })); setOpen(!open); }} />
<NotificationCenter id="notification-center" open={open} onClose={() => setOpen(false)} anchorRef={bell}
  tab={tab} onTabChange={setTab} tasks={tasks} updates={updates} openTasks={openTasks} unread={unread}
  tasksStatus="ready" updatesStatus="ready" onMarkAllRead={markAllRead} onRetry={reload}
  onSelect={markItemRead} viewAllTasksHref="/tasks" viewAllUpdatesHref="/updates" />`}</Code>
      </Section>
      <Section title="Keyboard and accessibility">
        <Notes items={[
          'Desktop and tablet: a non-modal dialog (role="dialog", labelled by the “Notifications” heading), not an ARIA menu. On open, focus moves to the selected tab.',
          'Escape and Close return focus to the bell; a click outside closes without moving focus. Selecting an item navigates and closes the panel.',
          'Mobile (below 768 px): a full-screen modal dialog; the rest of the page is inert and Tab stays inside.',
          'Order: Mark all as read, Close, tab list, items, View all. Each item is one link inside a list item; unread items start with a hidden “Unread:”.',
          'Still to check by a person: screen-reader output (VoiceOver, NVDA), forced-colors mode, real touch devices.',
        ]} />
      </Section>
    </>
  );
}
