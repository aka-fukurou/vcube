import { tokens, type ComboKey, type TokenEntry, type Theme } from '@vcube/ui';

export const byPath = new Map<string, TokenEntry>(tokens.map((t) => [t.path, t]));
export const comboKey = (t: Theme): ComboKey => `${t.brand}-${t.appearance}`;
export const valueIn = (path: string, theme: Theme) => String(byPath.get(path)?.resolved[comboKey(theme)].value ?? '');

export interface Pair { against: string; min: number; kind: 'text' | 'non-text'; note?: string }

/** The background (or foreground) a token is meant to be read against, and the WCAG minimum. */
export function intendedPair(path: string): Pair | null {
  const s = path.split('.');
  if (s[0] === 'button') {
    if (s[2] === 'text') return { against: 'button.primary.background.default', min: 4.5, kind: 'text' };
    if (s[2] === 'background') return { against: 'button.primary.text.default', min: 4.5, kind: 'text', note: 'label on this fill' };
    return null;
  }
  if (s[0] !== 'color' || s.length < 3) return null;
  const parent = s.slice(0, -1).join('.');
  const last = s[s.length - 1];
  if (s[1] === 'text') return s[2] === 'on-action' ? { against: 'color.action.primary.background', min: 4.5, kind: 'text' } : { against: 'color.surface.default', min: s[2] === 'disabled' ? 0 : 4.5, kind: 'text', note: s[2] === 'disabled' ? 'disabled text is exempt' : undefined };
  if (s[1] === 'canvas' || s[1] === 'surface') return { against: 'color.text.primary', min: 4.5, kind: 'text', note: 'primary text on this surface' };
  if (s[1] === 'border' || s[1] === 'focus' || s[1] === 'brand') return { against: 'color.surface.default', min: s[1] === 'border' && s[2] === 'subtle' ? 0 : 3, kind: 'non-text', note: s[2] === 'subtle' ? 'decorative divider, no minimum' : undefined };
  if (last === 'text') return byPath.has(`${parent}.background`) ? { against: `${parent}.background`, min: 4.5, kind: 'text' } : { against: 'color.surface.default', min: 4.5, kind: 'text' };
  if (last.startsWith('background')) {
    const fg = byPath.has(`${parent}.text`) ? `${parent}.text` : 'color.text.primary';
    return { against: fg, min: 4.5, kind: 'text', note: 'its text on this fill' };
  }
  if (last === 'icon' || last === 'border') return { against: byPath.has(`${parent}.background`) ? `${parent}.background` : 'color.surface.default', min: 3, kind: 'non-text' };
  return null;
}
