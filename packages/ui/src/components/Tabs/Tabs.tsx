import {
  createContext,
  forwardRef,
  useContext,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react';
import { cx } from '../../utils/cx';
import { Badge, type BadgeAppearance } from '../Badge/Badge';

/*
 * Tabs (Figma "Components / Navigation → Tabs" 262:139 and "Tabs/Tab" 262:138).
 *
 *  - Tabs.List: role="tablist" with a 1 px tab/divider underneath. Two to four tabs.
 *  - Tabs.Tab: role="tab". Selected = primary text + a 2 px tab/indicator underline (never color alone).
 *    Hover fills tab/background/hover; keyboard focus draws a 2 px inset ring (tab/focus).
 *    Height density/control/height/md (touch floor 44 px wins), side padding density/control/padding-x/sm.
 *    Optional count badge (Neutral) for counts that belong to the tab, e.g. "My tasks 5". The badge is hidden from
 *    assistive technology; `countLabel` (default ", <count>") is read after the tab name instead.
 *  - Tabs.Panel: role="tabpanel", labelled by its tab, focusable when it has no focusable content of its own.
 *
 * Keyboard (WAI-ARIA tabs, automatic activation): Left/Right move and select (wrapping), Home/End jump to the first
 * and last tab. Only the selected tab is in the Tab sequence; Tab moves into the active panel.
 */

interface TabsCtx {
  value: string;
  select: (v: string) => void;
  idFor: (kind: 'tab' | 'panel', v: string) => string;
}
const Ctx = createContext<TabsCtx | null>(null);
const useTabs = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('Tabs parts must be inside <Tabs>');
  return c;
};

export interface TabsProps {
  /** Selected tab (controlled). */
  value?: string;
  /** Initially selected tab (uncontrolled). */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  children: ReactNode;
}

function TabsRoot({ value, defaultValue = '', onValueChange, children }: TabsProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  const select = (v: string) => {
    if (value === undefined) setInner(v);
    if (v !== current) onValueChange?.(v);
  };
  const safe = (v: string) => v.replace(/[^A-Za-z0-9_-]/g, '_');
  const idFor = (kind: 'tab' | 'panel', v: string) => `${id}-${kind}-${safe(v)}`;
  return <Ctx.Provider value={{ value: current, select, idFor }}>{children}</Ctx.Provider>;
}

export interface TabsListProps extends HTMLAttributes<HTMLDivElement> {
  /** The tab list needs a name when the page has more than one, e.g. "Notification types". */
  'aria-label'?: string;
}

const TabsList = forwardRef<HTMLDivElement, TabsListProps>(function TabsList({ className, onKeyDown, ...rest }, ref) {
  const { select } = useTabs();
  const list = useRef<HTMLDivElement | null>(null);
  const handleKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    const tabs = list.current ? [...list.current.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)')] : [];
    const i = tabs.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const next = { ArrowRight: rtl ? i - 1 : i + 1, ArrowLeft: rtl ? i + 1 : i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const target = tabs[(next + tabs.length) % tabs.length];
    target.focus();
    select(target.dataset.value ?? '');
  };
  return (
    <div
      ref={(n) => { list.current = n; if (typeof ref === 'function') ref(n); else if (ref) ref.current = n; }}
      role="tablist"
      aria-orientation="horizontal"
      data-vc-component="tabs"
      onKeyDown={handleKey}
      className={cx('flex min-w-0 items-end border-b border-[var(--vc-tab-divider)]', className)}
      {...rest}
    />
  );
});

export interface TabProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'value'> {
  value: string;
  /** Figma "Show count": a count that belongs to this tab (for example open tasks). Omit to hide the badge. */
  count?: number;
  /** Badge appearance. Default neutral. */
  countAppearance?: BadgeAppearance;
  /** Read after the tab name instead of the visual badge, e.g. ", 5 open tasks". Default ", <count>". */
  countLabel?: string;
}

const Tab = forwardRef<HTMLButtonElement, TabProps>(function Tab({ value, count, countAppearance = 'neutral', countLabel, className, children, onClick, ...rest }, ref) {
  const ctx = useTabs();
  const selected = ctx.value === value;
  return (
    <button
      ref={ref}
      type="button"
      role="tab"
      id={ctx.idFor('tab', value)}
      aria-selected={selected}
      aria-controls={ctx.idFor('panel', value)}
      tabIndex={selected ? 0 : -1}
      data-value={value}
      data-vc-component="tab"
      onClick={(e) => { onClick?.(e); ctx.select(value); }}
      className={cx('group/tab flex shrink-0 cursor-pointer flex-col items-stretch outline-none select-none disabled:cursor-not-allowed', className)}
      {...rest}
    >
      <span
        className={cx(
          'flex min-h-[max(var(--vc-density-control-height-md),var(--vc-input-target-min-size))] items-center justify-center gap-2 rounded-small px-[var(--vc-density-control-padding-x-sm)]',
          'type-label-control transition-[background-color] duration-100 group-hover/tab:bg-tab-hover',
          'group-focus-visible/tab:focus-ring-inset group-focus-visible/tab:outline-tab',
          selected ? 'text-tab-selected' : 'text-tab',
        )}
      >
        <span>{children}</span>
        {count !== undefined ? (
          <>
            <Badge type="count" appearance={countAppearance} count={count} />
            <span className="sr-only">{countLabel ?? `, ${count}`}</span>
          </>
        ) : null}
      </span>
      {/* Indicator: 2 px (border-width/strong) in tab/indicator when selected; transparent otherwise so heights match. */}
      <span
        aria-hidden
        className={cx(
          'block h-[var(--vc-border-width-strong)] w-full',
          selected ? 'bg-[var(--vc-tab-indicator)] forced-colors:bg-[Highlight]' : 'bg-transparent',
        )}
      />
    </button>
  );
});

export interface TabsPanelProps extends HTMLAttributes<HTMLDivElement> {
  value: string;
  /** Keep the panel mounted while hidden (default false: only the active panel renders). */
  keepMounted?: boolean;
}

const TabsPanel = forwardRef<HTMLDivElement, TabsPanelProps>(function TabsPanel({ value, keepMounted = false, className, ...rest }, ref) {
  const ctx = useTabs();
  const active = ctx.value === value;
  if (!active && !keepMounted) return null;
  return (
    <div
      ref={ref}
      role="tabpanel"
      id={ctx.idFor('panel', value)}
      aria-labelledby={ctx.idFor('tab', value)}
      hidden={!active}
      tabIndex={0}
      data-vc-component="tab-panel"
      className={cx('focus-visible:focus-ring-inset', className)}
      {...rest}
    />
  );
});

/** Tabs with its parts: Tabs.List, Tabs.Tab, Tabs.Panel. */
export const Tabs = Object.assign(TabsRoot, { List: TabsList, Tab, Panel: TabsPanel });
