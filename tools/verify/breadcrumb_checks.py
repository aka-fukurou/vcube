"""Browser checks for the Breadcrumb component and its page: structure, Full and Compact layouts, the overflow
disclosure, keyboard use, sizes from Figma, truncation and colors in the four themes.

Called from verify_dsm.py. Screen-reader output and forced colors are NOT covered.
"""
from header_controls import choose, pick

ROUTE = 'navigation/breadcrumb'


def run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser=None):
    def go(width=1440, height=900):
        page.set_viewport_size({'width': width, 'height': height})
        page.goto('about:blank'); page.goto(BASE + '#/' + ROUTE); page.wait_for_load_state('networkidle'); page.wait_for_timeout(350)

    def trail(sel):
        """What a reader sees: the visible text of each list item, and what is in the accessibility tree."""
        return page.evaluate("""(sel) => {
          const nav = document.querySelector(sel);
          const items = [...nav.querySelectorAll('ol > li')].filter((li) => getComputedStyle(li).display !== 'none');
          return items.map((li) => li.dataset.part + ':' + (li.querySelector('a') ? li.querySelector('a').textContent : li.querySelector('button') ? 'OVERFLOW' : li.textContent.trim()));
        }""", sel)

    spec = lambda layout, n: f'[data-testid="breadcrumb-specimens"] nav[aria-label="Breadcrumb, {layout} {n} levels"]'

    go()
    # ---- Structure
    nav = page.locator('[data-testid="breadcrumb-demo"]')
    check('Breadcrumb: a labelled navigation landmark with an ordered list', nav.get_attribute('aria-label') == 'Breadcrumb' and nav.evaluate("(e) => e.tagName") == 'NAV' and nav.locator('ol > li').count() >= 3)
    check('Breadcrumb: the current record is plain text with aria-current="page", not a link', nav.locator('[aria-current="page"]').count() == 1 and nav.locator('[aria-current="page"]').evaluate("(e) => e.tagName") == 'SPAN' and nav.locator('li:has([aria-current="page"]) a').count() == 0)
    check('Breadcrumb: separators are hidden from assistive technology', nav.locator('ol > li span[aria-hidden="true"]').count() >= 2)

    # ---- Layouts from Figma (Full / Compact × 2, 3, 4 levels)
    exp = {
        ('full', '2'): ['ancestor:Internal Exchange', 'current:TO-104727'],
        ('full', '3'): ['ancestor:Internal Exchange', 'ancestor:Transfer Orders', 'current:TO-104727'],
        ('full', '4'): ['ancestor:Internal Exchange', 'ancestor:Replenishment', 'ancestor:Transfer Orders', 'current:TO-104727'],
        ('compact', '2'): ['ancestor:Internal Exchange'],
        ('compact', '3'): ['ancestor:Internal Exchange', 'ancestor:Transfer Orders'],
        ('compact', '4'): ['ancestor:Internal Exchange', 'overflow:OVERFLOW', 'ancestor:Transfer Orders'],
    }
    bad = [(k, trail(spec(*k))) for k in exp if trail(spec(*k)) != exp[k]]
    check('Breadcrumb: Full and Compact show the items Figma shows at 2, 3 and 4 levels', not bad, str(bad[:2]))
    h = page.evaluate("""() => [...document.querySelectorAll('[data-testid="breadcrumb-specimens"] nav')].map((n) => Math.round(n.getBoundingClientRect().height))""")
    check('Breadcrumb: the row is 40 px high in every specimen', set(h) == {40}, str(h))
    first = page.locator(spec('full', '3') + ' a').first.bounding_box()
    sep = page.locator(spec('full', '3') + ' ol > li span[aria-hidden="true"]').first.bounding_box()
    check('Breadcrumb: a three-level Full trail is 379 px wide with 4 px between items (Figma)', abs(page.locator(spec('full', '3') + ' ol').evaluate("(e) => { const r = [...e.querySelectorAll(':scope > li')].map((l) => l.getBoundingClientRect()); return r[r.length - 1].left - r[0].left + Math.min(r[r.length - 1].width, 75); }") - 379) <= 6 and round(sep['width']) == 24, f'{first} {sep}')

    # ---- Look
    ancestor = page.locator(spec('full', '3') + ' a').first
    look = lambda: ancestor.evaluate("(e) => { const s = getComputedStyle(e); return [s.textDecorationLine, s.color, s.minHeight, s.fontWeight]; }")
    V = EXP['vcube-light']
    page.mouse.move(0, 0); page.wait_for_timeout(150)
    rest = look()
    check('Breadcrumb: Default ancestors have no underline, the primary color, and are 40 px high', rest[0] == 'none' and to_hex(rest[1]) == V['--vc-text-button-text-default'] and rest[2] == '40px', str(rest))
    check('Breadcrumb: at rest, links differ from the current record by weight as well as color', int(rest[3]) > int(page.locator(spec('full', '3') + ' [aria-current="page"]').evaluate("(e) => getComputedStyle(e).fontWeight")), str(rest))
    ancestor.hover(); page.wait_for_timeout(200)
    hov = look()
    check('Breadcrumb: Hover underlines the link and keeps the primary color', hov[0] == 'underline' and hov[1] == rest[1], str(hov))
    page.mouse.down(); page.wait_for_timeout(200)
    prs = look()
    page.mouse.move(0, 0); page.mouse.up(); page.wait_for_timeout(150)
    check('Breadcrumb: Pressed is underlined in text-button/text/pressed', prs[0] == 'underline' and to_hex(prs[1]) == V['--vc-text-button-text-pressed'], str(prs))
    cur = page.locator(spec('full', '3') + ' [aria-current="page"]').evaluate("(e) => { const s = getComputedStyle(e); return [s.textDecorationLine, s.color]; }")
    check('Breadcrumb: the current record is not underlined', 'underline' not in cur[0], str(cur))
    for brand, app in COMBOS:
        choose(page, {'vcube': 'VCube', 'custom': 'Custom'}[brand]); choose(page, {'light': 'Light', 'dark': 'Dark'}[app]); page.wait_for_timeout(200)  # links fade to the new color over 100 ms
        c = page.locator(spec('full', '3') + ' a').first.evaluate("(e) => getComputedStyle(e).color")
        t = page.locator(spec('full', '3') + ' [aria-current="page"]').evaluate("(e) => getComputedStyle(e).color")
        check(f'Breadcrumb {brand}-{app}: ancestor color is text-button/text/default and the current page is color/text/secondary',
              to_hex(c) == EXP[f'{brand}-{app}']['--vc-text-button-text-default'] and to_hex(t) == EXP[f'{brand}-{app}']['--vc-color-text-secondary'], f'{c} {t}')
    choose(page, 'VCube'); choose(page, 'Light')

    # ---- Overflow disclosure (Compact, 4 levels)
    ov = page.locator(spec('compact', '4') + ' button')
    check('Breadcrumb: the overflow button is named, 40 × 40 and collapsed', ov.get_attribute('aria-label') == 'Show more breadcrumbs' and ov.get_attribute('aria-expanded') == 'false' and [round(v) for v in (lambda b: (b['width'], b['height']))(ov.bounding_box())] == [40, 40])
    ov.click(); page.wait_for_timeout(150)
    panel = page.locator(spec('compact', '4') + ' [data-vc-component="breadcrumb-overflow"]')
    check('Breadcrumb: Enter on the button reveals a list of links, not a menu', ov.get_attribute('aria-expanded') == 'true' and panel.count() == 1 and panel.locator('a').count() == 1 and panel.locator('a').first.inner_text() == 'Replenishment' and page.locator('[role="menu"]').count() == 0 and ov.get_attribute('aria-controls') == panel.get_attribute('id'))
    page.keyboard.press('Escape'); page.wait_for_timeout(120)
    check('Breadcrumb: Escape closes the list and returns focus to the overflow button', panel.count() == 0 and page.evaluate("document.activeElement.getAttribute('aria-label')") == 'Show more breadcrumbs')
    page.keyboard.press('Enter'); page.wait_for_timeout(120)
    check('Breadcrumb: the keyboard opens the overflow (Enter)', panel.count() == 1)
    page.keyboard.press('Tab'); page.wait_for_timeout(80)
    check('Breadcrumb: Tab moves into the revealed links', page.evaluate("document.activeElement.textContent") == 'Replenishment')
    page.keyboard.press('Tab'); page.wait_for_timeout(120)
    check('Breadcrumb: tabbing out of the list closes it', panel.count() == 0 and page.evaluate("document.activeElement.textContent") == 'Transfer Orders')
    ov.click(); page.wait_for_timeout(120)
    page.mouse.click(5, 5); page.wait_for_timeout(120)
    check('Breadcrumb: pressing outside closes the list', panel.count() == 0)

    # ---- Controls in the playground
    page.locator('[data-testid="breadcrumb-demo"]').scroll_into_view_if_needed()
    pick(page, 'Compact', 'Layout'); pick(page, '2', 'Levels')
    check('Breadcrumb playground: Compact with 2 levels shows only the exchange', trail('[data-testid="breadcrumb-demo"]') == ['ancestor:Internal Exchange'], str(trail('[data-testid="breadcrumb-demo"]')))
    pick(page, 'Full', 'Layout'); page.locator('label:has-text("Show current page") input').uncheck(); page.wait_for_timeout(120)
    check('Breadcrumb playground: Show current page off drops the record and its separator', trail('[data-testid="breadcrumb-demo"]') == ['ancestor:Internal Exchange'] and page.locator('[data-testid="breadcrumb-demo"] ol > li span[aria-hidden="true"]').count() == 0)

    # ---- Automatic layout follows the viewport (768 px)
    for w, want in ((1440, ['ancestor:Internal Exchange', 'ancestor:Replenishment', 'ancestor:Transfer Orders', 'current:TO-104727']),
                    (767, ['ancestor:Internal Exchange', 'overflow:OVERFLOW', 'ancestor:Transfer Orders'])):
        go(w)
        got = trail('[data-testid="breadcrumb-header"]')
        check(f'Breadcrumb: automatic layout at {w}px', got == want, str(got))
    # ---- Truncation: a long current record ends in an ellipsis and never widens the page
    go(375)
    page.evaluate("""() => { const s = document.querySelector('[data-testid="breadcrumb-header"] [aria-current="page"]'); s.textContent = 'TO-104727 with a very long title that cannot possibly fit'; }""")
    page.set_viewport_size({'width': 1100, 'height': 800}); page.wait_for_timeout(150)
    tr = page.evaluate("""() => { const s = document.querySelector('[data-testid="breadcrumb-header"] [aria-current="page"]'); const c = getComputedStyle(s); return [c.textOverflow, s.scrollWidth > s.clientWidth, document.documentElement.scrollWidth - document.documentElement.clientWidth]; }""")
    check('Breadcrumb: a long current record truncates with an ellipsis and adds no horizontal scroll', tr[0] == 'ellipsis' and tr[2] <= 0, str(tr))
    # ---- Narrow row: ancestors truncate instead of overflowing, and the open overflow list is visible, not clipped
    go(375)
    page.set_viewport_size({'width': 320, 'height': 800}); page.wait_for_timeout(150)
    nar = page.evaluate("""() => { const nav = document.querySelector('[data-testid="breadcrumb-header"]'); const r = nav.getBoundingClientRect();
      const links = [...nav.querySelectorAll('ol > li')].filter((l) => getComputedStyle(l).display !== 'none').map((l) => l.getBoundingClientRect().right);
      return [Math.max(...links) <= r.right + 1, document.documentElement.scrollWidth - document.documentElement.clientWidth]; }""")
    check('Breadcrumb: at 320px every visible item stays inside the row and the page does not scroll sideways', nar[0] and nar[1] <= 0, str(nar))
    page.locator('[data-testid="breadcrumb-header"] button').click(); page.wait_for_timeout(150)
    vis = page.evaluate("""() => { const p = document.querySelector('[data-testid="breadcrumb-header"] [data-vc-component="breadcrumb-overflow"]'); const r = p.getBoundingClientRect();
      const top = document.elementFromPoint(r.left + 20, r.top + 12); return [p.contains(top), r.left >= 0, r.right <= document.documentElement.clientWidth]; }""")
    check('Breadcrumb: the open overflow list is on top, not clipped, and inside the viewport at 320px', all(vis), str(vis))
    go()
