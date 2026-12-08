// Inline SVG icons (24 x 24, currentColor). Decorative: hidden from assistive technology.
const svg = (d, extra = '') => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" ${extra}>${d}</svg>`;
export const icons = {
  menu: svg('<path d="M4 6h16M4 12h16M4 18h16"/>'),
  search: svg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'),
  bell: svg('<path d="M6 9a6 6 0 1 1 12 0c0 6 2 7 2 7H4s2-1 2-7z"/><path d="M10 20a2 2 0 0 0 4 0"/>'),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  chevronDown: svg('<path d="M6 9l6 6 6-6"/>', 'class="chevron"'),
  dashboard: svg('<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="5" rx="1"/><rect x="13" y="11" width="7" height="9" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/>'),
  exchange: svg('<path d="M4 8h14l-3-3M20 16H6l3 3"/>'),
  globe: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'),
  settings: svg('<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.5-2.3 1a7 7 0 0 0-2-1.2L14 3h-4l-.6 2.6a7 7 0 0 0-2 1.2l-2.3-1-2 3.5 2 1.5A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.5 2.3-1a7 7 0 0 0 2 1.2L10 21h4l.6-2.6a7 7 0 0 0 2-1.2l2.3 1 2-3.5-2-1.5c.1-.4.1-.8.1-1.2z"/>'),
  filter: svg('<path d="M4 5h16l-6 8v6l-4-2v-4z"/>'),
  more: svg('<circle cx="12" cy="5" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="12" cy="19" r="1.2" fill="currentColor"/>'),
  panelClose: svg('<circle cx="12" cy="12" r="9"/><path d="M13 8l-4 4 4 4"/>'),
  panelOpen: svg('<circle cx="12" cy="12" r="9"/><path d="M11 8l4 4-4 4"/>'),
};
// Placeholder mark. Replace with the official VantageCube logo asset (compact variant for Mobile).
export const logoMark = `<svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true" focusable="false"><path d="M14 2l10 5.5v13L14 26 4 20.5v-13z" fill="currentColor" opacity=".15"/><path d="M14 2l10 5.5L14 13 4 7.5z" fill="currentColor"/><path d="M14 13v13L4 20.5v-13z" fill="currentColor" opacity=".7"/></svg>`;
