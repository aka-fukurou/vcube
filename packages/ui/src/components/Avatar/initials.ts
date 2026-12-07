/*
 * Initials for an Avatar (Avatar documentation, module 06 "Content rules").
 *  - take the first letter of the first word and of the last word of the display name, by grapheme and aware of script
 *  - a single word gives one letter
 *  - scripts that are not abbreviated by initials (Han, Kana, Hangul, Thai) give ONE character, never two (Gate 3)
 *  - a name with no letters gives "" and the Avatar falls back to the person icon
 * An explicit `initials` prop always wins over this derivation.
 */
const segmenter = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;

/** Splits text into user-perceived characters ("é", emoji and combining sequences stay whole). */
export function graphemes(text: string): string[] {
  return segmenter ? Array.from(segmenter.segment(text), (s) => s.segment) : Array.from(text);
}

const letter = /\p{L}/u;
const unabbreviated = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Thai}]/u;

const firstLetter = (word: string) => graphemes(word).find((g) => letter.test(g)) ?? '';

export function deriveInitials(name: string | undefined): string {
  const words = (name ?? '').trim().split(/\s+/).filter((w) => firstLetter(w));
  if (words.length === 0) return '';
  const first = firstLetter(words[0]);
  if (unabbreviated.test(first)) return first;
  const last = words.length > 1 ? firstLetter(words[words.length - 1]) : '';
  return (first + last).toLocaleUpperCase();
}

export type IdentityHue = 'teal' | 'violet' | 'magenta' | 'forest';
export const IDENTITY_HUES: readonly IdentityHue[] = ['teal', 'violet', 'magenta', 'forest'];

/** A stable hue from an immutable key (a user ID): the same key gives the same hue in every session and brand. */
export function identityHue(key: string): IdentityHue {
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return IDENTITY_HUES[h % IDENTITY_HUES.length];
}
