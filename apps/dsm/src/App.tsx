import type { JSX } from 'react';
import { BRANDS, APPEARANCES, BRAND_LABEL, APPEARANCE_LABEL, cx } from '@vcube/ui';
import { useRoute, useTheme } from './lib/useTheme';
import { Provisional, Segmented, ThemeContext, comboLabel } from './components';
import { Overview } from './pages/Overview';
import { Colors } from './pages/Colors';
import { Typography } from './pages/Typography';
import { SpacingShape } from './pages/SpacingShape';
import { Themes } from './pages/Themes';
import { ButtonPage } from './pages/ButtonPage';

const NAV = [
  { group: null, items: [{ id: 'overview', label: 'Overview' }] },
  {
    group: 'Foundations',
    items: [
      { id: 'foundations/colors', label: 'Colors' },
      { id: 'foundations/typography', label: 'Typography' },
      { id: 'foundations/spacing-shape', label: 'Spacing & shape' },
      { id: 'foundations/themes', label: 'Themes' },
    ],
  },
  { group: 'Components', items: [{ id: 'components/button', label: 'Button' }] },
];

const PAGES: Record<string, () => JSX.Element> = {
  overview: Overview,
  'foundations/colors': Colors,
  'foundations/typography': Typography,
  'foundations/spacing-shape': SpacingShape,
  'foundations/themes': Themes,
  'components/button': ButtonPage,
};

export function App() {
  const [theme, setTheme] = useTheme();
  const route = useRoute();
  const Page = PAGES[route] ?? Overview;
  return (
    <ThemeContext.Provider value={theme}>
      <div className="min-h-screen bg-canvas text-primary">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-control focus:bg-surface focus:p-2 focus:focus-ring">Skip to content</a>
        <header className="z-40 border-b border-subtle bg-surface md:sticky md:top-0">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-6 py-3">
            <a href="#/overview" className="flex items-center gap-2 rounded-small focus-visible:focus-ring">
              <span aria-hidden className="grid size-7 place-items-center rounded-small bg-brand-strong type-label-control text-on-action">V</span>
              <span className="type-heading-group">VCube Design System Manual</span>
            </a>
            <Provisional />
            <div className="ml-auto flex flex-wrap items-center gap-4" role="group" aria-label="Theme">
              <Segmented label="Brand" value={theme.brand} options={BRANDS.map((b) => ({ value: b, label: BRAND_LABEL[b] }))} onChange={(brand) => setTheme({ ...theme, brand })} />
              <Segmented label="Appearance" value={theme.appearance} options={APPEARANCES.map((a) => ({ value: a, label: APPEARANCE_LABEL[a] }))} onChange={(appearance) => setTheme({ ...theme, appearance })} />
              <output aria-live="polite" className="rounded-pill border border-default px-3 py-1 type-label-status" data-testid="active-combo">
                Active: {comboLabel(theme)}
              </output>
            </div>
          </div>
        </header>
        <div className="flex flex-col md:flex-row">
          <nav aria-label="Manual" className="border-b border-subtle bg-surface px-4 py-4 md:sticky md:top-[61px] md:h-[calc(100vh-61px)] md:w-60 md:shrink-0 md:overflow-y-auto md:border-r md:border-b-0">
            {NAV.map((sec) => (
              <div key={sec.group ?? 'root'} className="mb-4">
                {sec.group && <p className="mb-1 px-2 type-label-status text-secondary">{sec.group}</p>}
                <ul className="flex flex-wrap gap-1 md:flex-col">
                  {sec.items.map((it) => (
                    <li key={it.id}>
                      <a
                        href={`#/${it.id}`}
                        aria-current={route === it.id ? 'page' : undefined}
                        className={cx('block rounded-small px-2 py-1.5 type-body-compact focus-visible:focus-ring', route === it.id ? 'bg-surface-selected text-link type-label-control' : 'text-primary hover:bg-surface-subtle')}
                      >
                        {it.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
          <main id="main" className="@container min-w-0 flex-1 px-6 py-8 md:px-10">
            <Page />
          </main>
        </div>
      </div>
    </ThemeContext.Provider>
  );
}
