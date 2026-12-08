// End-to-end checks for the page template. Requires Playwright (preinstalled in CI images):
//   npm test
import { createRequire } from 'node:module';
import { start } from '../scripts/serve.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`); };
const near = (a, b, tol = 1.5) => Math.abs(a - b) <= tol;

const server = await start(4180);
const base = 'http://localhost:4180';
const browser = await chromium.launch();

async function open(path, viewport, opts = {}) {
  const ctx = await browser.newContext({ viewport, hasTouch: !!opts.touch, isMobile: !!opts.touch, colorScheme: opts.colorScheme || 'light' });
  const page = await ctx.newPage();
  await page.goto(`${base}/${path}`);
  return { ctx, page };
}
const shadow = (page) => page.evaluate(() => getComputedStyle(document.querySelector('.global-header')).boxShadow);
const addHeight = (page, px) => page.evaluate((h) => { const d = document.createElement('div'); d.style.height = h + 'px'; d.id = 'filler'; document.querySelector('.workspace').append(d); }, px);

/* ---- Desktop 1440 x 900 ---- */
{
  const { ctx, page } = await open('order-details.html', { width: 1440, height: 900 });
  // Short content: card ends 16 px above the window bottom
  const ws = await page.locator('.workspace').boundingBox();
  check('short content: workspace card ends 16 px above the window bottom', near(ws.y + ws.height, 900 - 16), `bottom=${ws.y + ws.height}`);
  check('short content: no document scroll', await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight));
  check('at rest: header has border and no shadow', (await shadow(page)) === 'none');
  const hdr = await page.locator('.global-header').boundingBox();
  check('header is 64 px tall', near(hdr.height, 64));
  check('16 px gap between header and workspace', near(ws.y - (hdr.y + hdr.height), 16), `gap=${ws.y - (hdr.y + hdr.height)}`);
  // Long content
  await addHeight(page, 1800);
  await page.evaluate(() => scrollTo(0, 600));
  await page.waitForTimeout(300);
  check('scrolled: header stays pinned at the top', near((await page.locator('.global-header').boundingBox()).y, 0));
  check('scrolled: header shadow appears', (await shadow(page)) !== 'none', await shadow(page));
  const nav = await page.locator('.left-nav').boundingBox();
  check('scrolled: rail stays sticky at viewport height', near(nav.y, 80) && near(nav.height, 900 - 80 - 16), `y=${nav.y} h=${nav.height}`);
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(300);
  check('back at top: shadow removed', (await shadow(page)) === 'none');
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await page.waitForTimeout(300);
  const wsEnd = await page.locator('.workspace').boundingBox();
  check('end of page: card bottom 16 px above the window bottom', near(wsEnd.y + wsEnd.height, 900 - 16), `bottom=${wsEnd.y + wsEnd.height}`);
  check('single scroll container: workspace is not a scroller', await page.evaluate(() => { const o = getComputedStyle(document.querySelector('.workspace')).overflowY; return o === 'visible'; }));
  // Focus not obscured: tab to a far link, it must sit below the sticky header
  // A link high in the document, focused while the page is scrolled far below it
  await page.evaluate(() => { const a = document.createElement('a'); a.href = '#'; a.id = 'far'; a.textContent = 'far link'; document.querySelector('#filler').before(a); });
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(300);
  await page.evaluate(() => document.querySelector('#far').focus());
  await page.waitForTimeout(400);
  const far = await page.locator('#far').boundingBox();
  check('focused element is not hidden behind the sticky header (scroll-padding)', far.y >= 80, `y=${far.y}`);
  await ctx.close();
}

/* ---- Skip link and keyboard order ---- */
{
  const { ctx, page } = await open('internal-exchange.html', { width: 1440, height: 900 });
  await page.keyboard.press('Tab');
  check('first Tab stop is the skip link', await page.evaluate(() => document.activeElement.className === 'skip-link'));
  check('skip link is visible on focus', (await page.locator('.skip-link').boundingBox()).y >= 0);
  await page.keyboard.press('Enter');
  check('skip link moves focus to main', await page.evaluate(() => document.activeElement.id === 'main'));
  const order = [];
  await page.evaluate(() => document.activeElement.blur());
  await page.goto(`${base}/internal-exchange.html`);
  for (let i = 0; i < 9; i++) { await page.keyboard.press('Tab'); order.push(await page.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.textContent.trim().slice(0, 20))); }
  check('keyboard order: skip → logo → search → notifications → account → rail', /VantageCube home/.test(order[1]) && /Search/.test(order[2]) && /Notifications/.test(order[3]) && /Account/.test(order[4]), order.join(' | '));
  check('landmarks: banner, navigation, main, one h1', await page.evaluate(() => !!document.querySelector('header') && document.querySelectorAll('nav').length >= 2 && document.querySelectorAll('main').length === 1 && document.querySelectorAll('h1').length === 1));
  // pages panel defaults at 1440: shown
  check('pages panel shown at 1440', await page.locator('#pages-panel').isVisible());
  // tabs: arrow keys
  await page.locator('[role="tab"][aria-selected="true"]').focus();
  await page.keyboard.press('ArrowRight');
  check('tabs: ArrowRight selects the next tab and filters rows', await page.evaluate(() => document.activeElement.textContent === 'Awaiting approval' && [...document.querySelectorAll('tbody tr')].filter((r) => !r.hidden).length === 1));
  await ctx.close();
}

/* ---- Pages panel hidden 1024-1439, toggle keeps focus ---- */
{
  const { ctx, page } = await open('internal-exchange.html', { width: 1200, height: 800 });
  check('pages panel hidden at 1200', await page.locator('#pages-panel').isHidden());
  await page.locator('#show-pages').click();
  check('show pages: panel opens and focus moves to the hide toggle', (await page.locator('#pages-panel').isVisible()) && (await page.evaluate(() => document.activeElement.id === 'hide-pages')));
  check('desktop shows search field, page-level overflow hidden at ≥1024', (await page.locator('.search-field.inline').isVisible()) && (await page.locator('#overflow-trigger').isHidden()));
  await ctx.close();
}

/* ---- Table: pinned Select + Order ---- */
{
  const { ctx, page } = await open('internal-exchange.html', { width: 1100, height: 800 });
  await page.locator('.table-region').evaluate((el) => { el.scrollLeft = 400; });
  await page.waitForTimeout(100);
  const sel = await page.locator('thead .pin-select').boundingBox(), ord = await page.locator('thead .pin-order').boundingBox(), reg = await page.locator('.table-region').boundingBox();
  check('table scrolls horizontally inside its region', await page.locator('.table-region').evaluate((el) => el.scrollWidth > el.clientWidth && el.scrollLeft > 0));
  check('Select and Order stay pinned while scrolled', near(sel.x, reg.x + 1, 2) && near(ord.x, reg.x + 1 + 44, 2), `sel=${sel.x - reg.x} ord=${ord.x - reg.x}`);
  check('table region is focusable and labelled', await page.evaluate(() => { const r = document.querySelector('.table-region'); return r.tabIndex === 0 && r.getAttribute('role') === 'region' && !!r.getAttribute('aria-label'); }));
  check('page itself never scrolls sideways', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await ctx.close();
}

/* ---- Tablet 800: rail only, search icon, overflow ---- */
{
  const { ctx, page } = await open('internal-exchange.html', { width: 800, height: 900 });
  check('tablet: rail visible, pages panel hidden', (await page.locator('.rail').isVisible()) && (await page.locator('#pages-panel').isHidden()));
  check('tablet: menu button hidden, search is an icon', (await page.locator('#menu-button').isHidden()) && (await page.locator('#search-trigger').isVisible()));
  check('tablet: page-level overflow menu appears below 1024', await page.locator('#overflow-trigger').isVisible());
  await page.locator('#search-trigger').click();
  check('search icon opens the field and moves focus into it', await page.evaluate(() => document.activeElement.closest('#search-panel') !== null));
  await page.keyboard.press('Escape');
  check('Esc closes search and returns focus to the icon', await page.evaluate(() => document.activeElement.id === 'search-trigger'));
  await ctx.close();
}

/* ---- Mobile 375: drawer, touch targets, sticky header, reflow ---- */
{
  const { ctx, page } = await open('internal-exchange.html', { width: 375, height: 700 }, { touch: true });
  check('mobile: rail hidden, Menu Button visible', (await page.locator('.left-nav').isHidden()) && (await page.locator('#menu-button').isVisible()));
  const sizes = await page.evaluate(() => [...document.querySelectorAll('.global-header .icon-button, .global-header .account, .global-header .logo')].filter((e) => e.offsetParent).map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
  check('mobile: header controls are at least 44 × 44', sizes.every(([w, h]) => w >= 44 && h >= 44), JSON.stringify(sizes));
  const ws = await page.locator('.workspace').boundingBox();
  check('mobile: no gap between header and workspace; card full width', near(ws.y, 64) && near(ws.width, 375), `y=${ws.y} w=${ws.width}`);
  check('mobile: breadcrumb collapses to the parent', await page.evaluate(() => [...document.querySelectorAll('.breadcrumb li')].filter((l) => l.offsetParent).length === 1));
  check('mobile: tabs scroll horizontally, page does not', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.locator('#menu-button').focus();
  await page.locator('#menu-button').click();
  check('drawer: opens as a modal dialog', await page.evaluate(() => document.querySelector('#nav-drawer').open && document.documentElement.classList.contains('drawer-open')));
  check('drawer: initial focus is on the current destination', await page.evaluate(() => document.activeElement.getAttribute('aria-current') === 'page' && !!document.activeElement.closest('#nav-drawer')));
  await page.keyboard.press('Escape');
  check('drawer: Esc closes and focus returns to the Menu Button', await page.evaluate(() => !document.querySelector('#nav-drawer').open && document.activeElement.id === 'menu-button'));
  await page.locator('#menu-button').click();
  await page.mouse.click(360, 400);
  check('drawer: scrim click closes and returns focus', await page.evaluate(() => !document.querySelector('#nav-drawer').open && document.activeElement.id === 'menu-button'));
  await page.locator('#menu-button').click();
  await page.locator('[data-drawer-close]').click();
  check('drawer: close button returns focus to the Menu Button', await page.evaluate(() => document.activeElement.id === 'menu-button'));
  // document scroll + sticky header + shadow
  await addHeight(page, 2000);
  await page.evaluate(() => scrollTo(0, 500)); await page.waitForTimeout(300);
  check('mobile: header sticky with shadow after scrolling', near((await page.locator('.global-header').boundingBox()).y, 0) && (await shadow(page)) !== 'none');
  await ctx.close();
}

/* ---- Reflow at 320 and short viewport release ---- */
{
  const { ctx, page } = await open('global-dashboard.html', { width: 320, height: 640 }, { touch: true });
  check('reflow at 320: no horizontal page scroll', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await ctx.close();
  const c2 = await open('global-dashboard.html', { width: 1024, height: 400 });
  const pos = await c2.page.evaluate(() => getComputedStyle(document.querySelector('.shell-top')).position);
  check('short viewport (400 px high): sticky header is released', pos === 'static', pos);
  await c2.ctx.close();
}

/* ---- Dark theme: much darker shadow ---- */
{
  const { ctx, page } = await open('order-details.html?theme=dark', { width: 1440, height: 900 });
  await addHeight(page, 1800); await page.evaluate(() => scrollTo(0, 600)); await page.waitForTimeout(300);
  const s = await shadow(page);
  check('dark: scrolled shadow uses near-black values', /rgba?\(0, 0, 0/.test(s), s);
  const bg = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--color-canvas-default').trim());
  check('dark: semantic tokens switch', bg === '#0d1825', bg);
  await ctx.close();
  const l = await open('order-details.html', { width: 1440, height: 900 });
  await addHeight(l.page, 1800); await l.page.evaluate(() => scrollTo(0, 600)); await l.page.waitForTimeout(300);
  check('light: scrolled shadow is the soft dark-blue grey', /rgba?\(15, 20, 28/.test(await shadow(l.page)), await shadow(l.page));
  await l.ctx.close();
}

/* ---- Density ---- */
{
  const { ctx, page } = await open('internal-exchange.html?density=compact', { width: 1440, height: 900 });
  const h = await page.evaluate(() => getComputedStyle(document.querySelector('.field')).minHeight);
  check('compact density: control height 32 px', h === '32px', h);
  await ctx.close();
}

await browser.close();
server.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
