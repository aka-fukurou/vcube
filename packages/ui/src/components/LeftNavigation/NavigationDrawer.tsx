import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import closeIcon from '../../assets/close.svg';
import { portalScopeAttributes } from '../../theme/portalScope';
import { Glyph } from '../../utils/Glyph';
import { IconButton } from '../IconButton/IconButton';
import type { LeftNavDestination, LeftNavigationText } from './LeftNavigation';
import { DrawerRow, PageItem } from './LeftNavigationItems';
import { PoweredBy } from './PoweredBy';
import { useMediaQuery } from './useMediaQuery';

/*
 * Navigation drawer (Figma validation board V4, "Mobile 375 · drawer open"): below 768 px only.
 * A MODAL dialog, 320 px wide (never wider than the viewport), from the left edge, over a scrim
 * (color/text/primary at 40 %). The rest of the page is inert and does not scroll; Tab stays inside.
 * Escape, the Close button, the scrim and following a link close it; focus returns to the Menu Button.
 * The current destination starts expanded. If the viewport grows to 768 px or more, the drawer closes.
 * Motion, like the Side panel: slides in from the left (300ms, ease-out) over a fading scrim and leaves the same
 * way (ease-in). With reduced motion it appears and goes at once.
 */

export interface NavigationDrawerProps {
  open: boolean;
  onClose: () => void;
  returnFocusRef?: RefObject<HTMLElement | null>;
  destinations: LeftNavDestination[];
  currentDestinationId?: string;
  currentPageId?: string;
  logo?: ReactNode;
  poweredBy?: boolean;
  onNavigate?: (event: MouseEvent<HTMLAnchorElement>, target: { destinationId: string; pageId?: string; href: string }) => void;
  text: Required<LeftNavigationText>;
  id?: string;
}

const MOBILE_QUERY = '(max-width: 47.99rem)';
const SLIDE_MS = 300;
const FOCUSABLE = 'a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])';

export function NavigationDrawer(props: NavigationDrawerProps) {
  const { open, onClose, returnFocusRef, destinations, currentDestinationId, currentPageId, logo, poweredBy = true, onNavigate, text, id: idIn } = props;
  const autoId = useId();
  const id = idIn ?? `${autoId}-drawer`;
  const mobile = useMediaQuery(MOBILE_QUERY);
  const marker = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(currentDestinationId ? [currentDestinationId] : []));
  const visible = open && mobile;
  const [mounted, setMounted] = useState(visible);
  const [entered, setEntered] = useState(false);

  // Each opening starts with the current destination expanded, before the drawer is first drawn.
  if (visible && !mounted) {
    setMounted(true);
    setExpanded(new Set(currentDestinationId ? [currentDestinationId] : []));
  }

  // Stay mounted while the drawer slides out.
  useEffect(() => {
    if (visible || !mounted) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = setTimeout(() => setMounted(false), reduced ? 0 : SLIDE_MS);
    return () => clearTimeout(t);
  }, [visible, mounted]);

  // The slide in: place the drawer off the edge, read its position, then move it (as the Side panel does).
  useLayoutEffect(() => {
    if (visible && mounted) panel.current?.getBoundingClientRect();
    setEntered(visible && mounted);
  }, [visible, mounted]);

  const close = (returnFocus = true) => {
    onClose();
    if (returnFocus) requestAnimationFrame(() => returnFocusRef?.current?.focus());
  };

  // A new current destination while open expands it.
  useEffect(() => {
    if (open) setExpanded(new Set(currentDestinationId ? [currentDestinationId] : []));
  }, [currentDestinationId]);

  // Growing past the mobile range closes the drawer (the docked rail takes over).
  useEffect(() => {
    if (open && !mobile) onClose();
  }, [open, mobile, onClose]);

  // Modal: everything else is inert, the page does not scroll, focus moves inside.
  useEffect(() => {
    if (!visible) return;
    const host = panel.current?.closest('[data-vc-portal="navigation-drawer"]');
    const others = [...document.body.children].filter((el) => el !== host && !el.hasAttribute('inert'));
    others.forEach((el) => el.setAttribute('inert', ''));
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const raf = requestAnimationFrame(() => {
      const target = panel.current?.querySelector<HTMLElement>('[aria-current="page"]') ?? panel.current?.querySelector<HTMLElement>('[data-vc-component="left-nav-drawer-row"]');
      target?.focus({ preventScroll: true });
    });
    return () => {
      cancelAnimationFrame(raf);
      others.forEach((el) => el.removeAttribute('inert'));
      document.body.style.overflow = overflow;
    };
  }, [visible]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
    if (e.key !== 'Tab' || !panel.current) return;
    const list = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((n) => n.offsetParent !== null);
    if (!list.length) return;
    const first = list[0], last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  const toggle = (destinationId: string) =>
    setExpanded((s) => {
      const n = new Set(s);
      if (n.has(destinationId)) n.delete(destinationId); else n.add(destinationId);
      return n;
    });

  const row = (d: LeftNavDestination) => {
    const isCurrent = d.id === currentDestinationId;
    if (!d.pages?.length) {
      return (
        <li key={d.id}>
          <DrawerRow
            href={d.href}
            icon={d.icon}
            label={d.label}
            current={isCurrent}
            onClick={(e) => { onNavigate?.(e, { destinationId: d.id, href: d.href }); close(false); }}
          />
        </li>
      );
    }
    const isOpen = expanded.has(d.id);
    const listId = `${id}-${d.id}-pages`;
    return (
      <li key={d.id}>
        <DrawerRow icon={d.icon} label={d.label} current={isCurrent} currentLabel={text.currentSection} expanded={isOpen} aria-controls={listId} onClick={() => toggle(d.id)} />
        <div className="vc-ln-disclose" data-open={isOpen} inert={!isOpen}>
          <div className="min-h-0 overflow-hidden">
          <ul id={listId} aria-label={text.pages(d.label)} className="m-0 flex list-none flex-col gap-1 p-0 pt-1">
          {d.pages.map((p) => (
            <PageItem
              key={p.id}
              href={p.href}
              label={p.label}
              count={p.count}
              countLabel={p.countLabel}
              current={isCurrent && p.id === currentPageId}
              onClick={(e) => { onNavigate?.(e, { destinationId: d.id, pageId: p.id, href: p.href }); close(false); }}
            />
          ))}
          </ul>
          </div>
        </div>
      </li>
    );
  };

  const start = destinations.filter((d) => d.group !== 'end');
  const end = destinations.filter((d) => d.group === 'end');

  return (
    <>
      <span ref={marker} hidden />
      {mounted && mobile
        ? createPortal(
            <div data-vc-portal="navigation-drawer" inert={!visible} {...portalScopeAttributes(marker.current)}>
              <div
                aria-hidden
                className={`fixed inset-0 z-40 bg-[var(--vc-color-text-primary)] transition-opacity duration-300 motion-reduce:transition-none ${entered ? 'opacity-40 ease-out' : 'opacity-0 ease-in'}`}
                onClick={() => close()}
              />
              <div
                ref={panel}
                id={id}
                role="dialog"
                aria-modal="true"
                aria-label={text.drawer}
                data-vc-component="left-nav-drawer"
                data-state={visible ? 'open' : 'closing'}
                onKeyDown={onKeyDown}
                className={`fixed inset-y-0 left-0 z-50 flex w-80 max-w-full flex-col gap-1 overflow-y-auto rounded-r-large bg-surface px-2 pt-2 pb-3 shadow-modal transition-transform duration-300 motion-reduce:transition-none ${entered ? 'translate-x-0 ease-out' : '-translate-x-full ease-in'}`}
              >
                <div className="flex h-25 shrink-0 items-center gap-2">
                  <div className="flex min-w-0 flex-1 items-center">{logo}</div>
                  <IconButton aria-label={text.closeMenu} icon={<Glyph src={closeIcon} width={14} height={14} />} onClick={() => close()} />
                </div>
                <nav aria-label={text.navigation} className="flex flex-1 flex-col gap-1">
                  <ul className="m-0 flex list-none flex-col gap-1 p-0">{start.map(row)}</ul>
                  <div className="flex-1" />
                  {end.length ? <ul className="m-0 flex list-none flex-col gap-1 p-0">{end.map(row)}</ul> : null}
                </nav>
                {poweredBy ? <PoweredBy label={text.poweredBy} /> : null}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
