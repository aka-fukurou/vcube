import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import closeIcon from '../../assets/close.svg';
import { portalScopeAttributes } from '../../theme/portalScope';
import { cx } from '../../utils/cx';
import { Glyph } from '../../utils/Glyph';
import { IconButton } from '../IconButton/IconButton';

/*
 * Side panel (Figma "Components / Side panel → Side panel", set 1102:125): a secondary task over the page.
 *
 * The library owns the shell: the frame, its width, the Close button and three regions. The screen owns what
 * goes inside them (the three Figma slots):
 *  - header   (Panel header, fixed): normally SidePanel.Title
 *  - children (Panel content): the only part that scrolls; normally SidePanel.Body
 *  - actions  (Panel actions, pinned to the bottom): buttons, in reading order. Leave it out for no footer.
 *
 * Frame: full viewport height, flush with the right edge, square corners, color/surface/default, a 1px left
 * border and Elevation/Modal. Small 360, Medium 480 (default), Large 640. Below 768px it fills the screen.
 *
 * Behavior: a MODAL dialog with no scrim. The page stays visible, but it is inert and does not scroll. Tab stays
 * inside. Close and Escape close it; a click outside only does with `closeOnOutsideClick`. Focus moves to the
 * panel on open and back to the control that opened it on close. It slides in from the right edge, moving right to
 * left (300ms, ease-out), and closes with the same move in reverse (ease-in). It appears at once when the user
 * prefers reduced motion. Show one panel at a time.
 */

export type SidePanelSize = 'small' | 'medium' | 'large';
export type SidePanelCloseReason = 'close-button' | 'escape' | 'outside';

type SidePanelCtx = { titleId: string; registerTitle: () => () => void };
const Ctx = createContext<SidePanelCtx | null>(null);

const SLIDE_MS = 300;
const FOCUSABLE =
  'a[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), textarea:not(:disabled), summary, [tabindex]:not([tabindex="-1"])';

// Written out in full, because Tailwind can't see class names built at runtime.
const widths: Record<SidePanelSize, string> = { small: 'md:w-90', medium: 'md:w-120', large: 'md:w-160' };

export interface SidePanelProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'role'> {
  open: boolean;
  /** Called when the user asks to close. Set `open` to false in response. */
  onClose: (reason: SidePanelCloseReason) => void;
  /** Figma "Size": 360, 480 (default) or 640 px. Below 768 px every size fills the screen. */
  size?: SidePanelSize;
  /** Figma "Panel header" slot: fixed at the top. Use SidePanel.Title, which also names the dialog. */
  header?: ReactNode;
  /** Figma "Panel content" slot: scrolls when it is taller than the panel. */
  children?: ReactNode;
  /** Figma "Panel actions" slot: buttons pinned to the bottom. Omit it for no footer ("Show actions" off). */
  actions?: ReactNode;
  /** Close when the user presses outside the panel. Off by default, so typed input isn't lost by a stray click. */
  closeOnOutsideClick?: boolean;
  /** Where focus goes on open. Default: the panel itself, so its name is announced first. */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** Where focus goes on close. Default: the element that had focus when the panel opened. */
  returnFocusRef?: RefObject<HTMLElement | null>;
  /** Accessible name of the Close button. */
  closeLabel?: string;
  /** Accessible name of the content region while it scrolls. Default: the panel's own name. */
  contentLabel?: string;
}

const SidePanelRoot = forwardRef<HTMLDivElement, SidePanelProps>(function SidePanel(
  {
    open, onClose, size = 'medium', header, children, actions, closeOnOutsideClick = false, initialFocusRef, returnFocusRef,
    closeLabel = 'Close', contentLabel, id: idIn, className,
    'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledby, ...rest
  },
  ref,
) {
  const autoId = useId();
  const id = idIn ?? `${autoId}-side-panel`;
  const titleId = `${id}-title`;
  const marker = useRef<HTMLSpanElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  // Mounted by the effect below, never on the first render: the theme scope is read from the marker's place in the page.
  const [mounted, setMounted] = useState(false);
  const [scrolls, setScrolls] = useState(false);
  const [titles, setTitles] = useState(0);
  const [ctx] = useState<SidePanelCtx>(() => ({
    titleId,
    registerTitle: () => { setTitles((n) => n + 1); return () => setTitles((n) => n - 1); },
  }));
  useImperativeHandle(ref, () => panel.current as HTMLDivElement, [mounted]);

  // Handlers read the latest props, so a new onClose on each render doesn't restart the modal effect.
  const latest = useRef({ onClose, closeOnOutsideClick, initialFocusRef, returnFocusRef });
  useEffect(() => { latest.current = { onClose, closeOnOutsideClick, initialFocusRef, returnFocusRef }; });

  // Stay mounted while the panel slides out.
  useEffect(() => {
    if (open) { setMounted(true); return; }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = setTimeout(() => setMounted(false), reduced ? 0 : SLIDE_MS);
    return () => clearTimeout(t);
  }, [open]);

  // The slide in: the panel is first placed outside the right edge, then moved. Reading its position in between makes the
  // browser register the starting point, so the slide also works where CSS @starting-style doesn't.
  const [entered, setEntered] = useState(false);
  useLayoutEffect(() => {
    if (open && mounted) panel.current?.getBoundingClientRect();
    setEntered(open && mounted);
  }, [open, mounted]);

  // Modal while open: the page is inert and doesn't scroll, and focus moves in, then back out.
  const active = open && mounted;
  useEffect(() => {
    if (!active) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const others = [...document.body.children].filter((el) => el !== host.current && !el.hasAttribute('inert'));
    others.forEach((el) => el.setAttribute('inert', ''));
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    (latest.current.initialFocusRef?.current ?? panel.current)?.focus({ preventScroll: true });

    // Only the page counts as outside. Menus and lists opened from the panel are added to the body later.
    const isOutside = (t: Node) => t === document.body || t === document.documentElement || others.some((el) => el.contains(t));
    const onPointerDown = (e: PointerEvent) => {
      if (latest.current.closeOnOutsideClick && isOutside(e.target as Node)) latest.current.onClose('outside');
    };
    // A press on the blocked page would drop focus to the body. Keep it where it is in the panel.
    const onMouseDown = (e: MouseEvent) => { if (isOutside(e.target as Node)) e.preventDefault(); };
    // On the document, so the keys still work if focus is ever lost (for example, a focused button is removed).
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || !panel.current) return; // an open menu or list in the panel has already used the key
      if (e.key === 'Escape') { e.preventDefault(); latest.current.onClose('escape'); return; }
      const at = document.activeElement;
      const lost = !at || at === document.body;
      if (e.key !== 'Tab' || !(lost || panel.current.contains(at))) return;
      const list = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((n) => n.getClientRects().length > 0);
      const first = list[0], last = list[list.length - 1];
      if (!first) { e.preventDefault(); return; }
      if (e.shiftKey && (lost || at === first || at === panel.current)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (lost || at === last)) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
      others.forEach((el) => el.removeAttribute('inert'));
      document.body.style.overflow = overflow;
      const target = latest.current.returnFocusRef?.current ?? opener;
      if (target?.isConnected) target.focus({ preventScroll: true });
    };
  }, [active]);

  // A region that scrolls must be reachable with the keyboard, so it becomes a named tab stop while it overflows.
  useEffect(() => {
    const el = content.current;
    if (!mounted || !el) return;
    const measure = () => setScrolls(el.scrollHeight > el.clientHeight + 1);
    const ro = new ResizeObserver(measure);
    const watch = () => { ro.disconnect(); ro.observe(el); [...el.children].forEach((c) => ro.observe(c)); measure(); };
    const mo = new MutationObserver(watch);
    mo.observe(el, { childList: true });
    watch();
    return () => { ro.disconnect(); mo.disconnect(); };
  }, [mounted]);

  const labelledby = ariaLabelledby ?? (!ariaLabel && titles > 0 ? titleId : undefined);

  return (
    <>
      <span ref={marker} hidden />
      {mounted
        ? createPortal(
            <div ref={host} data-vc-portal="side-panel" inert={!open} {...portalScopeAttributes(marker.current)}>
              <div
                {...rest}
                ref={panel}
                id={id}
                role="dialog"
                aria-modal="true"
                aria-label={ariaLabel}
                aria-labelledby={labelledby}
                tabIndex={-1}
                data-vc-component="side-panel"
                data-size={size}
                data-state={open ? 'open' : 'closing'}
                className={cx(
                  'fixed inset-y-0 right-0 z-50 box-border flex w-full flex-col border-l border-subtle bg-surface text-primary shadow-modal outline-none',
                  'transition-transform duration-300 motion-reduce:transition-none',
                  widths[size],
                  open && entered ? 'translate-x-0 ease-out' : 'translate-x-full ease-in',
                  className,
                )}
              >
                <Ctx.Provider value={ctx}>
                  <div data-vc-part="side-panel-header" className="shrink-0">{header}</div>
                  {/* Figma: 40px, 16px from the top and right, above the header. Tab reaches it before the content. */}
                  <IconButton
                    className="absolute top-4 right-4 z-10"
                    aria-label={closeLabel}
                    icon={<Glyph src={closeIcon} width={14} height={14} size={20} />}
                    onClick={() => onClose('close-button')}
                  />
                  <div
                    ref={content}
                    data-vc-part="side-panel-content"
                    role={scrolls ? 'region' : undefined}
                    tabIndex={scrolls ? 0 : undefined}
                    aria-label={scrolls ? contentLabel ?? ariaLabel : undefined}
                    aria-labelledby={scrolls && !contentLabel ? labelledby : undefined}
                    className="min-h-0 flex-1 overflow-y-auto focus-visible:focus-ring-inset"
                  >
                    {children}
                  </div>
                  {actions ? (
                    <div data-vc-part="side-panel-actions" className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-subtle px-6 py-4">
                      {actions}
                    </div>
                  ) : null}
                </Ctx.Provider>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
});

export interface SidePanelTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  /** Figma "Description": optional supporting text under the title. */
  description?: ReactNode;
  /** Heading level. Default h2. */
  as?: 'h1' | 'h2' | 'h3';
}
/** Figma "Side panel / Title": the title names the dialog. It wraps, and keeps 64px clear on the right for Close. */
const SidePanelTitle = forwardRef<HTMLHeadingElement, SidePanelTitleProps>(function SidePanelTitle(
  { description, as: H = 'h2', className, children, ...rest },
  ref,
) {
  const ctx = useContext(Ctx);
  const register = ctx?.registerTitle;
  useEffect(() => register?.(), [register]);
  return (
    <div data-vc-part="side-panel-title" className="flex flex-col gap-1 border-b border-subtle py-5 pr-16 pl-6">
      <H {...rest} ref={ref} id={ctx?.titleId} className={cx('type-heading-section break-words text-primary', className)}>{children}</H>
      {description ? <div className="type-body-compact break-words text-secondary">{description}</div> : null}
    </div>
  );
});

/** Figma "Side panel / Body": 24px padding and a 16px gap between items. The panel's content region does the scrolling. */
const SidePanelBody = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function SidePanelBody({ className, ...rest }, ref) {
  return <div ref={ref} data-vc-part="side-panel-body" className={cx('flex flex-col gap-4 p-6', className)} {...rest} />;
});

export const SidePanel = Object.assign(SidePanelRoot, { Title: SidePanelTitle, Body: SidePanelBody });
