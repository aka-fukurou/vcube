import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode, type RefObject } from 'react';
import chevronLeft from '../../assets/chevron-left.svg';
import chevronRight from '../../assets/chevron-right.svg';
import { cx } from '../../utils/cx';
import { Glyph } from '../../utils/Glyph';
import { IconButton } from '../IconButton/IconButton';
import { InverseCorner, PageItem, RailItem } from './LeftNavigationItems';
import { NavigationDrawer } from './NavigationDrawer';
import { PoweredBy } from './PoweredBy';
import { useMediaQuery } from './useMediaQuery';
import { useSharedTab } from './useSharedTab';

/*
 * Left Navigation (Figma "Components / Navigation → Left Navigation", 749:11114; Phases 1–6, approved 7 Dec 2026).
 *
 * A rail of destinations (B1) and a contextual Pages panel for the current destination (Direction 2A: the current
 * rail tab joins the panel). Global Dashboard, Internal Exchange and External Exchange stay separate destinations.
 *
 *  - Desktop (1024 px and up): rail + Pages panel, shown by default.
 *  - Tablet (768–1023 px): the same docked layout, panel hidden by default (Revision 1, Phase 5). No overlay.
 *  - Mobile (below 768 px): the rail and panel are not rendered; a Menu Button in the global header opens a modal
 *    drawer (NavigationDrawer) with the destinations as Drawer Rows and the current destination's pages.
 *
 * Figma "Pages" = Shown | Hidden | None: None when the current destination has no pages.
 * The Show/Hide pages buttons are disclosure buttons (aria-expanded, aria-controls). All items are links.
 */

export interface LeftNavPage {
  id: string;
  label: string;
  href: string;
  count?: number;
  countLabel?: string;
}

export interface LeftNavDestination {
  id: string;
  /** Full name, e.g. "Internal Exchange". Used for the panel title, the drawer and the link's accessible name. */
  label: string;
  /** The rail label when the full name does not fit, e.g. "Internal". */
  shortLabel?: string;
  href: string;
  /** A 24 px glyph. It takes the current text color. */
  icon: ReactNode;
  pages?: LeftNavPage[];
  /** "end" pins the destination to the bottom of the rail and the drawer (Settings). Default "start". */
  group?: 'start' | 'end';
}

export interface LeftNavigationText {
  /** Name of the main navigation landmark. */
  navigation?: string;
  /** Pages landmark name, from the destination name. */
  pages?: (destination: string) => string;
  showPages?: string;
  hidePages?: string;
  closeMenu?: string;
  drawer?: string;
  currentSection?: string;
  poweredBy?: string;
}

const TEXT: Required<LeftNavigationText> = {
  navigation: 'Main',
  pages: (d) => `${d} pages`,
  showPages: 'Show pages',
  hidePages: 'Hide pages',
  closeMenu: 'Close navigation',
  drawer: 'Navigation',
  currentSection: ', current section',
  poweredBy: 'Powered by VantageCube',
};

export interface LeftNavigationProps {
  destinations: LeftNavDestination[];
  currentDestinationId?: string;
  currentPageId?: string;
  /** Controlled Pages panel visibility (tablet and desktop). Omit for the default: shown from 1024 px, hidden below. */
  pagesShown?: boolean;
  onPagesShownChange?: (shown: boolean) => void;
  /** Mobile drawer state. The app's Menu Button sets it. */
  drawerOpen?: boolean;
  onDrawerOpenChange?: (open: boolean) => void;
  /** The Menu Button; focus returns to it when the drawer closes. */
  menuButtonRef?: RefObject<HTMLElement | null>;
  /** id for the Menu Button's aria-controls. */
  drawerId?: string;
  /** Drawer header artwork, normally a header LogoContainer. */
  drawerLogo?: ReactNode;
  /** Show the Powered by attribution (Pages panel and drawer). Default true. */
  poweredBy?: boolean;
  /**
   * Called when a destination or page link is activated, before the browser follows it. Call
   * event.preventDefault() to route on the client. The drawer closes either way.
   */
  onNavigate?: (event: MouseEvent<HTMLAnchorElement>, target: { destinationId: string; pageId?: string; href: string }) => void;
  text?: LeftNavigationText;
  className?: string;
}

const DESKTOP_QUERY = '(min-width: 64rem)';

export function LeftNavigation(props: LeftNavigationProps) {
  const {
    destinations, currentDestinationId, currentPageId, pagesShown: shownIn, onPagesShownChange,
    drawerOpen = false, onDrawerOpenChange, menuButtonRef, drawerId, drawerLogo, poweredBy = true, onNavigate, text: textIn, className,
  } = props;
  const text = { ...TEXT, ...textIn };
  const panelId = `${useId()}-pages`;
  const desktop = useMediaQuery(DESKTOP_QUERY);
  const [choice, setChoice] = useState<boolean | null>(null);
  const shown = shownIn ?? choice ?? desktop;
  const current = destinations.find((d) => d.id === currentDestinationId);
  const pages = current?.pages?.length ? current.pages : null;
  const open = !!pages && shown;
  const collapsed = !!pages && !shown;

  // The panel stays in the page, with the last pages it showed, so it can close without emptying first.
  const [kept, setKept] = useState(() => ({ id: (pages ? current : destinations.find((d) => d.pages?.length))?.id, pageId: currentPageId, swapped: false }));
  if (pages && current && (kept.id !== current.id || kept.pageId !== currentPageId)) {
    setKept({ id: current.id, pageId: currentPageId, swapped: kept.swapped || kept.id !== current.id });
  }
  const panel = (pages ? current : destinations.find((d) => d.id === kept.id && d.pages?.length)) ?? destinations.find((d) => d.pages?.length);

  // Crossing the desktop breakpoint changes the layout without any movement.
  const [seenDesktop, setSeenDesktop] = useState(desktop);
  useEffect(() => {
    if (seenDesktop === desktop) return;
    let frame = requestAnimationFrame(() => { frame = requestAnimationFrame(() => setSeenDesktop(desktop)); });
    return () => cancelAnimationFrame(frame);
  }, [desktop, seenDesktop]);

  const showButton = useRef<HTMLButtonElement>(null);
  const hideButton = useRef<HTMLButtonElement>(null);
  const moved = useRef(false);

  const setShown = (next: boolean) => {
    moved.current = true;
    if (shownIn === undefined) setChoice(next);
    onPagesShownChange?.(next);
  };

  // Keep focus on the toggle that replaces the one just pressed.
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    (shown ? hideButton : showButton).current?.focus({ preventScroll: true });
  }, [shown]);

  const start = destinations.filter((d) => d.group !== 'end');
  const end = destinations.filter((d) => d.group === 'end');

  const railItem = (d: LeftNavDestination) => {
    const isCurrent = d.id === currentDestinationId;
    const hasPages = !!d.pages?.length;
    return (
      <RailItem
        key={d.id}
        href={d.href}
        icon={d.icon}
        label={d.shortLabel ?? d.label}
        name={d.label}
        current={isCurrent ? (hasPages && currentPageId ? 'true' : 'page') : false}
        onClick={(e) => onNavigate?.(e, { destinationId: d.id, href: d.href })}
      />
    );
  };

  return (
    <>
      <div data-vc-component="left-navigation" data-pages={pages ? (shown ? 'shown' : 'hidden') : 'none'} data-ln-still={seenDesktop !== desktop || undefined} className={cx('flex h-full max-md:hidden', className)}>
        <nav aria-label={text.navigation} className={cx('flex h-full w-24 shrink-0 flex-col gap-1 overflow-x-hidden overflow-y-auto bg-left-nav-rail pb-10', !panel && 'pt-10')}>
          {panel ? (
            // 36 or 48 px, plus the 4 px gap: the first item starts 40 px down, or 52 px under "Show pages".
            <div className={cx('vc-ln-row relative shrink-0', collapsed ? 'h-12' : 'h-9')}>
              <div className="vc-ln-toggle absolute inset-x-0 top-2 flex h-10 items-center justify-center" data-open={collapsed} inert={!collapsed}>
                <IconButton
                  ref={showButton}
                  aria-label={text.showPages}
                  aria-expanded={false}
                  aria-controls={panelId}
                  icon={<Glyph src={chevronRight} width={8} height={12} />}
                  onClick={() => setShown(true)}
                />
              </div>
            </div>
          ) : null}
          <RailDestinations>
            <ul className="m-0 flex list-none flex-col gap-1 p-0">{start.map(railItem)}</ul>
            <div className="flex-1" />
            {end.length ? <ul className="m-0 flex list-none flex-col gap-1 p-0">{end.map(railItem)}</ul> : null}
          </RailDestinations>
        </nav>
        {panel ? (
          <div className={cx('vc-ln-clip flex h-full shrink-0 overflow-hidden', open ? 'w-59' : 'w-0')} data-open={open} inert={!open}>
            {/* 224 px and the 12 px gap to the workspace. */}
            <nav
              id={panelId}
              aria-label={text.pages(panel.label)}
              data-vc-component="left-nav-pages-panel"
              className="mr-3 flex h-full min-w-0 flex-1 overflow-hidden rounded-large bg-left-nav-panel"
            >
              <div className="vc-ln-content flex h-full w-56 shrink-0 flex-col gap-3 overflow-y-auto p-4">
                <div className="flex min-h-10 items-center gap-2">
                  <p key={panel.id} className={cx('m-0 min-w-0 flex-1 break-words type-heading-group text-[var(--vc-left-nav-panel-title)]', kept.swapped && 'vc-ln-appear')}>{panel.label}</p>
                  <IconButton
                    ref={hideButton}
                    aria-label={text.hidePages}
                    aria-expanded
                    aria-controls={panelId}
                    icon={<Glyph src={chevronLeft} width={8} height={12} />}
                    onClick={() => setShown(false)}
                  />
                </div>
                <PanelPages key={panel.id} appear={kept.swapped}>
                  {panel.pages!.map((p) => (
                    <PageItem
                      key={p.id}
                      href={p.href}
                      label={p.label}
                      count={p.count}
                      countLabel={p.countLabel}
                      current={p.id === (pages ? currentPageId : kept.pageId)}
                      onClick={(e) => onNavigate?.(e, { destinationId: panel.id, pageId: p.id, href: p.href })}
                    />
                  ))}
                </PanelPages>
                <div className="flex-1" />
                {poweredBy ? <PoweredBy label={text.poweredBy} /> : null}
              </div>
            </nav>
          </div>
        ) : null}
      </div>
      <NavigationDrawer
        id={drawerId}
        open={drawerOpen}
        onClose={() => onDrawerOpenChange?.(false)}
        returnFocusRef={menuButtonRef}
        destinations={destinations}
        currentDestinationId={currentDestinationId}
        currentPageId={currentPageId}
        logo={drawerLogo}
        poweredBy={poweredBy}
        onNavigate={onNavigate}
        text={text}
      />
    </>
  );
}

/** The rail destinations, with the white tab and its joins behind the current one. */
function RailDestinations({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const tab = useRef<HTMLSpanElement>(null);
  const joins = useRef<HTMLSpanElement>(null);
  useSharedTab(box, [tab, joins]);
  return (
    <div ref={box} className="relative flex shrink-0 grow flex-col gap-1">
      <span ref={tab} aria-hidden className="vc-ln-tab pointer-events-none absolute top-0 left-0 h-16 w-24 rounded-l-large bg-left-nav-rail-item-current" />
      {children}
      {/* After the items, so the joins stay above a neighbour's hover fill. */}
      <span ref={joins} aria-hidden className="vc-ln-tab pointer-events-none absolute top-0 left-0 z-10 h-16 w-24">
        <InverseCorner edge="top" />
        <InverseCorner edge="bottom" />
      </span>
    </div>
  );
}

/** One destination's pages, with the tint behind the current page. */
function PanelPages({ appear, children }: { appear: boolean; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const tint = useRef<HTMLSpanElement>(null);
  useSharedTab(box, [tint]);
  return (
    <div ref={box} className={cx('relative', appear && 'vc-ln-appear')}>
      <span ref={tint} aria-hidden className="vc-ln-tab pointer-events-none absolute inset-x-0 top-0 rounded-control bg-left-nav-panel-item-current" />
      <ul className="relative m-0 flex list-none flex-col gap-1 p-0">{children}</ul>
    </div>
  );
}
