"""Browser checks for the documentation framework: page registry and review labels, deep links to sections,
the On this page navigation, keyboard use, theme and density controls, the focusable scroll regions, and mobile navigation.

Called from verify_dsm.py; also runnable on its own through run_docs.py. Screen-reader output is NOT covered.
"""
import re

from header_controls import choose

PAGES_WITH_STATUS = ['buttons/button', 'cards/card', 'avatar/avatar', 'navigation/left-navigation', 'patterns/notifications', 'foundations/colors']


def run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser=None):
    def go(route, width=1440, height=900):
        page.set_viewport_size({'width': width, 'height': height})
        page.goto('about:blank'); page.goto(BASE + '#/' + route); page.wait_for_load_state('networkidle'); page.wait_for_timeout(350)

    # ------------------------------------------------------------------ Structure: every page is reachable, has one h1 and unique ids
    go('overview')
    hrefs = page.eval_on_selector_all('#manual-nav li a', 'els => els.map(a => a.getAttribute("href"))')
    check('Docs: sidebar lists the documentation pages and every component page', len(hrefs) >= 31 and len(hrefs) == len(set(hrefs)), str(len(hrefs)))
    bad = []
    for h in hrefs:
        page.goto('about:blank'); page.goto(BASE + h); page.wait_for_timeout(250)
        info = page.evaluate("""() => { const ids = [...document.querySelectorAll('main [id]')].map(e => e.id); return [document.querySelectorAll('main h1').length, ids.length - new Set(ids).size, document.documentElement.scrollWidth - document.documentElement.clientWidth]; }""")
        if info[0] != 1 or info[1] != 0 or info[2] > 1: bad.append((h, info))
    check('Docs: every page has exactly one h1, no duplicate ids and no horizontal page overflow at 1440px', not bad, str(bad[:3]))

    # ------------------------------------------------------------------ Review labels
    for route in PAGES_WITH_STATUS:
        go(route)
        st = page.get_by_test_id('doc-status')
        check(f'Docs: {route} shows a review label as text with its note', st.is_visible() and re.search(r'Design approved|Approved, open items|Awaiting review', st.inner_text()) is not None, st.inner_text() if st.count() else 'missing')
    go('buttons/button')
    glance = page.get_by_test_id('at-a-glance').inner_text()
    check('Docs: component pages show At a glance with import, source and Figma link', 'Import' in glance and 'Source' in glance and 'Figma' in glance and page.get_by_test_id('at-a-glance').get_by_role('link').count() == 1, glance[:120])
    nav = page.get_by_role('navigation', name='Manual')
    heights = page.eval_on_selector_all('#manual-nav li a', 'els => els.map(a => Math.round(a.getBoundingClientRect().height))')
    check('Docs: the sidebar holds plain page names (no status chips) and no item wraps onto a second line', page.locator('#manual-nav [data-nav-status]').count() == 0 and nav.get_by_role('link', name='Button', exact=True).count() == 1 and heights and max(heights) <= 40, str(sorted(set(heights))))
    check('Docs: the review note sits under the intro on the page', 'Dark-mode primary fill' in page.get_by_test_id('doc-status-note').inner_text())
    lockup = page.locator('#manual-nav [data-vc-component=logo-container] a[data-vc-part=home-link]')
    check('Docs: the VantageCube logo lockup tops the sidebar: one home link named "VantageCube home" to the overview, empty image alt', lockup.count() == 1 and lockup.get_attribute('aria-label') == 'VantageCube home' and lockup.get_attribute('href') == '#/overview' and all(i.get_attribute('alt') == '' for i in lockup.locator('img').all()))
    bl = page.evaluate("() => { const l = document.querySelector('[data-testid=brand-lockup]').getBoundingClientRect(), h = document.querySelector('body header').getBoundingClientRect(); return [Math.round(l.top), Math.round(l.height), Math.round(l.bottom), Math.round(h.top), Math.round(h.height), Math.round(h.bottom)]; }")
    check('Docs: the logo area and the top bar have the same height and share one bottom line (80 px)', bl[1] == bl[4] == 80 and bl[2] == bl[5] and bl[0] == bl[3] == 0, str(bl))
    check('Docs: the top bar offers Brand and Appearance only (no Density control)', page.locator('header select').count() == 2 and page.locator('header select[name=density]').count() == 0 and not page.get_by_role('combobox', name='Density').count())

    # ------------------------------------------------------------------ Deep links
    go('foundations/colors/primitive-ramps')
    top = page.evaluate("document.getElementById('primitive-ramps').getBoundingClientRect().top")
    check('Docs: #/page/section scrolls the section into view below the sticky header', 0 <= top < 200, str(top))
    check('Docs: the deep link focuses the section heading and keeps the page title', page.evaluate("document.activeElement.id") == 'primitive-ramps-h' and page.locator('main h1').inner_text() == 'Colors')
    page.reload(); page.wait_for_timeout(500)
    top = page.evaluate("document.getElementById('primitive-ramps').getBoundingClientRect().top")
    check('Docs: reloading a section URL keeps the section', 0 <= top < 200, str(top))
    page.goto(BASE + '#/forms/select/no-such-section'); page.wait_for_timeout(300)
    check('Docs: an unknown section still shows its page', page.locator('main h1').inner_text() == 'Select')
    page.goto(BASE + '#/no-such-page'); page.wait_for_timeout(300)
    check('Docs: an unknown page falls back to the overview', page.locator('main h1').inner_text() == 'VCube Design System Manual')
    go('forms/select')
    link = page.locator('main section h2 a').first
    link.focus(); page.keyboard.press('Enter'); page.wait_for_timeout(300)
    check('Docs: a section permalink works from the keyboard and updates the address', re.search(r'#/forms/select/[a-z0-9-]+$', page.url) is not None, page.url)

    # ------------------------------------------------------------------ On this page
    go('avatar/avatar', 1600, 900)
    rail = page.get_by_test_id('toc-rail')
    check('Docs: 1600px shows the On this page rail and hides the inline list', rail.is_visible() and not page.get_by_test_id('toc-inline').is_visible())
    rail.locator('a').nth(3).click(); page.wait_for_timeout(400)
    check('Docs: choosing an On this page link deep links and marks the current section', re.search(r'#/avatar/avatar/[a-z0-9-]+$', page.url) is not None and rail.locator('[aria-current="location"]').count() == 1, page.url)
    go('avatar/avatar', 1440, 900)
    check('Docs: 1440px shows the inline On this page list, not the rail', page.get_by_test_id('toc-inline').is_visible() and not page.get_by_test_id('toc-rail').is_visible())

    # ------------------------------------------------------------------ Keyboard and controls
    go('overview')
    page.reload(); page.wait_for_timeout(300)
    page.keyboard.press('Tab')
    check('Docs: the first Tab stop is the skip link and Enter moves focus to the content', page.evaluate("document.activeElement.textContent") == 'Skip to content' and (page.keyboard.press('Enter') or True) and page.evaluate("document.activeElement.id") == 'main')
    page.locator('#manual-nav a[href="#/foundations/tokens"]').click(); page.wait_for_timeout(300)
    check('Docs: choosing a page moves focus to the content', page.evaluate("document.activeElement.id") == 'main')
    page.get_by_label('Search tokens').fill('action-primary'); page.wait_for_timeout(200)
    check('Docs: the token search returns matches', page.locator('main table').last.locator('tbody tr').count() > 0)
    go('cards/card')
    choose(page, 'Dark'); choose(page, 'Custom'); choose(page, 'Compact')  # density: stored preference, then reload
    got = page.evaluate("[document.documentElement.dataset.vcBrand, document.documentElement.dataset.vcAppearance, document.documentElement.dataset.vcDensity]")
    check('Docs: Brand, Appearance and Density controls set their attributes on a section page', got == ['custom', 'dark', 'compact'], str(got))
    page.reload(); page.wait_for_timeout(300)
    got = page.evaluate("[document.documentElement.dataset.vcBrand, document.documentElement.dataset.vcAppearance, document.documentElement.dataset.vcDensity]")
    check('Docs: the theme and density choice persists across a reload', got == ['custom', 'dark', 'compact'], str(got))
    choose(page, 'VCube'); choose(page, 'Light'); choose(page, 'Comfortable')

    # ------------------------------------------------------------------ Sidebar hierarchy, smooth anchors, ramps, option Selects
    go('foundations/colors')
    h = page.evaluate("""() => { const g = document.querySelector('#manual-nav [data-nav-group]'); const l = document.querySelector('#manual-nav li a'); const a = getComputedStyle(g), b = getComputedStyle(l);
      return [parseFloat(a.fontSize), parseFloat(b.fontSize), a.color, getComputedStyle(l.querySelector('span') || l).color, parseInt(a.fontWeight), parseInt(b.fontWeight)]; }""")
    check('Docs: sidebar group titles are larger, heavier and darker than the page links', h[0] > h[1] and h[4] > h[5] and h[2] != h[3], str(h))
    rows = page.evaluate("""() => [...document.querySelectorAll('[data-testid=ramp-steps]')].map(g => { const tops = [...g.children].map(c => Math.round(c.getBoundingClientRect().top)); const per = tops.filter(t => t === tops[0]).length; const hex = [...g.querySelectorAll('button span.whitespace-nowrap')].every(e => e.getBoundingClientRect().height < 20); return [per, hex]; })""")
    check('Docs: every color ramp shows four swatches per row (4 + 4 + 3), and no hex value wraps', len(rows) >= 5 and all(r[0] == 4 and r[1] for r in rows), str(rows))
    page.set_viewport_size({'width': 1440, 'height': 900})
    page.evaluate("window.scrollTo(0, 0)")
    page.locator('a[href="#/foundations/colors/brand-slot"]').first.evaluate("(e) => e.click()") if page.locator('a[href="#/foundations/colors/brand-slot"]').count() else None
    samples = []
    for _ in range(6):
        samples.append(page.evaluate("Math.round(window.scrollY)")); page.wait_for_timeout(40)
    page.wait_for_timeout(900)
    end = page.evaluate("Math.round(window.scrollY)")
    mid = [x for x in samples if 0 < x < end]
    check('Docs: moving to a section of the same page glides (intermediate scroll positions), and arrives', end > 400 and len(mid) >= 1, str((samples, end)))
    ctx2 = browser.new_context(viewport={'width': 1440, 'height': 900}, reduced_motion='reduce'); rp = ctx2.new_page()
    rp.goto(BASE + '#/foundations/colors'); rp.wait_for_timeout(500)
    rp.evaluate("location.hash = '#/foundations/colors/brand-slot'"); rp.wait_for_timeout(120)
    jumped = rp.evaluate("Math.round(window.scrollY)")
    check('Docs: with reduced motion the same move jumps straight to the section', jumped > 400, str(jumped)); ctx2.close()
    for route, label in [('buttons/button', 'Type'), ('forms/select', 'Popup'), ('foundations/density-responsive', 'Preview density'), ('cards/card', 'Appearance'), ('branding/logo-container', 'Placement'), ('tables/data-table', 'Container')]:
        go(route)
        lab = page.locator('main').get_by_label(label, exact=True).first
        check(f'Docs: {route} chooses "{label}" with the approved Select, not a toggle group', lab.evaluate("(e) => e.tagName") == 'SELECT' and page.locator('main fieldset:has(legend.sr-only) input[type=radio]').count() == 0, str(page.locator('main fieldset input[type=radio]').count()))

    # ------------------------------------------------------------------ Scroll regions
    go('guidelines', 390, 844)
    regions = page.evaluate("[...document.querySelectorAll('main [data-scroll-region]')].map(e => [e.tabIndex, e.getAttribute('role'), e.getAttribute('aria-label')])")
    labels = [r[2] for r in regions]
    check('Docs: at 390px tables that scroll sideways are focusable named regions with unique names', len(regions) >= 1 and all(r[0] == 0 and r[1] == 'region' and r[2] for r in regions) and len(labels) == len(set(labels)), str(regions[:2]))

    # ------------------------------------------------------------------ Mobile navigation and overflow
    go('overview', 390, 844)
    check('Docs: 390px hides the sidebar and shows Menu', not page.locator('#manual-nav').is_visible() and page.get_by_role('button', name='Menu', exact=True).is_visible())
    page.get_by_role('button', name='Menu', exact=True).click(); page.wait_for_timeout(200)
    page.locator('#manual-nav a[href="#/avatar/avatar"]').click(); page.wait_for_timeout(400)
    check('Docs: choosing a page in the mobile menu closes it and shows the page', not page.locator('#manual-nav').is_visible() and page.locator('main h1').inner_text() == 'Avatar')
    toc = page.get_by_test_id('toc-inline')
    toc.locator('summary').click()
    box = toc.locator('ul').bounding_box()
    check('Docs: the inline On this page list opens as a popover that stays inside the viewport', toc.locator('ul').is_visible() and box['x'] >= 0 and box['x'] + box['width'] <= 390, str(box))
    page.keyboard.press('Escape'); page.wait_for_timeout(100)
    check('Docs: Escape closes the inline list and returns focus to its summary', not toc.locator('ul').is_visible() and page.evaluate("document.activeElement.tagName") == 'SUMMARY')
    toc.locator('summary').click()
    toc.locator('a').nth(2).click(); page.wait_for_timeout(400)
    check('Docs: the inline On this page list deep links on a phone and closes', re.search(r'#/avatar/avatar/[a-z0-9-]+$', page.url) is not None and not toc.locator('ul').is_visible(), page.url)
    over = []
    for w in (320, 390):
        for route in ('overview', 'getting-started', 'guidelines', 'accessibility', 'foundations/tokens', 'components', 'status'):
            go(route, w, 800)
            o = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
            if o > 1: over.append((w, route, o))
    check('Docs: no page-level horizontal overflow at 320 and 390px on the documentation pages', not over, str(over))
    go('overview')

    # ------------------------------------------------------------------ Avatar Button and Breadcrumb pages
    go('buttons/avatar-button')
    btn = page.locator('[data-testid="avatar-button-playground"]')
    box = btn.bounding_box()
    check('Avatar Button page: Avatar and name is 48 px high and Avatar only is 44 × 44',
          round(box['height']) == 48 and (lambda b: round(b['width']) == 44 and round(b['height']) == 44)(page.locator('[data-testid="avatar-button-layouts-page"] button').first.bounding_box()), str(box))
    btn.click(); page.wait_for_timeout(120)
    check('Avatar Button page: pressing the playground button toggles aria-expanded', btn.get_attribute('aria-expanded') == 'true')
    menu_btn = page.locator('[data-testid="avatar-button-menu-demo"]')
    menu_btn.click(); page.wait_for_timeout(250)
    check('Avatar Button page: the account menu opens from the button', page.locator('[role="menu"]').count() == 1 and menu_btn.get_attribute('aria-expanded') == 'true')
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    check('Avatar Button page: Escape closes the menu and returns focus to the button', page.locator('[role="menu"]').count() == 0 and page.evaluate("document.activeElement.getAttribute('data-testid')") == 'avatar-button-menu-demo')
    fails = []
    for brand in ('VCube', 'Custom'):
        for app in ('Light', 'Dark'):
            choose(page, brand); choose(page, app)
            for tid in ('avatar-button-contrast',):
                if '✗' in page.locator(f'[data-testid="{tid}"]').inner_text(): fails.append((brand, app, tid))
    choose(page, 'VCube'); choose(page, 'Light')
    check('Avatar Button page: every measured contrast pair passes in all four themes', not fails, str(fails))
    go('navigation/breadcrumb')
    fails = []
    for brand in ('VCube', 'Custom'):
        for app in ('Light', 'Dark'):
            choose(page, brand); choose(page, app)
            if '✗' in page.locator('[data-testid="breadcrumb-contrast"]').inner_text(): fails.append((brand, app))
    choose(page, 'VCube'); choose(page, 'Light')
    check('Breadcrumb page: every measured contrast pair passes in all four themes', not fails, str(fails))
    check('Breadcrumb page: documentation only, so it has no live example and says so', page.locator('main button').count() == 0 and 'no live example' in page.locator('main').inner_text())
    over = []
    for route in ('buttons/avatar-button', 'navigation/breadcrumb'):
        for w in (320, 375, 1440):
            go(route, w, 800)
            o = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
            if o > 1: over.append((route, w, o))
    check('Avatar Button and Breadcrumb pages: no page-level horizontal overflow at 320, 375 and 1440px', not over, str(over))
    go('components')
    idx = page.locator('[data-testid="component-index"]').inner_text()
    check('Component index: Avatar Button is in the library table and Breadcrumb is not', 'Avatar Button' in idx and 'Breadcrumb' not in idx)
    go('overview')
