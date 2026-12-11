import { useEffect, useState } from 'react';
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

/** Minimal hash router: #/foundations/colors */
export function useRoute() {
  const read = () => window.location.hash.replace(/^#\/?/, '') || 'overview';
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => { setRoute(read()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
