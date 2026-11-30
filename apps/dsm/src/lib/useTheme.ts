import { useEffect, useState } from 'react';
import { applyTheme, type Theme } from '@vcube/ui';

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
