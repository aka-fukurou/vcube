import { useCallback, useEffect, useLayoutEffect, useState, type RefObject } from 'react';

export type Placement = 'below' | 'above';
export interface AnchoredPosition { left: number; top: number; width?: number; placement: Placement }

const GAP = 4; // trigger-to-popup gap in the Figma frames
const MARGIN = 16; // keep this far inside the viewport

/**
 * Positions a portaled, fixed popup against its trigger (Figma "Open below" / "Open above").
 *  - opens below; flips above when the popup does not fit below and there is more room above
 *  - if neither side fits, uses the side with more room (the popup scrolls inside)
 *  - `align: 'end'` lines up trailing edges (Action Menu); `matchWidth` sets the popup width to the trigger's
 *  - stays 16px inside the viewport and follows resize and scroll
 */
export function useAnchoredPosition(
  open: boolean,
  trigger: RefObject<HTMLElement | null>,
  popup: RefObject<HTMLElement | null>,
  { align = 'start', matchWidth = false, deps = [] }: { align?: 'start' | 'end'; matchWidth?: boolean; deps?: unknown[] } = {},
) {
  const [pos, setPos] = useState<AnchoredPosition | null>(null);

  const reposition = useCallback(() => {
    const t = trigger.current;
    const p = popup.current;
    if (!t || !p) return;
    const r = t.getBoundingClientRect();
    const pw = matchWidth ? r.width : p.offsetWidth;
    const ph = p.offsetHeight;
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const below = vh - r.bottom - GAP - MARGIN;
    const above = r.top - GAP - MARGIN;
    const placement: Placement = ph > below && above > below ? 'above' : 'below';
    const top = placement === 'below' ? r.bottom + GAP : r.top - GAP - ph;
    const raw = align === 'end' ? r.right - pw : r.left;
    const left = Math.min(Math.max(raw, MARGIN), Math.max(vw - MARGIN - pw, MARGIN));
    const width = matchWidth ? r.width : undefined;
    setPos((c) => (c && c.left === left && c.top === top && c.placement === placement && c.width === width ? c : { left, top, width, placement }));
  }, [trigger, popup, align, matchWidth]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { if (!open) { setPos(null); return; } reposition(); }, [open, reposition, ...deps]);

  useEffect(() => {
    if (!open) return;
    window.addEventListener('resize', reposition);
    window.addEventListener('scroll', reposition, true);
    return () => { window.removeEventListener('resize', reposition); window.removeEventListener('scroll', reposition, true); };
  }, [open, reposition]);

  return { pos, reposition };
}
