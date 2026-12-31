"""Browser checks for the Left Navigation (Figma Components / Navigation → Left Navigation 749:11114; Rail Item 743:10564,
Page Item 743:10617, Drawer Row 781:15357, Menu Button 781:15430, Powered by 777:2815).

Called from verify_dsm.py; also runnable on its own through run_navigation.py.
"""

ROUTE = 'navigation/left-navigation'


def run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser=None):
    def go(width=1440, height=900):
        page.set_viewport_size({'width': width, 'height': height})
        page.goto('about:blank')  # a fresh document: same-hash navigation would keep the component state
        page.goto(BASE + '#/' + ROUTE); page.wait_for_load_state('networkidle'); page.wait_for_timeout(250)

    def active():
        return page.evaluate("(() => { const a = document.activeElement; return [a.tagName, a.getAttribute('aria-label') || (a.textContent || '').trim(), a.getAttribute('aria-current')]; })()")

    def bg(sel):
        return to_hex(page.locator(sel).first.evaluate("(e) => getComputedStyle(e).backgroundColor"))

    demo = '[data-testid=ln-demo] '
    nav = demo + '[data-vc-component=left-navigation]'
    rail = nav + ' > nav'
    panel = nav + ' [data-vc-component=left-nav-pages-panel]'

    # ------------------------------------------------------------------ Desktop structure and semantics
    go()
    s = page.evaluate("""(q) => { const n = document.querySelector(q.nav), r = document.querySelector(q.rail), p = document.querySelector(q.panel);
        const box = (e) => { const b = e.getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height)]; };
        const items = [...r.querySelectorAll('[data-vc-component=left-nav-rail-item]')];
        const cur = r.querySelector('a[aria-current]');
        return { pages: n.dataset.pages, rail: box(r)[0], panel: box(p)[0], hidden: getComputedStyle(p).visibility !== 'visible',
          item: box(items[0]), tab: box(items[0].querySelector('a')), curTab: box(cur), curLeft: Math.round(cur.getBoundingClientRect().left - r.getBoundingClientRect().left), curCx: Math.round((() => { const g = document.createRange(); g.selectNodeContents(cur.children[1]); const b = g.getBoundingClientRect(); return b.left + b.width / 2 - r.getBoundingClientRect().left; })()), curLabel: cur.textContent, curAria: cur.getAttribute('aria-current'),
          railName: r.getAttribute('aria-label'), panelName: p.getAttribute('aria-label'),
          pageCur: [...p.querySelectorAll('a[aria-current]')].map((a) => [a.textContent, a.getAttribute('aria-current')]),
          names: items.map((i) => i.querySelector('a').getAttribute('aria-label') || i.querySelector('a').textContent),
          roles: document.querySelectorAll(q.nav + ' [role=tab], ' + q.nav + ' [role=tablist], ' + q.nav + ' [role=menu], ' + q.nav + ' [role=menuitem]').length,
          last: items[items.length - 1].getBoundingClientRect().bottom, first: items[0].getBoundingClientRect().top, railTop: r.getBoundingClientRect().top, railBottom: r.getBoundingClientRect().bottom }; }""",
        {'nav': nav, 'rail': rail, 'panel': panel})
    check('Left Navigation 1440: rail 96 px + Pages panel 224 px, shown by default (Pages = Shown)', s['pages'] == 'shown' and s['rail'] == 96 and s['panel'] == 224 and not s['hidden'], str(s))
    check('Left Navigation: Rail Item 96 × 64, tab 88 × 64; the current tab spans the full 96 px and starts at the rail edge', s['item'] == [96, 64] and s['tab'] == [88, 64] and s['curTab'] == [96, 64] and s['curLeft'] == 0, str([s['item'], s['tab'], s['curTab']]))
    check('Left Navigation: the selected label is centred in its white tab, on the same axis as the unselected labels (rail centre 48 px)', s['curCx'] == 48, str(s['curCx']))
    check('Left Navigation: landmarks "Main" and "External Exchange pages"; no tab, tablist or menu roles', s['railName'] == 'Main' and s['panelName'] == 'External Exchange pages' and s['roles'] == 0, str(s))
    check('Left Navigation: current page aria-current="page"; its destination in the rail aria-current="true"', s['pageCur'] == [['Orders', 'page']] and s['curLabel'] == 'External' and s['curAria'] == 'true', str([s['pageCur'], s['curAria']]))
    check('Left Navigation: shortened rail labels keep the full name (Internal → "Internal Exchange"); Settings pinned to the bottom, 40 px up',
          s['names'] == ['Dashboard', 'Internal Exchange', 'External Exchange', 'Analytics', 'Settings'] and abs(s['railBottom'] - s['last'] - 40) <= 4, str([s['names'], s['last'], s['railBottom']]))
    check('Left Navigation: the first rail item starts 40 px below the top, so the current tab\'s 12 px join has room', abs(s['first'] - s['railTop'] - 40) <= 4, str([s['first'], s['railTop']]))
    ty = page.evaluate("""(q) => { const c = document.querySelector(q + ' a[aria-current] > span:last-child'), d = document.querySelector(q + ' a:not([aria-current]) > span:last-child');
        return [getComputedStyle(c).fontWeight, getComputedStyle(d).fontWeight, getComputedStyle(c).fontSize, getComputedStyle(c).lineHeight]; }""", rail)
    check('Left Navigation: rail labels Label/Status 12/16; current Label/Status strong (600)', ty == ['600', '500', '12px', '16px'], str(ty))
    pi = page.evaluate("""(q) => [...document.querySelectorAll(q + ' a')].map((a) => { const s = getComputedStyle(a); return [Math.round(a.getBoundingClientRect().height), s.fontWeight, s.borderTopLeftRadius]; })""", panel)
    check('Page Item: 44 px high (Comfortable), radius/control; current Heading/Group 600, others Label/Control 500', all(p[0] == 44 and p[2] == '6px' for p in pi) and pi[2][1] == '600' and pi[0][1] == '500', str(pi))

    # ------------------------------------------------------------------ Themes
    for b, a in COMBOS:
        set_theme(page, b, a)
        e = EXP[f'{b}-{a}']
        got = [bg(rail), bg(rail + ' .vc-ln-tab'), bg(panel), bg(panel + ' .vc-ln-tab')]
        want = [e['--vc-left-nav-rail-background'], e['--vc-left-nav-rail-item-background-current'], e['--vc-left-nav-panel-background'], e['--vc-left-nav-panel-item-background-current']]
        wm = page.locator(panel + ' [data-vc-component=powered-by] g').first.evaluate("(g) => getComputedStyle(g).fill")
        check(f'Left Navigation {b}-{a}: rail, current tab, panel and current page fills follow left-nav/*; Powered by wordmark follows its token',
              got == want and to_hex(wm) == e['--vc-left-nav-panel-powered-by-wordmark'], f'{got} vs {want}; {wm}')
        rows = page.get_by_test_id('ln-contrast').locator('tbody tr').evaluate_all("(l) => l.map((r) => r.textContent.includes('✓'))")
        check(f'Left Navigation {b}-{a}: every contrast pairing on the page passes', all(rows) and len(rows) == 12, str(rows))
        page.locator('[data-testid=ln-demo]').screenshot(path=str(SHOTS / f'shot-left-nav-{b}-{a}.png'))
    set_theme(page, 'vcube', 'light')

    # ------------------------------------------------------------------ Keyboard
    first = page.locator(rail + ' a').first
    first.focus(); page.keyboard.press('Shift+Tab'); page.keyboard.press('Tab'); page.wait_for_timeout(200)
    ring = first.evaluate("(a) => { const s = getComputedStyle(a); return [s.outlineStyle, s.outlineWidth, s.outlineOffset, s.outlineColor]; }")
    check('Rail Item: keyboard focus draws a 2 px inset ring in left-nav/rail/item/focus', ring[:3] == ['solid', '2px', '-2px'] and to_hex(ring[3]) == EXP['vcube-light']['--vc-left-nav-rail-item-focus'], str(ring))
    seq = []
    for _ in range(8):
        seq.append(active()[1]); page.keyboard.press('Tab')
    check('Keyboard: Tab goes through the rail (Settings last), then Hide pages, then the pages', seq == ['Dashboard', 'Internal Exchange', 'External Exchange', 'Analytics', 'Settings', 'Hide pages', 'Overview', 'Matches3, 3 new matches'], str(seq))

    hide = page.locator(panel + ' button[aria-label="Hide pages"]')
    ctl = [hide.get_attribute('aria-expanded'), hide.get_attribute('aria-controls') == page.locator(panel).get_attribute('id')]
    hide.focus(); page.keyboard.press('Enter'); page.wait_for_timeout(350)
    after = [page.locator(nav).get_attribute('data-pages'), page.locator(panel).is_hidden(), active()[1], page.locator(rail + ' button').first.get_attribute('aria-expanded')]
    page.keyboard.press('Enter'); page.wait_for_timeout(350)
    back = [page.locator(nav).get_attribute('data-pages'), active()[1]]
    check('Hide / Show pages: disclosure buttons (aria-expanded, aria-controls); focus moves to the replacing button',
          ctl == ['true', True] and after == ['hidden', True, 'Show pages', 'false'] and back == ['shown', 'Hide pages'], str([ctl, after, back]))

    page.locator(rail + ' a', has_text='Dashboard').click(); page.wait_for_timeout(350)
    d = [page.locator(nav).get_attribute('data-pages'), page.locator(panel).is_visible(), page.locator(rail + ' a[aria-current]').get_attribute('aria-current'), page.get_by_test_id('ln-location').text_content()]
    check('A destination without pages has no panel (Pages = None) and its rail link is aria-current="page"', d == ['none', False, 'page', 'Dashboard'], str(d))
    page.locator(rail + ' a', has_text='Internal').click(); page.wait_for_timeout(150)
    d = [page.locator(nav).get_attribute('data-pages'), page.locator(panel).get_attribute('aria-label'), page.get_by_test_id('ln-location').text_content()]
    check('Following a rail link moves the panel to that destination', d == ['shown', 'Internal Exchange pages', 'Overview'], str(d))

    # ------------------------------------------------------------------ Breakpoints
    res = {}
    for w in (1024, 1023, 900, 768, 767):
        go(w)
        res[w] = page.evaluate("""(q) => { const n = document.querySelector(q.nav), m = document.querySelector('[data-testid=ln-menu]'), ws = document.querySelector('[data-testid=ln-workspace]');
            const p = document.querySelector(q.panel);
            return [getComputedStyle(n).display === 'none' ? 'off' : n.dataset.pages, getComputedStyle(m).display !== 'none',
                    p && getComputedStyle(p).visibility === 'visible' ? Math.round(ws.getBoundingClientRect().left - p.getBoundingClientRect().right) : null]; }""", {'nav': nav, 'panel': panel})
    check('Breakpoints: panel shown from 1024 px, docked and hidden from 768 to 1023 px, drawer below 768 px (Menu Button only there)',
          res[1024][:2] == ['shown', False] and res[1023][:2] == ['hidden', False] and res[900][:2] == ['hidden', False] and res[768][:2] == ['hidden', False] and res[767][:2] == ['off', True], str(res))
    # Rail width 96 px on both sides of each breakpoint; with the panel hidden there is no gap (Figma Pages = Hidden)
    edge = {}
    for w in (768, 1023, 1024):
        go(w)
        edge[w] = page.evaluate("(q) => { const r = document.querySelector(q.rail).getBoundingClientRect(), ws = document.querySelector('[data-testid=ln-workspace]').getBoundingClientRect(), p = document.querySelector(q.panel);\n            return [Math.round(r.width), p && getComputedStyle(p).visibility === 'visible' ? Math.round(ws.left - p.getBoundingClientRect().right) : Math.round(ws.left - r.right)]; }", {'rail': rail, 'panel': panel})
    check('Rail is 96 px wide at 768, 1023 and 1024 px; panel hidden: the workspace touches the rail (0 gap); panel shown: 12 px gap',
          edge[768] == [96, 0] and edge[1023] == [96, 0] and edge[1024] == [96, 12], str(edge))
    go(900)
    page.get_by_role('button', name='Show pages').click(); page.wait_for_timeout(350)
    gap = page.evaluate("(q) => { const ws = document.querySelector('[data-testid=ln-workspace]').getBoundingClientRect(), p = document.querySelector(q).getBoundingClientRect(); return [Math.round(ws.left - p.right), ws.left >= p.right]; }", panel)
    check('Tablet: Show pages docks the panel beside the workspace (12 px gap); it never overlays it', gap == [12, True], str(gap))
    page.locator('[data-testid=ln-demo]').screenshot(path=str(SHOTS / 'shot-left-nav-900.png'))

    # ------------------------------------------------------------------ Mobile drawer
    go(375, 812)
    menu = page.get_by_test_id('ln-menu')
    mb = menu.evaluate("(b) => { const r = b.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), b.getAttribute('aria-expanded'), b.getAttribute('aria-label'), b.getAttribute('aria-haspopup')]; }")
    check('Menu Button: 44 × 44, "Open navigation", aria-haspopup="dialog", collapsed', mb == [44, 44, 'false', 'Open navigation', 'dialog'], str(mb))
    menu.focus(); page.keyboard.press('Enter'); page.wait_for_timeout(450)
    dr = page.locator('[data-vc-component=left-nav-drawer]')
    st = page.evaluate("""() => { const d = document.querySelector('[data-vc-component=left-nav-drawer]'); const r = d.getBoundingClientRect(); const host = d.closest('[data-vc-portal]');
        const others = [...document.body.children].filter((e) => e !== host);
        return [d.getAttribute('role'), d.getAttribute('aria-modal'), Math.round(r.width), Math.round(r.left), others.every((e) => e.hasAttribute('inert')), document.body.style.overflow,
                document.activeElement.textContent, document.activeElement.getAttribute('aria-current'), document.querySelector('[data-testid=ln-menu]').getAttribute('aria-expanded')]; }""")
    check('Drawer: modal dialog, 320 px from the left edge; the page is inert and does not scroll; focus on the current page; Menu Button expanded',
          st[:6] == ['dialog', 'true', 320, 0, True, 'hidden'] and st[6] == 'Orders' and st[7] == 'page' and st[8] == 'true', str(st))
    page.screenshot(path=str(SHOTS / 'shot-left-nav-375-drawer.png'))
    inside = []
    for _ in range(16):
        page.keyboard.press('Tab'); inside.append(page.evaluate("!!document.activeElement.closest('[data-vc-component=left-nav-drawer]')"))
    check('Drawer: Tab and Shift+Tab stay inside', all(inside), str(inside))
    rows = dr.locator('button[data-vc-component=left-nav-drawer-row]')
    ex = rows.evaluate_all("(l) => l.map((b) => [b.textContent, b.getAttribute('aria-expanded')])")
    rows.first.click(); page.wait_for_timeout(100)
    ex2 = rows.first.get_attribute('aria-expanded')
    check('Drawer: destinations with pages are disclosure rows; the current one starts expanded; activating toggles aria-expanded',
          ex == [['Internal Exchange', 'false'], ['External Exchange', 'true']] and ex2 == 'true', str([ex, ex2]))
    page.keyboard.press('Escape'); page.wait_for_timeout(450)
    st = page.evaluate("() => [document.querySelectorAll('[data-vc-component=left-nav-drawer]').length, document.activeElement.getAttribute('data-testid'), [...document.body.children].some((e) => e.hasAttribute('inert')), document.body.style.overflow]")
    check('Drawer: Escape closes it, restores the page and returns focus to the Menu Button', st == [0, 'ln-menu', False, ''], str(st))
    menu.click(); page.wait_for_timeout(450)
    page.locator('[data-vc-component=left-nav-drawer] a', has_text='Reports').click(); page.wait_for_timeout(450)
    st = [dr.count(), page.get_by_test_id('ln-location').text_content()]
    check('Drawer: following a link navigates and closes it', st == [0, 'Reports'], str(st))
    menu.click(); page.wait_for_timeout(200)
    page.set_viewport_size({'width': 1024, 'height': 812}); page.wait_for_timeout(450)
    check('Drawer: growing the viewport to 1024 px closes it (the docked rail takes over)', dr.count() == 0 and page.locator(nav).evaluate("(n) => getComputedStyle(n).display") != 'none')
    go()

    # ------------------------------------------------------------------ Joins and alignment
    go()
    box = lambda q: page.locator(q).bounding_box()
    p, w = box(panel), box('[data-testid=ln-workspace]')
    check('Left Navigation: the Pages panel and the workspace card share their top and bottom edges',
          abs(p['y'] - w['y']) < 0.5 and abs(p['y'] + p['height'] - w['y'] - w['height']) < 0.5, str([p, w]))
    page.get_by_test_id('ln-demo').scroll_into_view_if_needed()
    for edge, name in (('below', 'Analytics'), ('above', 'Internal')):
        a = page.locator(rail + ' a', has_text=name)
        a.hover(); page.wait_for_timeout(250)
        b = a.bounding_box()
        # A patch of the hover fill where the join overlaps it must look like a patch of plain hover fill.
        patch = lambda x, y: page.screenshot(clip={'x': x, 'y': y, 'width': 3, 'height': 4})
        overlapped = patch(b['x'] + b['width'] - 9, b['y'] + 3 if edge == 'below' else b['y'] + b['height'] - 7)
        plain = patch(b['x'] + 4, b['y'] + 30)
        check(f'Left Navigation: hovering the item {edge} the current tab shows its whole fill; the join covers none of it', overlapped == plain)
    page.mouse.move(0, 0)

    # ------------------------------------------------------------------ Motion
    page.goto(BASE + '#/' + ROUTE, wait_until='commit'); page.reload(wait_until='commit')
    page.wait_for_selector(demo + '.vc-ln-clip', state='attached')
    started = page.evaluate("""async () => { const seen = []; for (let i = 0; i < 6; i++) { seen.push(...document.getAnimations()
        .filter((a) => a.effect.target.closest('[data-testid=ln-demo]')).map((a) => a.transitionProperty || a.animationName)); await new Promise(requestAnimationFrame); } return seen; }""")
    check('Motion: no transition or animation runs on the first frames after load', started == [], str(started))
    probe = """() => { const r = document.querySelector('[data-testid=ln-demo] [data-vc-component=left-navigation] > nav');
        const c = r.nextElementSibling, tab = r.querySelector('.vc-ln-tab'), cur = r.querySelector('li[data-current]');
        const top = (e) => Math.round(e.getBoundingClientRect().top - r.getBoundingClientRect().top);
        return { panel: Math.round(c.getBoundingClientRect().width), tab: top(tab), cur: top(cur), tabs: r.querySelectorAll('.vc-ln-tab').length,
          own: getComputedStyle(cur.querySelector('a')).backgroundColor, running: document.getAnimations().length }; }"""
    def at(ms):
        page.wait_for_timeout(ms); return page.evaluate(probe)
    go()
    s0 = at(0)
    check('Motion: nothing animates on load; the shared tab sits on the current item, which paints no fill of its own',
          s0['running'] == 0 and s0['tab'] == s0['cur'] and s0['panel'] == 236 and s0['own'] == 'rgba(0, 0, 0, 0)', str(s0))
    page.locator(panel + ' button[aria-label="Hide pages"]').click()
    mid = at(60); end = at(350)
    check('Motion: closing the Pages panel moves its width over time (220/180 ms), the tab keeps with the rail, focus is already on Show pages',
          0 < mid['panel'] < 236 and mid['tab'] == mid['cur'] and end['panel'] == 0 and end['tab'] == end['cur'] and active()[1] == 'Show pages', str([mid, end, active()]))
    page.locator(rail + ' button').first.click(); at(40)
    page.locator(panel + ' button[aria-label="Hide pages"]').click(); at(40)
    page.locator(rail + ' button').first.click()
    end = at(400)
    check('Motion: reversing midway ends in the last state asked for', end['panel'] == 236 and end['tab'] == end['cur'], str(end))
    page.locator(rail + ' a', has_text='Internal').click()
    mid = at(40); now = page.locator(rail + ' a[aria-current]').inner_text(); end = at(350)
    check('Motion: the selection moves at once for assistive technology while one tab slides to it', now == 'Internal' and mid['cur'] == 108 and 108 < mid['tab'] < 176 and end['tab'] == 108 and end['tabs'] == 2, str([mid, end, now]))
    page.locator(rail + ' a', has_text='Settings').click()
    mid = at(30); end = at(400)
    check('Motion: a distant selection slides only the last 24 px', abs(mid['tab'] - mid['cur']) <= 24 and end['tab'] == end['cur'], str([mid, end]))
    for name in ('Internal', 'Analytics', 'External', 'Settings', 'Dashboard', 'External'):
        page.locator(rail + ' a', has_text=name).click(); page.wait_for_timeout(50)
    end = at(500)
    check('Motion: rapid switching leaves one tab on the current item', end['tab'] == end['cur'] and end['panel'] == 236 and end['running'] == 0, str(end))
    go()
    ms = lambda: page.locator(nav).evaluate("(n) => getComputedStyle(n).getPropertyValue('--ln-tab').trim()")
    rows = page.locator('[data-testid=ln-motion] tbody tr').count()
    before = ms(); page.get_by_label('Motion speed').select_option(label='Slow (¼)'); slow = ms()
    page.emulate_media(reduced_motion='reduce'); still = ms(); page.emulate_media(reduced_motion='no-preference')
    check('Motion: the page documents each movement; Slow (¼) slows the demo and never overrides reduced motion',
          rows == 9 and before in ('160ms', '.16s') and slow in ('640ms', '.64s') and still in ('0ms', '0s'), str([rows, before, slow, still]))
    go(1100); page.set_viewport_size({'width': 1000, 'height': 900}); r1 = at(60)
    check('Motion: crossing 1024 px hides the panel without animating', r1['panel'] == 0, str(r1))
    page.emulate_media(reduced_motion='reduce'); go()
    page.locator(panel + ' button[aria-label="Hide pages"]').click(); a1 = at(30)
    page.locator(rail + ' a', has_text='Internal').click(); a2 = at(30)
    check('Reduced motion: the panel and the tab move at once', a1['panel'] == 0 and a1['tab'] == a1['cur'] and a2['tab'] == a2['cur'], str([a1, a2]))
    go(375, 812); page.get_by_test_id('ln-menu').click(); page.wait_for_timeout(50)
    x = page.locator('[data-vc-component=left-nav-drawer]').bounding_box()['x']
    page.keyboard.press('Escape'); page.wait_for_timeout(50)
    check('Reduced motion: the drawer appears and goes at once', x == 0 and page.locator('[data-vc-component=left-nav-drawer]').count() == 0, str(x))
    page.emulate_media(reduced_motion='no-preference')
    menu = page.get_by_test_id('ln-menu'); menu.click(); page.wait_for_timeout(100)
    x1 = page.locator('[data-vc-component=left-nav-drawer]').bounding_box()['x']; page.wait_for_timeout(400)
    page.keyboard.press('Escape'); page.wait_for_timeout(100)
    closing = page.evaluate("() => [document.querySelector('[data-vc-component=left-nav-drawer]')?.dataset.state, [...document.body.children].some((e) => !e.matches('[data-vc-portal]') && e.hasAttribute('inert'))]")
    page.wait_for_timeout(400)
    check('Motion: the drawer slides in and out; while it leaves, the page is already usable', -320 < x1 < 0 and closing == ['closing', False] and page.locator('[data-vc-component=left-nav-drawer]').count() == 0, str([x1, closing]))
    go()
