import { useCallback, useEffect, useRef, useState, type JSX } from 'react';
import { BRANDS, APPEARANCES, BRAND_LABEL, APPEARANCE_LABEL, DENSITIES, DENSITY_LABEL, Select, cx, type Appearance, type Brand, type Density } from '@vcube/ui';
import { useDensity, useRoute, useTheme } from './lib/useTheme';
import { DensityContext, PageContext, Provisional, ThemeContext, comboLabel } from './components';
import { BY_ID, NAV, STATUS_LABEL, type DocStatus } from './lib/docs';
import { OnThisPageInline, OnThisPageRail, useScrollRegions, useSections } from './OnThisPage';
import { GettingStarted } from './pages/GettingStarted';
import { Guidelines } from './pages/Guidelines';
import { AccessibilityPage } from './pages/AccessibilityPage';
import { TokensPage } from './pages/TokensPage';
import { ComponentIndex } from './pages/ComponentIndex';
import { Overview } from './pages/Overview';
import { Colors } from './pages/Colors';
import { Typography } from './pages/Typography';
import { SpacingShape } from './pages/SpacingShape';
import { Themes } from './pages/Themes';
import { ButtonPage } from './pages/ButtonPage';
import { ActionMenuPage } from './pages/ActionMenuPage';
import { LogoContainerPage } from './pages/LogoContainerPage';
import { SyncStatusPage } from './pages/StatusPages';
import { IconButtonPage } from './pages/IconButtonPage';
import { TextButtonPage } from './pages/TextButtonPage';
import { TextFieldPage } from './pages/TextFieldPage';
import { SelectPage } from './pages/SelectPage';
import { MultiSelectPage } from './pages/MultiSelectPage';
import { CheckboxPage } from './pages/CheckboxPage';
import { RadioPage } from './pages/RadioPage';
import { DensityResponsivePage } from './pages/DensityResponsivePage';
import { CardPage } from './pages/CardPage';
import { DataTablePage } from './pages/DataTablePage';
import { BadgePage, TabsPage, TooltipPage } from './pages/IndicatorPages';
import { NotificationButtonPage, NotificationCenterPage } from './pages/NotificationPages';
import { LeftNavigationPage } from './pages/LeftNavigationPage';
import { AvatarPage } from './pages/AvatarPage';

const PAGES: Record<string, () => JSX.Element> = {
  overview: Overview,
  'getting-started': GettingStarted,
  components: ComponentIndex,
  guidelines: Guidelines,
  accessibility: AccessibilityPage,
  'foundations/tokens': TokensPage,
  status: SyncStatusPage,
  'foundations/colors': Colors,
  'foundations/typography': Typography,
  'foundations/spacing-shape': SpacingShape,
  'foundations/density-responsive': DensityResponsivePage,
  'foundations/themes': Themes,
  'buttons/button': ButtonPage,
  'buttons/icon-button': IconButtonPage,
  'buttons/text-button': TextButtonPage,
  'forms/text-field': TextFieldPage,
  'forms/select': SelectPage,
  'forms/multi-select': MultiSelectPage,
  'forms/checkbox': CheckboxPage,
  'forms/radio': RadioPage,
  'menus/action-menu': ActionMenuPage,
  'branding/logo-container': LogoContainerPage,
  'cards/card': CardPage,
  'tables/data-table': DataTablePage,
  'buttons/notification-button': NotificationButtonPage,
  'avatar/avatar': AvatarPage,
  'indicators/badge': BadgePage,
  'indicators/tooltip': TooltipPage,
  'navigation/left-navigation': LeftNavigationPage,
  'navigation/tabs': TabsPage,
  'patterns/notifications': NotificationCenterPage,
};


/** Desktop layout (sidebar) starts here. Keep in sync with the `lg:` classes below. */
const DESKTOP = '(min-width: 64rem)';

export function App() {
  const [theme, setTheme] = useTheme();
  const [density, setDensity] = useDensity();
  const { page: route, section } = useRoute();
  const Page = PAGES[route] ?? Overview;
  const sections = useSections(route);
  useScrollRegions(route);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const firstRoute = useRef(true);

  // The header is inert while the menu is open, so focus returns to Menu only after the menu has closed.
  const restoreFocus = useRef(false);
  const closeMenu = useCallback((restore: boolean) => {
    restoreFocus.current = restore;
    setMenuOpen(false);
  }, []);
  useEffect(() => {
    if (!menuOpen && restoreFocus.current) { restoreFocus.current = false; menuButton.current?.focus(); }
  }, [menuOpen]);

  // A page change closes the menu, retitles the tab, and moves focus to the content so keyboard
  // and screen-reader users start at the top of the new page (not on the first load).
  useEffect(() => {
    setMenuOpen(false);
    document.title = route === 'overview' || !BY_ID.get(route) ? 'VCube Design System Manual' : `${BY_ID.get(route)!.label} · VCube DSM`;
    if (firstRoute.current) { firstRoute.current = false; return; }
    mainRef.current?.focus({ preventScroll: true });
  }, [route]);

  // A deep link to a section (#/page/section) scrolls to it and moves focus to its heading. Runs after the
  // page has rendered, and again when only the section changes. An unknown section falls back to the page top.
  useEffect(() => {
    if (!section) return;
    const id = requestAnimationFrame(() => {
      const heading = document.getElementById(`${section}-h`);
      if (!heading) return;
      heading.scrollIntoView({ block: 'start' });
      heading.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(id);
  }, [route, section]);

  // While the mobile menu is open: focus it, lock page scroll, close on Escape, close if the viewport becomes desktop.
  useEffect(() => {
    if (!menuOpen) return;
    closeButton.current?.focus();
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeMenu(true); };
    const mq = window.matchMedia(DESKTOP);
    const onMq = () => { if (mq.matches) setMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    mq.addEventListener('change', onMq);
    return () => {
      document.documentElement.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
      mq.removeEventListener('change', onMq);
    };
  }, [menuOpen, closeMenu]);

  return (
    <ThemeContext.Provider value={theme}>
    <DensityContext.Provider value={density}>
      <div className="min-h-screen bg-canvas text-primary">
        <a href="#main" onClick={(e) => { e.preventDefault(); mainRef.current?.focus(); }} className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-control focus:bg-surface focus:p-2 focus:focus-ring">Skip to content</a>
        {/* Below 1024px the header scrolls away to save space; the Menu button and the theme controls stay in it. From 1024px it is a single sticky row. */}
        <header inert={menuOpen} className="z-40 border-b border-subtle bg-surface lg:sticky lg:top-0 lg:h-20">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4 px-5 py-4 sm:px-8 lg:h-full lg:flex-nowrap lg:py-0">
            <a href="#/overview" className="flex min-w-0 items-center gap-3 rounded-small focus-visible:focus-ring">
              <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-control bg-brand-strong type-label-control text-on-action">V</span>
              <span className="type-heading-group"><span className="min-[30rem]:hidden">VCube DSM</span><span className="hidden min-[30rem]:inline">VCube Design System Manual</span></span>
            </a>
            <button
              ref={menuButton}
              type="button"
              aria-expanded={menuOpen}
              aria-controls="manual-nav"
              onClick={() => setMenuOpen(true)}
              className="ml-auto inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-control border border-default bg-surface px-4 type-label-control focus-visible:focus-ring lg:hidden"
            >
              <svg aria-hidden viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><path d="M2 4h12M2 8h12M2 12h12" /></svg>
              Menu
            </button>
            {/* The approved Select (native popup, Small). Three independent settings, each its own control. */}
            <div className="grid w-full grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 lg:ml-auto lg:flex lg:w-auto lg:items-end lg:gap-5" role="group" aria-label="Theme">
              <Select size="small" name="brand" label="Brand" className="lg:w-36" value={theme.brand} options={BRANDS.map((b) => ({ value: b, label: BRAND_LABEL[b] }))} onValueChange={(brand) => setTheme({ ...theme, brand: brand as Brand })} />
              <Select size="small" name="appearance" label="Appearance" className="lg:w-36" value={theme.appearance} options={APPEARANCES.map((a) => ({ value: a, label: APPEARANCE_LABEL[a] }))} onValueChange={(appearance) => setTheme({ ...theme, appearance: appearance as Appearance })} />
              <Select size="small" name="density" label="Density" className="col-span-2 sm:col-span-1 lg:w-40" value={density} options={DENSITIES.map((d) => ({ value: d, label: DENSITY_LABEL[d] }))} onValueChange={(d) => setDensity(d as Density)} />
              <output aria-live="polite" className="sr-only" data-testid="active-combo">
                Active: {comboLabel(theme)} · {DENSITY_LABEL[density]}
              </output>
            </div>
          </div>
        </header>
        <div className="flex flex-col lg:flex-row">
          <nav
            id="manual-nav"
            aria-label="Manual"
            className={cx(
              'bg-surface px-5 py-6 lg:sticky lg:top-[5rem] lg:block lg:h-[calc(100dvh-5rem)] lg:w-64 lg:shrink-0 lg:overflow-y-auto lg:border-r lg:border-subtle lg:px-4 lg:py-8',
              menuOpen ? 'fixed inset-0 z-50 block overflow-y-auto lg:static lg:z-auto' : 'hidden',
            )}
          >
            <div className="mb-2 flex items-center justify-between lg:hidden">
              <span className="type-heading-group">Sections</span>
              <button ref={closeButton} type="button" onClick={() => closeMenu(true)} className="inline-flex min-h-10 cursor-pointer items-center rounded-control border border-default px-3 type-label-control focus-visible:focus-ring">Close menu</button>
            </div>
            {NAV.map((sec) => (
              <div key={sec.group ?? 'root'} className="mb-8">
                {sec.group && <p className="mb-2 px-3 type-label-status text-secondary">{sec.group}</p>}
                <ul className="flex flex-col gap-0.5">
                  {sec.items.map((it) => (
                    <li key={it.id}>
                      <a
                        href={`#/${it.id}`}
                        aria-current={route === it.id ? 'page' : undefined}
                        aria-describedby={it.status && it.status !== 'approved' ? `nav-status-${it.id.replace('/', '-')}` : undefined}
                        onClick={() => { if (route === it.id) closeMenu(false); }}
                        className={cx('flex items-center justify-between gap-2 rounded-control px-3 py-2.5 type-body-compact focus-visible:focus-ring lg:py-2', route === it.id ? 'bg-surface-selected text-link type-label-control' : 'text-primary hover:bg-surface-subtle')}
                      >
                        <span>{it.label}</span>
                        {it.status && it.status !== 'approved' && (
                          <span aria-hidden className="shrink-0 rounded-pill bg-surface-subtle px-2 type-meta-default text-secondary" data-nav-status={it.status}>
                            {it.status === 'review' ? 'Review' : 'Open items'}
                          </span>
                        )}
                      </a>
                      {it.status && it.status !== 'approved' && <span id={`nav-status-${it.id.replace('/', '-')}`} className="sr-only">{STATUS_LABEL[it.status as DocStatus]}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <p className="mt-4 border-t border-subtle px-3 pt-5 type-meta-default text-secondary" data-testid="nav-legend">Tags show review status. <strong className="type-label-status">Review</strong>: awaiting review. <strong className="type-label-status">Open items</strong>: approved with open items. No tag: design approved, or not a design decision. <a className="rounded-small text-link underline underline-offset-2 focus-visible:focus-ring" href="#/guidelines/review-status">Details</a></p>
          </nav>
          <div className="flex min-w-0 flex-1 items-start">
            <main id="main" ref={mainRef} tabIndex={-1} inert={menuOpen} className="min-w-0 flex-1 px-5 py-8 outline-none sm:px-8 lg:px-14 lg:py-14">
              <div className="@container mx-auto max-w-[72rem]">
                <div className="mb-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                  <Provisional />
                  <OnThisPageInline sections={sections} page={route} />
                </div>
                <PageContext.Provider value={route}>
                  <Page />
                </PageContext.Provider>
                <footer className="mt-8 border-t border-subtle pt-6 type-meta-default text-secondary">
                  <p className="max-w-[80ch]">Review labels reflect the approvals recorded in the repository (<a className="rounded-small text-link underline underline-offset-2 focus-visible:focus-ring" href="#/guidelines/review-status">how to read them</a>). Token values are provisional. Sample data in this manual is synthetic.</p>
                </footer>
              </div>
            </main>
            <OnThisPageRail sections={sections} current={section} page={route} inert={menuOpen} />
          </div>
        </div>
      </div>
    </DensityContext.Provider>
    </ThemeContext.Provider>
  );
}
