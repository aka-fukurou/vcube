import {
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
  type Ref,
} from 'react';
import { createPortal } from 'react-dom';
import { portalScopeAttributes } from '../../theme/portalScope';

/*
 * Tooltip (Figma "Components / Indicators → Tooltip", 260:70): a short supplementary label shown on hover and on
 * keyboard focus of an icon-only control. Body/Compact on tooltip/background, radius/small, 4 × 8 padding,
 * max width 240 px.
 *
 * WCAG 1.4.13 (content on hover or focus):
 *  - dismissible: Escape hides it without moving focus
 *  - hoverable: the pointer can move onto the tooltip without it disappearing
 *  - persistent: it stays while the trigger is hovered or focused
 *
 * It repeats the control's accessible name, so by default it is hidden from assistive technology (`announce="none"`)
 * and never replaces aria-label. Use `announce="description"` for extra text that is not in the name; the trigger
 * then gets aria-describedby. Never put interactive content in a tooltip.
 */
export interface TooltipProps {
  /** The tooltip text. Keep it short. */
  content: string;
  /** One focusable element (an Icon Button or a button). Its ref and event handlers are preserved. */
  children: ReactElement;
  /** "none" (default): a visual duplicate of the name. "description": exposed as the trigger's description. */
  announce?: 'none' | 'description';
  /** Hover delay before showing, in ms. Keyboard focus shows it at once. Default 500. */
  delay?: number;
  /** Hide the tooltip (for example while a panel the trigger opened is showing). */
  disabled?: boolean;
}

const GAP = 8;
const MARGIN = 8;

type TriggerProps = {
  ref?: Ref<HTMLElement>;
  onPointerEnter?: (e: ReactPointerEvent<HTMLElement>) => void;
  onPointerLeave?: (e: ReactPointerEvent<HTMLElement>) => void;
  onFocus?: (e: FocusEvent<HTMLElement>) => void;
  onBlur?: (e: FocusEvent<HTMLElement>) => void;
  'aria-describedby'?: string;
};

export function Tooltip({ content, children, announce = 'none', delay = 500, disabled = false }: TooltipProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const tip = useRef<HTMLDivElement | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const hovering = useRef({ trigger: false, tip: false });
  const focused = useRef(false);

  const clear = () => window.clearTimeout(timer.current);
  const show = useCallback((wait: number) => {
    clear();
    if (wait <= 0) setOpen(true);
    else timer.current = window.setTimeout(() => setOpen(true), wait);
  }, []);
  const maybeHide = useCallback(() => {
    clear();
    // Leave a moment so the pointer can travel from the trigger onto the tooltip (hoverable).
    timer.current = window.setTimeout(() => {
      if (!hovering.current.trigger && !hovering.current.tip && !focused.current) setOpen(false);
    }, 100);
  }, []);

  useEffect(() => () => clear(), []);
  useEffect(() => { if (disabled) setOpen(false); }, [disabled]);

  // Escape dismisses from anywhere while it is showing (focus stays where it is).
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); } };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [open]);

  // Centered below the trigger; above when there is no room; kept inside the viewport.
  useLayoutEffect(() => {
    if (!open) { setPos(null); return; }
    const t = trigger.current, p = tip.current;
    if (!t || !p) return;
    const r = t.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const below = r.bottom + GAP;
    const top = below + p.offsetHeight + MARGIN > window.innerHeight && r.top - GAP - p.offsetHeight > MARGIN ? r.top - GAP - p.offsetHeight : below;
    const left = Math.min(Math.max(r.left + r.width / 2 - p.offsetWidth / 2, MARGIN), vw - MARGIN - p.offsetWidth);
    setPos({ left, top });
  }, [open, content]);

  if (!isValidElement<TriggerProps>(children)) return children;
  const child = children as ReactElement<TriggerProps> & { ref?: Ref<HTMLElement> };
  const own = child.props;
  const childRef = (child.props as { ref?: Ref<HTMLElement> }).ref ?? child.ref;

  const setRef = (node: HTMLElement | null) => {
    trigger.current = node;
    if (typeof childRef === 'function') childRef(node);
    else if (childRef && typeof childRef === 'object') (childRef as { current: HTMLElement | null }).current = node;
  };

  const tooltipId = `${id}-tooltip`;
  const visible = open && !disabled;

  return (
    <>
      {cloneElement(child, {
        ref: setRef,
        onPointerEnter: (e) => { own.onPointerEnter?.(e); hovering.current.trigger = true; if (e.pointerType === 'mouse') show(delay); },
        onPointerLeave: (e) => { own.onPointerLeave?.(e); hovering.current.trigger = false; maybeHide(); },
        onFocus: (e) => {
          own.onFocus?.(e);
          focused.current = true;
          // Show for keyboard focus only (focus-visible), not when a click focuses the button.
          if (e.currentTarget.matches(':focus-visible')) show(0);
        },
        onBlur: (e) => { own.onBlur?.(e); focused.current = false; hovering.current.tip = false; clear(); setOpen(false); },
        'aria-describedby': announce === 'description' && visible ? [own['aria-describedby'], tooltipId].filter(Boolean).join(' ') : own['aria-describedby'],
      })}
      {visible
        ? createPortal(
            <div
              ref={tip}
              id={tooltipId}
              role={announce === 'description' ? 'tooltip' : undefined}
              aria-hidden={announce === 'none' ? true : undefined}
              data-vc-component="tooltip"
              {...portalScopeAttributes(trigger.current)}
              onPointerEnter={() => { hovering.current.tip = true; clear(); }}
              onPointerLeave={() => { hovering.current.tip = false; maybeHide(); }}
              style={{ position: 'fixed', left: pos?.left ?? 0, top: pos?.top ?? 0, visibility: pos ? 'visible' : 'hidden' }}
              className="z-50 max-w-60 [overflow-wrap:anywhere] rounded-small bg-tooltip px-2 py-1 type-body-compact text-tooltip forced-colors:border forced-colors:border-[CanvasText]"
            >
              {content}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
