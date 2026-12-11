import { useCallback, useEffect, useRef, useState, type JSX } from 'react';
import { BRANDS, APPEARANCES, BRAND_LABEL, APPEARANCE_LABEL, DENSITIES, DENSITY_LABEL, cx } from '@vcube/ui';
import { useDensity, useRoute, useTheme } from './lib/useTheme';
import { DensityContext, Provisional, Segmented, ThemeContext, comboLabel } from './components';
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

/** Mirrors the Figma file: Foundations, then Component / Buttons, Forms, Menus and Branding. */
const NAV = [
  { group: null, items: [{ id: 'overview', label: 'Overview' }, { id: 'status', label: 'Figma sync status' }] },
  {
    group: 'Foundations',
    items: [
      { id: 'foundations/colors', label: 'Colors' },
      { id: 'foundations/typography', label: 'Typography' },
      { id: 'foundations/spacing-shape', label: 'Spacing & shape' },
      { id: 'foundations/density-responsive', label: 'Density & Responsive' },
      { id: 'foundations/themes', label: 'Themes' },
    ],
  },
  { group: 'Buttons', items: [{ id: 'buttons/button', label: 'Button' }, { id: 'buttons/icon-button', label: 'Icon Button' }, { id: 'buttons/text-button', label: 'Text Button' }, { id: 'buttons/notification-button', label: 'Notification Button' }] },
  {
    group: 'Forms',
    items: [
      { id: 'forms/text-field', label: 'Text Field' },
      { id: 'forms/select', label: 'Select' },
      { id: 'forms/multi-select', label: 'Multi-select' },
      { id: 'forms/checkbox', label: 'Checkbox' },
      { id: 'forms/radio', label: 'Radio' },
    ],
  },
  { group: 'Menus', items: [{ id: 'menus/action-menu', label: 'Action Menu' }] },
  { group: 'Branding', items: [{ id: 'branding/logo-container', label: 'Logo Container' }] },
  { group: 'Cards', items: [{ id: 'cards/card', label: 'Card' }] },
  { group: 'Tables', items: [{ id: 'tables/data-table', label: 'Data Table' }] },
  { group: 'Avatar', items: [{ id: 'avatar/avatar', label: 'Avatar' }] },
  { group: 'Indicators', items: [{ id: 'indicators/badge', label: 'Badge' }, { id: 'indicators/tooltip', label: 'Tooltip' }] },
  { group: 'Navigation', items: [{ id: 'navigation/left-navigation', label: 'Left Navigation' }, { id: 'navigation/tabs', label: 'Tabs' }] },
  { group: 'Patterns', items: [{ id: 'patterns/notifications', label: 'Notification Center' }] },
];

const PAGES: Record<string, () => JSX.Element> = {
  overview: Overview,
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

const TITLES: Record<string, string> = Object.fromEntries(NAV.flatMap((s) => s.items.map((i) => [i.id, i.label])));

/** Desktop layout (sidebar) starts here. Keep in sync with the `lg:` classes below. */
const DESKTOP = '(min-width: 64rem)';

export function App() {
  const [theme, setTheme] = useTheme();
  const [density, setDensity] = useDensity();
  const route = useRoute();
  const Page = PAGES[route] ?? Overview;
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
    document.title = route === 'overview' || !TITLES[route] ? 'VCube Design System Manual' : `${TITLES[route]} · VCube DSM`;
    if (firstRoute.current) { firstRoute.current = false; return; }
    mainRef.current?.focus({ preventScroll: true });
  }, [route]);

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
        {/* Below 1024px the header scrolls away to save space; the Menu button and theme controls stay in it. From 1024px it is a single sticky row. */}
        <header inert={menuOpen} className="z-40 border-b border-subtle bg-surface lg:sticky lg:top-0 lg:h-16">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-4 py-2 sm:px-6 lg:h-full lg:flex-nowrap lg:py-0">
            <a href="#/overview" className="flex min-w-0 items-center gap-2 rounded-small focus-visible:focus-ring">
              <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-small bg-brand-strong type-label-control text-on-action">V</span>
              <span className="type-heading-group"><span className="min-[24rem]:hidden">VCube DSM</span><span className="hidden min-[24rem]:inline">VCube Design System Manual</span></span>
            </a>
            <button
              ref={menuButton}
              type="button"
              aria-expanded={menuOpen}
              aria-controls="manual-nav"
              onClick={() => setMenuOpen(true)}
              className="ml-auto inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-control border border-default bg-surface px-3 type-label-control focus-visible:focus-ring lg:hidden"
            >
              <svg aria-hidden viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><path d="M2 4h12M2 8h12M2 12h12" /></svg>
              Menu
            </button>
            <span className="hidden lg:inline-flex"><Provisional /></span>
            <div className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 lg:ml-auto lg:w-auto lg:flex-nowrap" role="group" aria-label="Theme">
              <Segmented label="Brand" value={theme.brand} options={BRANDS.map((b) => ({ value: b, label: BRAND_LABEL[b] }))} onChange={(brand) => setTheme({ ...theme, brand })} />
              <Segmented label="Appearance" value={theme.appearance} options={APPEARANCES.map((a) => ({ value: a, label: APPEARANCE_LABEL[a] }))} onChange={(appearance) => setTheme({ ...theme, appearance })} />
              <Segmented label="Density" value={density} options={DENSITIES.map((d) => ({ value: d, label: DENSITY_LABEL[d] }))} onChange={setDensity} />
              <output aria-live="polite" className="sr-only xl:not-sr-only xl:rounded-pill xl:border xl:border-default xl:px-3 xl:py-1 xl:type-label-status" data-testid="active-combo">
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
              'bg-surface px-4 py-4 lg:sticky lg:top-16 lg:block lg:h-[calc(100dvh-4rem)] lg:w-60 lg:shrink-0 lg:overflow-y-auto lg:border-r lg:border-subtle',
              menuOpen ? 'fixed inset-0 z-50 block overflow-y-auto lg:static lg:z-auto' : 'hidden',
            )}
          >
            <div className="mb-2 flex items-center justify-between lg:hidden">
              <span className="type-heading-group">Sections</span>
              <button ref={closeButton} type="button" onClick={() => closeMenu(true)} className="inline-flex min-h-10 cursor-pointer items-center rounded-control border border-default px-3 type-label-control focus-visible:focus-ring">Close menu</button>
            </div>
            {NAV.map((sec) => (
              <div key={sec.group ?? 'root'} className="mb-4">
                {sec.group && <p className="mb-1 px-2 type-label-status text-secondary">{sec.group}</p>}
                <ul className="flex flex-col gap-1">
                  {sec.items.map((it) => (
                    <li key={it.id}>
                      <a
                        href={`#/${it.id}`}
                        aria-current={route === it.id ? 'page' : undefined}
                        onClick={() => { if (route === it.id) closeMenu(false); }}
                        className={cx('block rounded-small px-2 py-2 type-body-compact focus-visible:focus-ring lg:py-1.5', route === it.id ? 'bg-surface-selected text-link type-label-control' : 'text-primary hover:bg-surface-subtle')}
                      >
                        {it.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
          <main id="main" ref={mainRef} tabIndex={-1} inert={menuOpen} className="@container min-w-0 flex-1 px-4 py-6 outline-none sm:px-6 lg:px-10 lg:py-8">
            <div className="mb-4 lg:hidden"><Provisional /></div>
            <Page />
          </main>
        </div>
      </div>
    </DensityContext.Provider>
    </ThemeContext.Provider>
  );
}
