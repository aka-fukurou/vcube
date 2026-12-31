import { useCallback, useEffect, useRef, useState, type JSX } from 'react';
import { BRANDS, APPEARANCES, BRAND_LABEL, APPEARANCE_LABEL, DENSITY_LABEL, LogoContainer, Select, cx, type Appearance, type Brand } from '@vcube/ui';
import { useDensity, useRoute, useTheme } from './lib/useTheme';
import { DensityContext, FIGMA_FILE, PageContext, ThemeContext, comboLabel } from './components';
import { VantageCubeLogo } from './lib/artwork';
import { BY_ID, NAV } from './lib/docs';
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
import { AvatarButtonPage } from './pages/AvatarButtonPage';
import { BreadcrumbPage } from './pages/BreadcrumbPage';
import { SidePanelPage } from './pages/SidePanelPage';
import { DeltaIndicatorPage } from './pages/DeltaIndicatorPage';
import { SnackbarPage } from './pages/SnackbarPage';
import { ProgressBarPage } from './pages/ProgressBarPage';
import { FileUploaderPage } from './pages/FileUploaderPage';
import { FileItemPage } from './pages/FileItemPage';
import { StatusChipPage } from './pages/StatusChipPage';
import { StepperPage } from './pages/StepperPage';
import { TrackerPage } from './pages/TrackerPage';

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
  'forms/file-uploader': FileUploaderPage,
  'forms/file-item': FileItemPage,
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
  'buttons/avatar-button': AvatarButtonPage,
  'navigation/breadcrumb': BreadcrumbPage,
  'side-panel/side-panel': SidePanelPage,
  'indicators/badge': BadgePage,
  'indicators/delta-indicator': DeltaIndicatorPage,
  'indicators/progress-bar': ProgressBarPage,
  'indicators/status-chip': StatusChipPage,
  'indicators/stepper': StepperPage,
  'indicators/tooltip': TooltipPage,
  'indicators/tracker': TrackerPage,
  'navigation/left-navigation': LeftNavigationPage,
  'navigation/tabs': TabsPage,
  'patterns/notifications': NotificationCenterPage,
  'patterns/snackbar': SnackbarPage,
};


/** Desktop layout (sidebar) starts here. Keep in sync with the `lg:` classes below. */
const DESKTOP = '(min-width: 64rem)';

export function App() {
  const [theme, setTheme] = useTheme();
  const [density] = useDensity(); // the reader's stored preference (set on the Density & Responsive page); Comfortable by default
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
  const lastRoute = useRef(route);
  useEffect(() => {
    const samePage = lastRoute.current === route;
    lastRoute.current = route;
    if (!section) return;
    const id = requestAnimationFrame(() => {
      const heading = document.getElementById(`${section}-h`);
      if (!heading) return;
      // Moving between sections of the page you are already on glides; arriving from another page or a reload jumps, and so does a reader who asked for reduced motion.
      const glide = samePage && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      heading.scrollIntoView({ block: 'start', behavior: glide ? 'smooth' : 'auto' });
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

  const lockup = (
    <LogoContainer
      brandName="VantageCube"
      homeHref="#/overview"
      logo={<VantageCubeLogo />}
      className="bg-transparent"
    />
  );
  const selectGroup = (
    <div className="flex w-full items-center gap-3 sm:w-auto sm:gap-6" role="group" aria-label="Theme">
      {/* The approved Select (native popup, Small). Two independent settings; the visible word is decoration, the Select carries its own accessible name. */}
      <div className="flex min-w-0 flex-1 items-center gap-3 sm:flex-none">
        <span aria-hidden className="hidden type-meta-default text-secondary sm:inline">Brand</span>
        <Select size="small" hideLabel name="brand" label="Brand" className="w-full sm:w-36" value={theme.brand} options={BRANDS.map((b) => ({ value: b, label: BRAND_LABEL[b] }))} onValueChange={(brand) => setTheme({ ...theme, brand: brand as Brand })} />
      </div>
      <div className="flex min-w-0 flex-1 items-center gap-3 sm:flex-none">
        <span aria-hidden className="hidden type-meta-default text-secondary sm:inline">Appearance</span>
        <Select size="small" hideLabel name="appearance" label="Appearance" className="w-full sm:w-36" value={theme.appearance} options={APPEARANCES.map((a) => ({ value: a, label: APPEARANCE_LABEL[a] }))} onValueChange={(appearance) => setTheme({ ...theme, appearance: appearance as Appearance })} />
      </div>
      <output aria-live="polite" className="sr-only" data-testid="active-combo">
        Active: {comboLabel(theme)} · {DENSITY_LABEL[density]}
      </output>
    </div>
  );
  const crumb = BY_ID.get(route);

  return (
    <ThemeContext.Provider value={theme}>
    <DensityContext.Provider value={density}>
      <div className="min-h-screen bg-canvas text-primary lg:flex">
        <a href="#main" onClick={(e) => { e.preventDefault(); mainRef.current?.focus(); }} className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-control focus:bg-surface focus:p-2 focus:focus-ring">Skip to content</a>
        {/* From 1024px the sidebar carries the brand lockup and the page list; below that a header carries the lockup and the Menu button. */}
        <nav
          id="manual-nav"
          aria-label="Manual"
          className={cx(
            'bg-surface lg:sticky lg:top-0 lg:h-dvh lg:w-72 lg:shrink-0 lg:flex-col lg:border-r lg:border-subtle',
            menuOpen ? 'fixed inset-0 z-50 flex flex-col overflow-y-auto lg:static lg:z-auto lg:overflow-visible' : 'hidden lg:flex',
          )}
        >
          {/* Same 80 px as the top bar, so the two hairlines form one line across the page. */}
          <div data-testid="brand-lockup" className="hidden h-20 shrink-0 items-center border-b border-subtle px-5 lg:flex">
            {lockup}
          </div>
          <div className="flex items-center justify-between px-5 pt-5 lg:hidden">
            <span className="type-heading-group">Sections</span>
            <button ref={closeButton} type="button" onClick={() => closeMenu(true)} className="inline-flex min-h-10 cursor-pointer items-center rounded-control border border-default px-3 type-label-control focus-visible:focus-ring">Close menu</button>
          </div>
          <div className="px-5 py-6 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:px-4 lg:py-6">
            {NAV.map((sec) => (
              <div key={sec.group ?? 'root'} className="mb-8">
                {sec.group && <p data-nav-group className="mb-2 px-3 type-heading-section text-primary">{sec.group}</p>}
                <ul className="flex flex-col gap-0.5">
                  {sec.items.map((it) => (
                    <li key={it.id}>
                      <a
                        href={`#/${it.id}`}
                        aria-current={route === it.id ? 'page' : undefined}
                        onClick={() => { if (route === it.id) closeMenu(false); }}
                        className={cx('block rounded-control px-3 py-2.5 type-body-compact focus-visible:focus-ring lg:py-2', route === it.id ? 'bg-surface-selected text-link type-label-control' : 'text-secondary hover:bg-surface-subtle hover:text-primary')}
                      >
                        <span>{it.label}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </nav>
        <div className="min-w-0 flex-1">
          {/* Below 1024px the header scrolls away to save space. From 1024px it is a slim sticky bar with the theme controls on the right. */}
          <header inert={menuOpen} className="z-40 border-b border-subtle bg-surface lg:sticky lg:top-0 lg:h-20">
            <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 px-5 py-4 sm:px-8 lg:h-full lg:flex-nowrap lg:px-12 lg:py-0">
              <div className="flex min-w-0 items-center gap-4 lg:hidden">
                {lockup}
              </div>
              <p className="hidden type-heading-group text-secondary lg:block">Design System Manual</p>
              <button
                ref={menuButton}
                type="button"
                aria-expanded={menuOpen}
                aria-controls="manual-nav"
                onClick={() => setMenuOpen(true)}
                className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-control border border-default bg-surface px-4 type-label-control focus-visible:focus-ring lg:hidden"
              >
                <svg aria-hidden viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><path d="M2 4h12M2 8h12M2 12h12" /></svg>
                Menu
              </button>
              <div className="flex w-full flex-wrap items-center gap-x-8 gap-y-3 lg:ml-auto lg:w-auto lg:flex-nowrap lg:justify-end">
                {selectGroup}
                <a href={FIGMA_FILE} target="_blank" rel="noreferrer" className="hidden rounded-small type-label-control text-link underline underline-offset-2 focus-visible:focus-ring sm:inline">
                  Open Figma file<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
            </div>
          </header>
          <div className="flex items-start">
            <main id="main" ref={mainRef} tabIndex={-1} inert={menuOpen} className="min-w-0 flex-1 px-5 py-8 outline-none sm:px-8 lg:px-12 lg:py-14">
              <div className="@container mx-auto max-w-[60rem]">
                <div className="mb-10 flex min-h-10 flex-wrap items-center justify-between gap-x-6 gap-y-3">
                  <p className="type-label-status uppercase tracking-wide text-secondary" data-testid="page-crumb">{crumb?.group}</p>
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
