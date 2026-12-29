import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { portalScopeAttributes, SCOPE_ATTRIBUTES } from '../../theme/portalScope';
import { cx } from '../../utils/cx';
import { useMediaQuery } from '../LeftNavigation/useMediaQuery';
import { Snackbar, type SnackbarTone } from './Snackbar';

/*
 * Shows Snackbars one at a time, with the timing and queue rules from the Figma documentation (1418:52140, sections 6,
 * 7 and 10). Put one provider around the app and call useSnackbar().show() from event handlers.
 *
 *  - Without an action: goes away after 6 s. Hover or focus pauses it; it then stays at least 3 s more.
 *  - With an action: no timer. It stays until the action, Close, Escape, a newer action message, or the user leaves
 *    the page (call dismiss() on route changes; unmounting the provider does the same). If the action was not used,
 *    `onCommit` runs then.
 *  - One at a time: a new action message replaces the current one and commits it. A message without an action waits
 *    behind an action message: one at most, the newest wins, and it is dropped if it would show after 5 s.
 *  - Repeats of the same action combine ("3 widgets hidden"): give them the same `combine.key`.
 *  - Announced politely (role=status), or at once with `urgent` (role=alert). Focus never moves on its own. If focus
 *    was inside when the message went away, it returns to where it was, unless onAction moved it.
 *
 * Motion: slides up from below the bottom edge of the viewport (300 ms, ease-out) and leaves with the same move in
 * reverse (ease-in), like the Side panel. A message that replaces another slides in; repeats that combine only change the
 * text. It appears and goes at once when the user prefers reduced motion.
 *
 * Placement: fixed, 64 px (space/16) above the bottom edge of the viewport at every width, centered on `container` (the
 * content area). It moves up only when `bottomOffset` (a sticky bar) or the on-screen keyboard needs more room, and then
 * stays 16 px above it. Below 768 px it fills the viewport minus 32 px;
 * where that leaves 328 px or less, action messages use the stacked layout. It renders under document.body with the
 * scope attributes of the place the provider sits in. While a modal has made the page inert, messages are inert too.
 */
const DURATION_MS = 6000;
const MIN_RESUME_MS = 3000;
const QUEUE_LIMIT_MS = 5000;
const SLIDE_MS = 300;
/** Kept between the message and a sticky bar or the on-screen keyboard. */
const CLEARANCE_PX = 16;

interface SnackbarMessageBase {
  message: string;
  tone?: SnackbarTone;
  /** Announce at once (role=alert). Only for a problem the user must know about immediately. */
  urgent?: boolean;
  /** Width in px from 768 px up, 288 to 560. Default 360. */
  width?: number;
}
export type SnackbarMessage = SnackbarMessageBase &
  (
    | {
        action: { label: string; onAction: () => void };
        /** Runs when the message ends without the action being used, e.g. to make a deletion final. */
        onCommit?: () => void;
        /** Messages with the same key that arrive while one is showing become one. Its action runs all of them, newest first. */
        combine?: { key: string; message: (count: number) => string };
      }
    | { action?: undefined; onCommit?: undefined; combine?: undefined }
  );

export interface SnackbarApi {
  show: (message: SnackbarMessage) => void;
  /** Ends the current message (committing its action) and drops the waiting one. Call it when the user leaves the page. */
  dismiss: () => void;
  /** Moves focus into the current message, for a keyboard shortcut. Returns false when nothing is showing. */
  focus: () => boolean;
}

type Entry = { id: number; message: SnackbarMessage; count: number; onActions: (() => void)[]; onCommits: (() => void)[] };
type End = 'action' | 'ended';

const Ctx = createContext<SnackbarApi | null>(null);

export function useSnackbar(): SnackbarApi {
  const api = useContext(Ctx);
  if (!api) throw new Error('useSnackbar needs a SnackbarProvider above it.');
  return api;
}

export interface SnackbarProviderProps {
  children: ReactNode;
  /** The content area to center on from 768 px up, so the message never covers the navigation rail. Default: the viewport. */
  container?: RefObject<HTMLElement | null>;
  /** The height in px of a sticky action bar or bottom navigation. Bars up to 48 px already fit under the message. */
  bottomOffset?: number;
}

export function SnackbarProvider({ children, container, bottomOffset = 0 }: SnackbarProviderProps) {
  // The ref is the truth, so several calls in one event handler see each other; the state only draws it.
  const store = useRef<{ current: Entry | null; waiting: { entry: Entry; at: number } | null; nextId: number }>({ current: null, waiting: null, nextId: 1 });
  // What is drawn. A message that has ended stays, inert, while it slides out.
  const [shown, setShown] = useState<{ entry: Entry; leaving: boolean } | null>(null);
  const current = shown && !shown.leaving ? shown.entry : null;
  const draw = useCallback(() => {
    const entry = store.current.current;
    setShown((p) => (entry ? { entry, leaving: false } : p && { entry: p.entry, leaving: true }));
  }, []);
  const region = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const returnTo = useRef<Element | null>(null);

  // Focus only goes back if it is inside the message at the moment the message goes away.
  const forgetFocusUnlessInside = useCallback(() => {
    if (!region.current?.contains(document.activeElement)) returnTo.current = null;
  }, []);

  const finish = useCallback((how: End) => {
    const s = store.current;
    const ended = s.current;
    if (!ended) return;
    forgetFocusUnlessInside();
    s.current = null;
    if (how === 'action') [...ended.onActions].reverse().forEach((f) => f());
    else ended.onCommits.forEach((f) => f());
    // A handler may have shown a message of its own; that one wins.
    if (!s.current && s.waiting) {
      if (performance.now() - s.waiting.at <= QUEUE_LIMIT_MS) s.current = s.waiting.entry;
      s.waiting = null;
    }
    draw();
  }, [draw, forgetFocusUnlessInside]);

  const show = useCallback((message: SnackbarMessage) => {
    const s = store.current;
    forgetFocusUnlessInside();
    const entry: Entry = { id: s.nextId++, message, count: 1, onActions: [], onCommits: [] };
    if (message.action) {
      entry.onActions.push(message.action.onAction);
      if (message.onCommit) entry.onCommits.push(message.onCommit);
      const old = s.current;
      if (old && message.combine && old.message.combine?.key === message.combine.key) {
        entry.id = old.id; // the same message on screen, so it does not slide in again
        entry.count = old.count + 1;
        entry.onActions.unshift(...old.onActions);
        entry.onCommits.unshift(...old.onCommits);
        entry.message = { ...message, message: message.combine.message(entry.count) };
        s.current = entry;
      } else {
        s.current = entry;
        old?.onCommits.forEach((f) => f());
      }
    } else if (s.current?.message.action) {
      s.waiting = { entry, at: performance.now() };
    } else {
      s.current = entry;
      s.waiting = null;
    }
    draw();
  }, [draw, forgetFocusUnlessInside]);

  const dismiss = useCallback(() => { store.current.waiting = null; finish('ended'); }, [finish]);
  const focus = useCallback(() => {
    if (!store.current.current) return false;
    const target = region.current?.querySelector<HTMLElement>('[data-part="action"]') ?? region.current?.querySelector<HTMLElement>('[data-vc-component="snackbar"]');
    target?.focus();
    return !!target;
  }, []);
  const api = useMemo(() => ({ show, dismiss, focus }), [show, dismiss, focus]);

  // Leaving the page commits the action.
  useEffect(() => {
    const s = store.current;
    return () => { const c = s.current; s.current = null; s.waiting = null; c?.onCommits.forEach((f) => f()); };
  }, []);

  // Take the message away once it has slid out.
  const leaving = shown?.leaving ?? false;
  useEffect(() => {
    if (!leaving) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = window.setTimeout(() => setShown((p) => (p?.leaving ? null : p)), reduced ? 0 : SLIDE_MS);
    return () => window.clearTimeout(t);
  }, [leaving]);

  // Escape ends the message, unless something else used the key or a modal has made the page inert.
  useEffect(() => {
    if (!current) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || region.current?.closest('[inert]')) return;
      e.preventDefault();
      finish('ended');
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [current, finish]);

  // The focused button went away with its message, or is sliding out with it: put focus back, unless the app has moved it.
  useEffect(() => {
    const back = returnTo.current;
    const at = document.activeElement;
    const inside = region.current?.contains(at) ?? false;
    if (!back || (inside && current)) return;
    returnTo.current = null;
    if ((inside || at === document.body) && back instanceof HTMLElement && back.isConnected) back.focus();
  }, [current]);

  const scope = useScope(marker, shown !== null);
  const wide = useMediaQuery('(min-width: 768px)');
  const place = usePlacement(wide ? container : undefined, shown !== null);
  const needed = Math.max(bottomOffset, place.keyboard);
  const gap = `max(var(--vc-space-16), ${needed > 0 ? needed + CLEARANCE_PX : 0}px)`;
  const item = shown ? (
    <TimedSnackbar key={shown.entry.id} entry={shown.entry} leaving={shown.leaving} gap={gap} fill={!wide} stacked={place.width - 32 <= 328} onEnd={finish} />
  ) : null;
  const urgent = shown?.entry.message.urgent;

  return (
    <Ctx.Provider value={api}>
      {children}
      <span ref={marker} hidden />
      {scope && createPortal(
        <div data-vc-portal="snackbar" {...scope}>
          <div
            ref={region}
            data-vc-part="snackbar-region"
            className="pointer-events-none fixed z-50 px-4"
            style={{ left: place.left, right: place.right, bottom: gap }}
            onFocus={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) returnTo.current = e.relatedTarget; }}
            onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) returnTo.current = null; }}
          >
            {/* Both live regions are always in the page, because screen readers only announce changes inside one. */}
            <div role="status" aria-atomic="true" className="flex justify-center">{urgent ? null : item}</div>
            <div role="alert" aria-atomic="true" className="flex justify-center">{urgent ? item : null}</div>
          </div>
        </div>,
        document.body,
      )}
    </Ctx.Provider>
  );
}

/** One message. A new message is a new instance, so its timer starts fresh. */
function TimedSnackbar({ entry, leaving, gap, fill, stacked, onEnd }: { entry: Entry; leaving: boolean; gap: string; fill: boolean; stacked: boolean; onEnd: (how: End) => void }) {
  const { message, tone, action, width } = entry.message;
  const timed = !action;
  // The slide in: placed below the viewport first, then moved. Reading its position in between makes the browser register
  // the starting point (CSS @starting-style did not work for this in Safari's engine).
  const box = useRef<HTMLDivElement>(null);
  const [entered, setEntered] = useState(false);
  useLayoutEffect(() => { box.current?.getBoundingClientRect(); setEntered(true); }, []);
  const up = entered && !leaving;

  const timer = useRef({ id: 0, startedAt: 0, left: DURATION_MS });
  const held = useRef({ hover: false, focus: false });

  const start = useCallback((ms: number) => {
    const t = timer.current;
    window.clearTimeout(t.id);
    t.left = ms;
    t.startedAt = performance.now();
    t.id = window.setTimeout(() => onEnd('ended'), ms);
  }, [onEnd]);
  useEffect(() => {
    if (!timed) return;
    start(DURATION_MS);
    const t = timer.current;
    return () => window.clearTimeout(t.id);
  }, [timed, start]);

  const hold = (why: 'hover' | 'focus', on: boolean) => {
    if (!timed) return;
    const was = held.current.hover || held.current.focus;
    held.current[why] = on;
    const now = held.current.hover || held.current.focus;
    const t = timer.current;
    if (!was && now) { window.clearTimeout(t.id); t.left -= performance.now() - t.startedAt; }
    if (was && !now) start(Math.max(t.left, MIN_RESUME_MS));
  };

  const shared = {
    message,
    tone,
    width: fill ? ('fill' as const) : width,
    ref: box,
    'data-state': leaving ? 'closing' : 'open',
    inert: leaving,
    className: cx('pointer-events-auto transition-transform duration-300 focus-visible:focus-ring motion-reduce:transition-none', up ? 'ease-out' : 'ease-in'),
    style: { translate: up ? '0 0' : `0 calc(100% + ${gap})` },
    tabIndex: -1,
    onPointerEnter: () => hold('hover', true),
    onPointerLeave: () => hold('hover', false),
    onFocus: () => hold('focus', true),
    onBlur: () => hold('focus', false),
  };
  return action
    ? <Snackbar {...shared} layout={stacked ? 'stacked' : 'inline'} actionLabel={action.label} onAction={() => onEnd('action')} onClose={() => onEnd('ended')} />
    : <Snackbar {...shared} />;
}

/** The theme and density scope around the provider. Followed while a message shows, because it can outlast a theme change. */
function useScope(marker: RefObject<HTMLElement | null>, active: boolean) {
  const [scope, setScope] = useState<ReturnType<typeof portalScopeAttributes> | null>(null);
  useLayoutEffect(() => {
    const read = () => {
      const next = portalScopeAttributes(marker.current);
      setScope((p) => (p && SCOPE_ATTRIBUTES.every((a) => p[a] === next[a]) ? p : next));
    };
    read();
    if (!active) return;
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: [...SCOPE_ATTRIBUTES] });
    return () => mo.disconnect();
  }, [marker, active]);
  return scope;
}

/** Where the content area sits in the viewport, and how much of the bottom the on-screen keyboard covers. */
function usePlacement(container: RefObject<HTMLElement | null> | undefined, active: boolean) {
  const [place, setPlace] = useState({ left: 0, right: 0, width: Number.POSITIVE_INFINITY, keyboard: 0 });
  useLayoutEffect(() => {
    if (!active) return;
    const view = window.visualViewport;
    const measure = () => {
      const full = document.documentElement.clientWidth;
      const box = container?.current?.getBoundingClientRect();
      const left = box ? Math.max(0, box.left) : 0;
      const right = box ? Math.max(0, full - box.right) : 0;
      // Zooming in also shrinks the visual viewport; only an unzoomed page tells us about the keyboard.
      const keyboard = view && Math.abs(view.scale - 1) < 0.01 ? Math.max(0, window.innerHeight - view.height - view.offsetTop) : 0;
      setPlace((p) => (p.left === left && p.right === right && p.width === full - left - right && p.keyboard === keyboard ? p : { left, right, width: full - left - right, keyboard }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.documentElement);
    if (container?.current) ro.observe(container.current);
    window.addEventListener('resize', measure);
    view?.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); view?.removeEventListener('resize', measure); };
  }, [active, container]);
  return place;
}
