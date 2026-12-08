/*
 * VCube Page Template behaviour. No dependencies.
 * - Scrolled state for the header shadow (D14)
 * - Modal navigation drawer (native <dialog>): initial focus on the current destination,
 *   Esc / scrim / close button dismiss, focus returns to the Menu Button (D3)
 * - Search trigger below 1024, Pages panel toggle, page-level overflow menu, scrollable tabs,
 *   filters sheet
 */
const root = document.documentElement;
const $ = (sel, scope = document) => scope.querySelector(sel);
const $$ = (sel, scope = document) => [...scope.querySelectorAll(sel)];
const TABLET = 768;
const DESKTOP = 1024;
const WIDE = 1440;

// Demo and test hooks: ?theme=dark|light  &density=compact|spacious
const params = new URLSearchParams(location.search);
if (params.get('theme')) root.dataset.theme = params.get('theme');
if (params.get('density')) root.dataset.density = params.get('density');

/* ---------- Scrolled state: shadow only once the page has scrolled ---------- */
function initScrollState() {
  const top = $('.shell-top');
  if (!top) return;
  const set = (scrolled) => { top.dataset.scrolled = scrolled ? 'true' : 'false'; };
  const sentinel = $('.scroll-sentinel');
  if ('IntersectionObserver' in window && sentinel) {
    new IntersectionObserver(([entry]) => set(!entry.isIntersecting), { threshold: 0 }).observe(sentinel);
  } else {
    const onScroll = () => set(window.scrollY > 0);
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
}

/* ---------- Navigation drawer ---------- */
function initDrawer() {
  const dialog = $('#nav-drawer');
  const opener = $('#menu-button');
  if (!dialog || !opener) return;
  let invoker = null;
  const open = () => {
    invoker = document.activeElement instanceof HTMLElement ? document.activeElement : opener;
    dialog.showModal();
    opener.setAttribute('aria-expanded', 'true');
    root.classList.add('drawer-open');
    const target = $('[aria-current="page"]', dialog) || $('a, button', dialog);
    target?.focus();
  };
  const close = () => { if (dialog.open) dialog.close(); };
  dialog.addEventListener('close', () => {
    opener.setAttribute('aria-expanded', 'false');
    root.classList.remove('drawer-open');
    (invoker && document.contains(invoker) ? invoker : opener).focus();
  });
  opener.addEventListener('click', open);
  $('[data-drawer-close]', dialog)?.addEventListener('click', close);
  // Scrim click: a click outside the dialog's box lands on the dialog element itself
  dialog.addEventListener('click', (e) => {
    const r = dialog.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!inside) close();
  });
  // Close when the viewport grows to where the rail replaces the drawer
  matchMedia(`(min-width: ${TABLET}px)`).addEventListener('change', (m) => { if (m.matches) close(); });
}

/* ---------- Search: icon below 1024 expands a panel; Esc returns focus to the icon ---------- */
function initSearch() {
  const trigger = $('#search-trigger');
  const panel = $('#search-panel');
  if (!trigger || !panel) return;
  const input = $('input', panel);
  const open = () => { panel.hidden = false; trigger.setAttribute('aria-expanded', 'true'); input.focus(); };
  const close = (returnFocus = true) => {
    panel.hidden = true; trigger.setAttribute('aria-expanded', 'false');
    if (returnFocus) trigger.focus();
  };
  trigger.addEventListener('click', open);
  $('[data-search-close]', panel)?.addEventListener('click', () => close());
  panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
  matchMedia(`(min-width: ${DESKTOP}px)`).addEventListener('change', (m) => { if (m.matches && !panel.hidden) close(false); });
}

/* ---------- Pages panel: shown from 1440, hidden 1024-1439; toggle keeps focus on a toggle ---------- */
function initPagesPanel() {
  const panel = $('#pages-panel');
  const hide = $('#hide-pages');
  const show = $('#show-pages');
  if (!panel || !hide || !show) return;
  const apply = (shown, moveFocus) => {
    panel.hidden = !shown;
    show.hidden = shown;
    show.setAttribute('aria-expanded', String(shown));
    hide.setAttribute('aria-expanded', String(shown));
    if (moveFocus) (shown ? hide : show).focus();
  };
  apply(innerWidth >= WIDE, false);
  hide.addEventListener('click', () => apply(false, true));
  show.addEventListener('click', () => apply(true, true));
}

/* ---------- Page-level overflow menu (below 1024 only, D12) ---------- */
function initOverflow() {
  const trigger = $('#overflow-trigger');
  const menu = $('#overflow-menu');
  if (!trigger || !menu) return;
  const close = (returnFocus) => { menu.hidden = true; trigger.setAttribute('aria-expanded', 'false'); if (returnFocus) trigger.focus(); };
  trigger.addEventListener('click', () => {
    const willOpen = menu.hidden;
    menu.hidden = !willOpen;
    trigger.setAttribute('aria-expanded', String(willOpen));
    if (willOpen) $('button', menu)?.focus();
  });
  menu.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(true); });
  document.addEventListener('click', (e) => { if (!menu.hidden && !menu.contains(e.target) && !trigger.contains(e.target)) close(false); });
  matchMedia(`(min-width: ${DESKTOP}px)`).addEventListener('change', (m) => { if (m.matches) close(false); });
}

/* ---------- Tabs: roving tabindex, arrow keys, scroll the selected tab into view ---------- */
function initTabs() {
  for (const list of $$('[role="tablist"]')) {
    const tabs = $$('[role="tab"]', list);
    const select = (tab, focus) => {
      tabs.forEach((t) => { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
      tab.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
      if (focus) tab.focus();
      const filter = tab.dataset.filter;
      for (const row of $$('[data-status]')) {
        const s = row.dataset.status;
        row.hidden = !!filter && filter !== 'all' && (filter === 'open' ? s === 'closed' : s !== filter);
      }
      const count = $('[data-visible-count]');
      if (count) count.textContent = String($$('[data-status]').filter((r) => !r.hidden).length);
    };
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => select(tab, false));
      tab.addEventListener('keydown', (e) => {
        const i = tabs.indexOf(tab);
        const next = { ArrowRight: tabs[(i + 1) % tabs.length], ArrowLeft: tabs[(i - 1 + tabs.length) % tabs.length], Home: tabs[0], End: tabs[tabs.length - 1] }[e.key];
        if (next) { e.preventDefault(); select(next, true); }
      });
    });
  }
}

/* ---------- Filters sheet (below 1024) ---------- */
function initFiltersSheet() {
  const sheet = $('#filters-sheet');
  const trigger = $('#filters-trigger');
  if (!sheet || !trigger) return;
  trigger.addEventListener('click', () => { sheet.showModal(); $('select, input, button', sheet)?.focus(); });
  sheet.addEventListener('close', () => trigger.focus());
  $$('[data-sheet-close]', sheet).forEach((b) => b.addEventListener('click', () => sheet.close()));
  sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });
}

initScrollState();
initDrawer();
initSearch();
initPagesPanel();
initOverflow();
initTabs();
initFiltersSheet();
