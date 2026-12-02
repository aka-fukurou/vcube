import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import closeIcon from '../../assets/close.svg';
import { portalScopeAttributes } from '../../theme/portalScope';
import { cx } from '../../utils/cx';
import { Glyph } from '../../utils/Glyph';
import { Button } from '../Button/Button';
import { Card } from '../Card/Card';
import { IconButton } from '../IconButton/IconButton';
import { Tabs } from '../Tabs/Tabs';
import { TextButton } from '../TextButton/TextButton';
import {
  NotificationTaskItem,
  NotificationUpdateItem,
  type NotificationItemText,
  type NotificationTask,
  type NotificationUpdate,
} from './NotificationItems';

/*
 * Notification Center (Figma "Patterns / Notifications", set 268:1142), opened by the Notification Button.
 *
 * Structure: header (Large title "Notifications" + "Mark all as read" + Close), Tabs (My tasks, Updates), a
 * scrollable list (max height notification-center/list/max-height) and an optional footer link (View all …).
 * Surface: notification-center/background, 1 px notification-center/border, radius/container, Elevation/Overlay,
 * width notification-center/width.
 *
 * Desktop and tablet (from 768 px): a NON-MODAL dialog anchored below the button, trailing edges aligned, 16 px
 * inside the viewport. Focus moves to the selected tab on open; Escape and Close return focus to the button; a click
 * outside closes without moving focus. Not an ARIA menu.
 * Mobile (below 768 px): a full-screen MODAL dialog; the rest of the page is inert and focus stays inside.
 *
 * Rules (decided 1–2 Dec 2026), owned by the product layer and only rendered here:
 *  - The bell counts unread notifications. The My tasks tab counts OPEN tasks and is persistent.
 *  - Opening the panel or switching tabs marks nothing as read. "Mark all as read" clears unread on both tabs but
 *    never resolves a task. It is disabled when nothing is unread.
 *  - Loading, Error and Unavailable never show a zero count.
 *  - A new Critical task that arrives while the panel is open is announced once (polite): "New critical task: <title>".
 */

export type NotificationTab = 'tasks' | 'updates';
export type NotificationListStatus = 'ready' | 'loading' | 'error' | 'unavailable';

/** Figma rule for the tab that opens first. */
export function defaultNotificationTab({ openTasks, unreadUpdates }: { openTasks: number; unreadUpdates: number }): NotificationTab {
  if (openTasks > 0) return 'tasks';
  if (unreadUpdates > 0) return 'updates';
  return 'tasks';
}

export interface NotificationCenterText extends NotificationItemText {
  title?: string;
  markAllRead?: string;
  markedAllRead?: string;
  close?: string;
  tasksTab?: string;
  updatesTab?: string;
  /** Read after the tab name, e.g. (5) => ", 5 open tasks". */
  tasksCount?: (n: number) => string;
  updatesCount?: (n: number) => string;
  viewAllTasks?: string;
  viewAllUpdates?: string;
  newCriticalTask?: (title: string) => string;
  tryAgain?: string;
  tasks?: Partial<Record<'empty' | 'loading' | 'error' | 'unavailable', [string, string?]>>;
  updates?: Partial<Record<'empty' | 'loading' | 'error' | 'unavailable', [string, string?]>>;
}

const TEXT = {
  title: 'Notifications',
  markAllRead: 'Mark all as read',
  markedAllRead: 'All notifications marked as read',
  close: 'Close notifications',
  tasksTab: 'My tasks',
  updatesTab: 'Updates',
  tasksCount: (n: number) => `, ${n} open ${n === 1 ? 'task' : 'tasks'}`,
  updatesCount: (n: number) => `, ${n} unread`,
  viewAllTasks: 'View all tasks',
  viewAllUpdates: 'View all updates',
  newCriticalTask: (title: string) => `New critical task: ${title}`,
  tryAgain: 'Try again',
  tasks: {
    empty: ["You're all caught up.", 'You have no outstanding tasks requiring your attention.'],
    loading: ['Loading tasks…'],
    error: ["We couldn't load your tasks.", 'Check your connection, then try again. Your task count stays hidden until it loads.'],
    unavailable: ['Task information is unavailable.', 'We can’t confirm your tasks right now. Nothing has been resolved; the count is not shown until we can.'],
  },
  updates: {
    empty: ['No updates yet.', 'Updates about your orders, exchanges and inventory will appear here.'],
    loading: ['Loading updates…'],
    error: ["We couldn't load your updates.", 'Check your connection, then try again.'],
    unavailable: ['Update information is unavailable.', 'We can’t load updates right now. Nothing has been marked as read.'],
  },
} satisfies NotificationCenterText;

export interface NotificationCenterProps {
  open: boolean;
  /** Called when the panel should close. Escape and Close also return focus to the anchor (handled here). */
  onClose: (reason: 'escape' | 'close-button' | 'outside' | 'select') => void;
  /** The Notification Button. The panel is anchored to it and focus returns to it. */
  anchorRef: RefObject<HTMLElement | null>;
  tab: NotificationTab;
  onTabChange: (tab: NotificationTab) => void;
  tasks: NotificationTask[];
  updates: NotificationUpdate[];
  tasksStatus?: NotificationListStatus;
  updatesStatus?: NotificationListStatus;
  /** Open tasks for the My tasks tab (persistent; not the unread count). Defaults to tasks.length. */
  openTasks?: number;
  /** Total unread across both tabs (the bell number). 0 disables "Mark all as read". */
  unread: number;
  onMarkAllRead: () => void;
  onRetry?: (tab: NotificationTab) => void;
  /** Called when an item is chosen (before navigation). The panel then closes. */
  onSelect?: (item: { kind: 'task'; task: NotificationTask } | { kind: 'update'; update: NotificationUpdate }) => void;
  /** Footer links. Omit both (or set showFooter false) to hide the footer (Figma "Show footer"). */
  viewAllTasksHref?: string;
  viewAllUpdatesHref?: string;
  showFooter?: boolean;
  /** Copy overrides for translation. */
  text?: NotificationCenterText;
  /** id for aria-controls on the Notification Button. */
  id?: string;
}

const MOBILE_QUERY = '(max-width: 47.99rem)'; // below the 768 px Tablet breakpoint
const GAP = 8;
const MARGIN = 16;

function useMediaQuery(query: string) {
  const get = () => typeof window !== 'undefined' && window.matchMedia(query).matches;
  const [match, setMatch] = useState(get);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return match;
}

const FOCUSABLE = 'a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"]), input:not(:disabled), select:not(:disabled), textarea:not(:disabled)';

export function NotificationCenter(props: NotificationCenterProps) {
  const {
    open, onClose, anchorRef, tab, onTabChange, tasks, updates,
    tasksStatus = 'ready', updatesStatus = 'ready', openTasks = tasks.length, unread,
    onMarkAllRead, onRetry, onSelect, viewAllTasksHref, viewAllUpdatesHref, showFooter = true, text: textIn, id: idIn,
  } = props;
  const text = { ...TEXT, ...textIn, tasks: { ...TEXT.tasks, ...textIn?.tasks }, updates: { ...TEXT.updates, ...textIn?.updates } };
  const autoId = useId();
  const id = idIn ?? `${autoId}-notification-center`;
  const titleId = `${id}-title`;
  const mobile = useMediaQuery(MOBILE_QUERY);
  const panel = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState<{ top: number; right: number; maxList: number } | null>(null);
  const [live, setLive] = useState('');

  const unreadUpdates = updates.filter((u) => !u.read).length;
  const markAllDisabled = unread <= 0;

  const close = useCallback((reason: Parameters<NotificationCenterProps['onClose']>[0]) => {
    onClose(reason);
    // After the panel unmounts (and, on mobile, the page is no longer inert), put focus back on the bell.
    if (reason === 'escape' || reason === 'close-button') requestAnimationFrame(() => anchorRef.current?.focus());
  }, [onClose, anchorRef]);

  /* Position (desktop/tablet): below the button, trailing edges aligned, inside the viewport. */
  const reposition = useCallback(() => {
    const a = anchorRef.current;
    if (!a || mobile) { setPos(null); return; }
    const r = a.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const top = r.bottom + GAP;
    const right = Math.max(MARGIN, vw - r.right);
    // The list may not push the panel past the bottom of the viewport.
    const chrome = panel.current ? panel.current.offsetHeight - (panel.current.querySelector<HTMLElement>('[data-vc-part="notification-list"]')?.offsetHeight ?? 0) : 200;
    const maxList = Math.max(120, window.innerHeight - top - MARGIN - chrome);
    setPos((p) => (p && p.top === top && p.right === right && p.maxList === maxList ? p : { top, right, maxList }));
  }, [anchorRef, mobile]);

  useLayoutEffect(() => { if (open) reposition(); else setPos(null); }, [open, reposition, tab, tasks.length, updates.length, tasksStatus, updatesStatus]);

  useEffect(() => {
    if (!open) return;
    window.addEventListener('resize', reposition);
    window.addEventListener('scroll', reposition, true);
    return () => { window.removeEventListener('resize', reposition); window.removeEventListener('scroll', reposition, true); };
  }, [open, reposition]);

  /* On open: focus the selected tab. */
  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus());
    return () => cancelAnimationFrame(raf);
  }, [open]);

  /* Escape closes; outside click closes (desktop) without moving focus. */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      e.preventDefault();
      close('escape');
    };
    const onPointer = (e: PointerEvent) => {
      const n = e.target as Node;
      if (panel.current?.contains(n) || anchorRef.current?.contains(n)) return;
      close('outside');
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onPointer); };
  }, [open, close, anchorRef]);

  /* Mobile: modal. Everything else is inert, page scroll is locked, focus stays inside. */
  useEffect(() => {
    if (!open || !mobile) return;
    const host = panel.current?.closest('[data-vc-portal="notification-center"]');
    const others = [...document.body.children].filter((el) => el !== host && !el.hasAttribute('inert'));
    others.forEach((el) => el.setAttribute('inert', ''));
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { others.forEach((el) => el.removeAttribute('inert')); document.body.style.overflow = overflow; };
  }, [open, mobile]);

  const onPanelKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!mobile || e.key !== 'Tab' || !panel.current) return;
    const list = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((n) => n.offsetParent !== null);
    if (!list.length) return;
    const first = list[0], last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  /* Announce new Critical tasks once while the panel is open (decided 2 Dec 2026). */
  const seen = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (!open) { seen.current = null; return; }
    if (tasksStatus !== 'ready') return;
    if (!seen.current) { seen.current = new Set(tasks.map((t) => t.id)); return; }
    const fresh = tasks.filter((t) => !seen.current!.has(t.id));
    fresh.forEach((t) => seen.current!.add(t.id));
    const critical = fresh.filter((t) => t.priority === 'critical');
    if (critical.length) setLive(critical.map((t) => text.newCriticalTask(t.title)).join('. '));
  }, [open, tasks, tasksStatus, text]);
  useEffect(() => { if (!open) setLive(''); }, [open]);

  const markAll = () => {
    onMarkAllRead();
    setLive(text.markedAllRead);
    // The control becomes disabled; keep focus inside the panel on the selected tab.
    requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus());
  };

  if (!open) return null;

  const showTasksCount = tasksStatus === 'ready' && openTasks > 0;
  const showUpdatesCount = updatesStatus === 'ready' && unreadUpdates > 0;

  const stateBlock = (which: NotificationTab, status: Exclude<NotificationListStatus, 'ready'> | 'empty') => {
    const [title, body] = (which === 'tasks' ? text.tasks : text.updates)[status] ?? [];
    return (
      <div
        data-vc-part="notification-state"
        data-state={status}
        role={status === 'loading' ? 'status' : undefined}
        className="flex flex-col items-start gap-1 px-[var(--vc-density-control-padding-x-sm)] py-[var(--vc-density-card-padding)]"
      >
        <p className={cx(status === 'loading' ? 'type-body-compact text-secondary' : 'type-heading-group text-primary')}>{title}</p>
        {body ? <p className="type-body-compact text-secondary">{body}</p> : null}
        {status === 'error' && onRetry ? (
          <Button variant="secondary" size="small" className="mt-2" onClick={() => onRetry(which)}>{text.tryAgain}</Button>
        ) : null}
      </div>
    );
  };

  const listFor = (which: NotificationTab) => {
    const status = which === 'tasks' ? tasksStatus : updatesStatus;
    if (status !== 'ready') return stateBlock(which, status);
    if (which === 'tasks' && !tasks.length) return stateBlock('tasks', 'empty');
    if (which === 'updates' && !updates.length) return stateBlock('updates', 'empty');
    return (
      <ul className="flex flex-col gap-2">
        {which === 'tasks'
          ? tasks.map((t) => (
              <li key={t.id}>
                <NotificationTaskItem task={t} text={text} onClick={() => { onSelect?.({ kind: 'task', task: t }); close('select'); }} />
              </li>
            ))
          : updates.map((u) => (
              <li key={u.id}>
                <NotificationUpdateItem update={u} text={text} onClick={() => { onSelect?.({ kind: 'update', update: u }); close('select'); }} />
              </li>
            ))}
      </ul>
    );
  };

  const footerHref = tab === 'tasks' ? viewAllTasksHref : viewAllUpdatesHref;
  const footerLabel = tab === 'tasks' ? text.viewAllTasks : text.viewAllUpdates;
  const scope = portalScopeAttributes(anchorRef.current);

  return createPortal(
    <div data-vc-portal="notification-center" {...scope}>
      <div
        ref={panel}
        id={id}
        role="dialog"
        aria-modal={mobile || undefined}
        aria-labelledby={titleId}
        data-vc-component="notification-center"
        data-layout={mobile ? 'sheet' : 'popover'}
        onKeyDown={onPanelKeyDown}
        style={mobile ? undefined : { top: pos?.top ?? 0, right: pos?.right ?? MARGIN, visibility: pos ? 'visible' : 'hidden' }}
        className={cx(
          'fixed z-50 flex flex-col bg-notification-center text-primary',
          mobile
            ? 'inset-0'
            : 'box-border w-[min(var(--vc-notification-center-width),calc(100vw-2rem))] rounded-container border border-notification-center shadow-overlay',
        )}
      >
        <Card.Header>
          <Card.Title as="h2" size="lg" id={titleId}>{text.title}</Card.Title>
          <Card.HeaderActions className="items-center">
            <TextButton size="small" disabled={markAllDisabled} onClick={markAll}>{text.markAllRead}</TextButton>
            <IconButton aria-label={text.close} icon={<Glyph src={closeIcon} width={14} height={14} size={20} />} onClick={() => close('close-button')} />
          </Card.HeaderActions>
        </Card.Header>
        <Tabs value={tab} onValueChange={(v) => onTabChange(v as NotificationTab)}>
          <div className="px-[var(--vc-density-card-padding)] pt-2">
            <Tabs.List aria-label={text.title}>
              <Tabs.Tab value="tasks" count={showTasksCount ? openTasks : undefined} countLabel={text.tasksCount(openTasks)}>{text.tasksTab}</Tabs.Tab>
              <Tabs.Tab value="updates" count={showUpdatesCount ? unreadUpdates : undefined} countLabel={text.updatesCount(unreadUpdates)}>{text.updatesTab}</Tabs.Tab>
            </Tabs.List>
          </div>
          {(['tasks', 'updates'] as const).map((which) => (
            <Tabs.Panel
              key={which}
              value={which}
              tabIndex={-1}
              data-vc-part="notification-list"
              aria-busy={(which === 'tasks' ? tasksStatus : updatesStatus) === 'loading' || undefined}
              style={mobile ? undefined : { maxHeight: pos ? `min(var(--vc-notification-center-list-max-height), ${pos.maxList}px)` : 'var(--vc-notification-center-list-max-height)' }}
              className={cx('overflow-y-auto overscroll-contain px-1 py-2', mobile && 'min-h-0 flex-1')}
            >
              {listFor(which)}
            </Tabs.Panel>
          ))}
        </Tabs>
        {showFooter && footerHref ? (
          <Card.Footer className={mobile ? 'mt-auto' : undefined}>
            <a href={footerHref} onClick={() => close('select')} className="inline-flex min-h-[max(var(--vc-button-size-small-min-height),var(--vc-input-target-min-size))] items-center rounded-button px-1 type-label-control text-text-button no-underline hover:type-label-control-underline focus-visible:focus-ring">
              {footerLabel}
            </a>
          </Card.Footer>
        ) : null}
        <div role="status" aria-live="polite" className="sr-only">{live}</div>
      </div>
    </div>,
    document.body,
  );
}

export type NotificationCenterSelection = Parameters<NonNullable<NotificationCenterProps['onSelect']>>[0];
