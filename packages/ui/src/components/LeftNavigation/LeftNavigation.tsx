import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode, type RefObject } from 'react';
import chevronLeft from '../../assets/chevron-left.svg';
import chevronRight from '../../assets/chevron-right.svg';
import { cx } from '../../utils/cx';
import { Glyph } from '../../utils/Glyph';
import { IconButton } from '../IconButton/IconButton';
import { PageItem, RailItem } from './LeftNavigationItems';
import { NavigationDrawer } from './NavigationDrawer';
import { PoweredBy } from './PoweredBy';
import { useMediaQuery } from './useMediaQuery';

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
    (shown ? hideButton : showButton).current?.focus();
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
      <div data-vc-component="left-navigation" data-pages={pages ? (shown ? 'shown' : 'hidden') : 'none'} className={cx('flex h-full max-md:hidden', pages && shown && 'pr-3', className)}>
        <nav aria-label={text.navigation} className={cx('flex h-full w-24 shrink-0 flex-col gap-1 overflow-x-hidden overflow-y-auto bg-left-nav-rail pb-10', pages && !shown ? 'pt-2' : 'pt-10')}>
          {pages && !shown ? (
            <div className="flex h-10 w-24 shrink-0 items-center justify-center">
              <IconButton
                ref={showButton}
                aria-label={text.showPages}
                aria-expanded={false}
                aria-controls={panelId}
                icon={<Glyph src={chevronRight} width={8} height={12} />}
                onClick={() => setShown(true)}
              />
            </div>
          ) : null}
          <ul className="m-0 flex list-none flex-col gap-1 p-0">{start.map(railItem)}</ul>
          <div className="flex-1" />
          {end.length ? <ul className="m-0 flex list-none flex-col gap-1 p-0">{end.map(railItem)}</ul> : null}
        </nav>
        {pages && current ? (
          <nav
            id={panelId}
            aria-label={text.pages(current.label)}
            hidden={!shown}
            data-vc-component="left-nav-pages-panel"
            className="flex h-full w-56 shrink-0 flex-col gap-3 overflow-y-auto rounded-large bg-left-nav-panel p-4"
          >
            <div className="flex min-h-10 items-center gap-2">
              <p className="m-0 min-w-0 flex-1 break-words type-heading-group text-[var(--vc-left-nav-panel-title)]">{current.label}</p>
              <IconButton
                ref={hideButton}
                aria-label={text.hidePages}
                aria-expanded
                aria-controls={panelId}
                icon={<Glyph src={chevronLeft} width={8} height={12} />}
                onClick={() => setShown(false)}
              />
            </div>
            <ul className="m-0 flex list-none flex-col gap-1 p-0">
              {pages.map((p) => (
                <PageItem
                  key={p.id}
                  href={p.href}
                  label={p.label}
                  count={p.count}
                  countLabel={p.countLabel}
                  current={p.id === currentPageId}
                  onClick={(e) => onNavigate?.(e, { destinationId: current.id, pageId: p.id, href: p.href })}
                />
              ))}
            </ul>
            <div className="flex-1" />
            {poweredBy ? <PoweredBy label={text.poweredBy} /> : null}
          </nav>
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
