import { icons, logoMark } from './icons.mjs';

export const destinations = [
  { id: 'dashboard', label: 'Dashboard', title: 'Global Dashboard', href: 'global-dashboard.html', icon: 'dashboard',
    pages: [{ label: 'Overview', href: 'global-dashboard.html' }] },
  { id: 'internal', label: 'Internal', title: 'Internal Exchange', href: 'internal-exchange.html', icon: 'exchange',
    pages: [{ label: 'Transfer orders', href: 'internal-exchange.html' }, { label: 'Order details', href: 'order-details.html' }] },
  { id: 'external', label: 'External', title: 'External Exchange', href: 'external-exchange.html', icon: 'globe',
    pages: [{ label: 'Purchase orders', href: 'external-exchange.html' }] },
];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function breadcrumb(items, current) {
  const parts = items.map((b, i) => `<li${i === items.length - 1 ? ' class="parent"' : ''}><a href="${esc(b.href)}">${esc(b.label)}</a></li>`);
  parts.push(`<li aria-current="page">${esc(current)}</li>`);
  return `<nav class="breadcrumb" aria-label="Breadcrumb"><ol>${parts.join('')}</ol></nav>`;
}

function actions(list = []) {
  if (!list.length) return '';
  const secondary = list.filter((a) => a.kind !== 'primary');
  const primary = list.filter((a) => a.kind === 'primary');
  return `<div class="page-actions">
    ${secondary.map((a) => `<button type="button" class="btn secondary collapsible">${esc(a.label)}</button>`).join('')}
    ${secondary.length ? `<button type="button" id="overflow-trigger" class="icon-button overflow-trigger" aria-label="More page actions" aria-haspopup="menu" aria-expanded="false" aria-controls="overflow-menu">${icons.more}</button>
    <div id="overflow-menu" class="overflow-menu" role="menu" hidden>${secondary.map((a) => `<button type="button" role="menuitem">${esc(a.label)}</button>`).join('')}</div>` : ''}
    ${primary.map((a) => `<button type="button" class="btn primary">${esc(a.label)}</button>`).join('')}
  </div>`;
}

export function renderPage(page) {
  const dest = destinations.find((d) => d.id === page.destination);
  const railItem = (d) => `<a href="${d.href}"${d.id === dest.id ? ' aria-current="page"' : ''}>${icons[d.icon]}<span>${esc(d.label)}</span></a>`;
  const drawerItem = (d) => `<a href="${d.href}"${d.id === dest.id ? ' aria-current="page"' : ''}>${icons[d.icon]}<span>${esc(d.title)}</span></a>${d.id === dest.id ? `<div class="drawer-sub">${d.pages.map((p) => `<a href="${p.href}"${p.label === page.pageLabel ? ' aria-current="location"' : ''}>${esc(p.label)}</a>`).join('')}</div>` : ''}`;
  const pagesList = dest.pages.map((p) => `<li><a href="${p.href}"${p.label === page.pageLabel ? ' aria-current="page"' : ''}>${esc(p.label)}</a></li>`).join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page.title)} · VantageCube</title>
<meta name="description" content="${esc(page.description || page.title)}">
<link rel="stylesheet" href="css/tokens.css">
<link rel="stylesheet" href="css/page-template.css">
<script type="module" src="js/page-template.js"></script>
</head>
<body>
<a class="skip-link" href="#main">Skip to main content</a>
<div class="shell">
  <div class="scroll-sentinel" aria-hidden="true"></div>
  <div class="shell-top" data-scrolled="false">
    <header class="global-header">
      <button type="button" id="menu-button" class="icon-button menu-button" aria-label="Open navigation menu" aria-haspopup="dialog" aria-expanded="false" aria-controls="nav-drawer">${icons.menu}</button>
      <a class="logo" href="global-dashboard.html" aria-label="VantageCube home">${logoMark}<span class="logo-word">vantage<strong>cube</strong></span></a>
      <div class="header-spacer"></div>
      <div class="search-field inline" role="search">${icons.search}<input type="search" aria-label="Search orders, SKUs, sites" placeholder="Search orders, SKUs, sites"></div>
      <button type="button" id="search-trigger" class="icon-button search-trigger" aria-label="Search" aria-expanded="false" aria-controls="search-panel">${icons.search}</button>
      <button type="button" class="icon-button" aria-label="Notifications, 5 unread">${icons.bell}<span class="badge" aria-hidden="true">5</span></button>
      <button type="button" class="account" aria-label="Account: Paul Smith, Supply Chain Planner" aria-haspopup="menu"><span class="avatar" aria-hidden="true">PR</span><span class="account-text" aria-hidden="true"><span>Paul Smith</span><small>Supply Chain Planner</small></span>${icons.chevronDown}</button>
      <div id="search-panel" class="search-panel" role="search" hidden>
        <div class="search-field">${icons.search}<input type="search" aria-label="Search orders, SKUs, sites" placeholder="Search orders, SKUs, sites"></div>
        <button type="button" class="icon-button" data-search-close aria-label="Close search">${icons.close}</button>
      </div>
    </header>
  </div>
  <div class="shell-body">
    <div class="left-nav">
      <nav class="rail" aria-label="Primary">
        <button type="button" id="show-pages" class="rail-item show-pages" aria-label="Show pages" aria-controls="pages-panel" aria-expanded="false" hidden>${icons.panelOpen}<span>Pages</span></button>
        ${destinations.map(railItem).join('')}
        <span class="rail-spacer"></span>
        <button type="button" class="rail-item rail-settings" aria-label="Settings">${icons.settings}<span>Settings</span></button>
      </nav>
      <nav id="pages-panel" class="pages-panel" aria-label="${esc(dest.title)} pages">
        <div class="pages-panel-header"><span>${esc(dest.title)}</span><button type="button" id="hide-pages" class="icon-button" aria-label="Hide pages" aria-controls="pages-panel" aria-expanded="true">${icons.panelClose}</button></div>
        <ul>${pagesList}</ul>
        <p class="powered">Powered by VantageCube</p>
      </nav>
    </div>
    <main id="main" class="workspace" tabindex="-1">
      <div class="page-header">
        ${page.breadcrumb ? breadcrumb(page.breadcrumb, page.pageLabel || page.title) : ''}
        <div class="title-row">
          <div class="title-block">
            <h1 class="page-title">${esc(page.title)}</h1>
            ${page.meta ? `<p class="page-meta">${page.meta}</p>` : ''}
          </div>
          ${actions(page.actions)}
        </div>
        ${page.filters ? `<div class="page-filters" role="group" aria-label="Page filters">${page.filters}</div>` : ''}
        ${page.tabs || ''}
      </div>
      ${page.content}
    </main>
  </div>
</div>
<dialog id="nav-drawer" class="nav-drawer" aria-labelledby="drawer-title">
  <div class="drawer-header"><span id="drawer-title">VantageCube</span><button type="button" class="icon-button" data-drawer-close aria-label="Close navigation menu">${icons.close}</button></div>
  <nav class="drawer-list" aria-label="Primary">${destinations.map(drawerItem).join('')}</nav>
</dialog>
${page.dialogs || ''}
</body>
</html>
`;
}
export { esc };
