import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';

/** Moves farther than this (more than two rail items) slide only the last step, so the tab never streaks. */
const FAR = 136;
const SHORT = 24;

const ms = (v: string) => (v.trim().endsWith('ms') ? parseFloat(v) : parseFloat(v) * 1000) || 0;

/**
 * Places one selection shape behind the current item of `box` (the descendant with data-current) and moves it
 * when another item becomes current. Only DOM styles change, so nothing re-renders. Changes of layout (resize,
 * density, the Show pages row) reposition it at once. `parts` are the elements that make up the shape.
 */
export function useSharedTab(box: RefObject<HTMLElement | null>, parts: RefObject<HTMLElement | null>[]) {
  const last = useRef<{ item: Element; y: number; h: number } | null>(null);
  const running = useRef<Animation[]>([]);

  const place = () => {
    const root = box.current;
    if (!root) return;
    const item = root.querySelector<HTMLElement>('li[data-current]');
    const next = item && item.offsetHeight ? { item, y: item.offsetTop, h: item.offsetHeight } : null;
    const from = last.current;
    if (next && from && next.item === from.item && next.y === from.y && next.h === from.h) return;
    last.current = next;
    running.current.forEach((a) => a.cancel());
    running.current = [];
    // The first placement hands the fill from the item to the shared shape. It looks the same, so nothing fades.
    if (next && !from) root.setAttribute('data-ln-first', '');
    root.toggleAttribute('data-ln-tab', !!next);
    if (next && !from) {
      void getComputedStyle(next.item.firstElementChild ?? next.item).backgroundColor; // apply it before transitions return
      root.removeAttribute('data-ln-first');
    }
    const moved = !!next && !!from && next.item !== from.item;
    const far = moved && Math.abs(next!.y - from!.y) > FAR;
    parts.forEach(({ current: el }) => {
      if (!el) return;
      el.style.visibility = next ? 'visible' : '';
      if (!next) return;
      el.toggleAttribute('data-ln-animate', moved && !far);
      el.style.height = `${next.h}px`;
      el.style.transform = `translateY(${next.y}px)`;
      const duration = far ? ms(getComputedStyle(el).getPropertyValue('--ln-tab')) : 0;
      if (duration && typeof el.animate === 'function') {
        const start = next.y - Math.sign(next.y - from!.y) * SHORT;
        running.current.push(
          el.animate(
            [{ transform: `translateY(${start}px)`, opacity: 0 }, { transform: `translateY(${next.y}px)`, opacity: 1 }],
            { duration, easing: getComputedStyle(el).getPropertyValue('--ease-out') || 'ease-out' },
          ),
        );
      }
    });
  };

  const latest = useRef(place);
  latest.current = place;
  useLayoutEffect(() => { latest.current(); });
  useEffect(() => {
    if (!box.current || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => latest.current());
    observer.observe(box.current);
    return () => observer.disconnect();
  }, [box]);
}
