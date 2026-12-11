import { useEffect, useState } from 'react';
import { parseRoute, type Route } from './docs';
import { applyTheme, applyDensity, resolveDensity, type Density, type Theme } from '@vcube/ui';

const KEY = 'vcube-dsm-theme';
function initial(): Theme {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Theme;
  } catch { /* storage unavailable */ }
  return { brand: 'vcube', appearance: 'light' };
}

/** The DSM's active theme, applied to <html> so the manual itself switches with the specimens. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(initial);
  useEffect(() => {
    applyTheme(document.documentElement, theme);
    try { localStorage.setItem(KEY, JSON.stringify(theme)); } catch { /* ignore */ }
  }, [theme]);
  return [theme, setTheme] as const;
}

const DENSITY_KEY = 'vcube-dsm-density';
/**
 * The reader's density preference, applied to <html>. Order: an explicit choice stored here, then an
 * organization default (none in the DSM), then Comfortable. Only an explicit choice is stored, so a later
 * organization default is not shadowed by a value the reader never picked.
 */
export function useDensity() {
  const [density, setDensityState] = useState<Density>(() => {
    let stored: string | null = null;
    try { stored = localStorage.getItem(DENSITY_KEY); } catch { /* storage unavailable */ }
    return resolveDensity({ user: stored });
  });
  useEffect(() => { applyDensity(document.documentElement, density); }, [density]);
  const setDensity = (d: Density) => {
    setDensityState(d);
    try { localStorage.setItem(DENSITY_KEY, d); } catch { /* ignore */ }
  };
  return [density, setDensity] as const;
}

/**
 * Minimal hash router. `#/foundations/colors` is a page; `#/foundations/colors/primitive-ramps` is a section of it.
 * Navigating to another page scrolls to the top; navigating within a page is left to the section scroller in App.
 */
export function useRoute(): Route {
  const read = () => parseRoute(window.location.hash);
  const [route, setRoute] = useState<Route>(read);
  useEffect(() => {
    const on = () => {
      const next = read();
      setRoute((prev) => {
        if (prev.page !== next.page) window.scrollTo(0, 0);
        return prev.page === next.page && prev.section === next.section ? prev : next;
      });
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
