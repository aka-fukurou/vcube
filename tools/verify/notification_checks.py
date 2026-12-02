"""Browser checks for Badge, Tooltip, Tabs, Notification Button and Notification Center.

Figma: Components / Indicators (Badge 260:68, Tooltip 260:70), Components / Navigation (Tabs 262:139, Tab 262:138),
Component / Buttons (Notification Button 263:344), Patterns / Notifications (Notification Center 268:1142,
Task item 267:733, Update item 267:815). Called from verify_dsm.py; also runnable on its own through run_notifications.py.
"""


def run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser=None):
    def go(route, width=1440, height=900):
        page.set_viewport_size({'width': width, 'height': height})
        page.goto(BASE + '#/' + route); page.wait_for_load_state('networkidle'); page.wait_for_timeout(250)

    def active():
        return page.evaluate("(() => { const a = document.activeElement; return [a.getAttribute('data-testid'), a.getAttribute('role'), (a.textContent || '').trim(), a.getAttribute('aria-label')]; })()")

    def bg(loc):
        return to_hex(loc.evaluate("(e) => getComputedStyle(e).backgroundColor"))

    def fg(loc):
        return to_hex(loc.evaluate("(e) => getComputedStyle(e).color"))

    # ------------------------------------------------------------------ Badge
    go('indicators/badge')
    ex = page.get_by_test_id('badge-examples')
    sizes = ex.locator('[data-vc-component=badge]').evaluate_all("(l) => l.slice(0, 4).map((e) => { const r = e.getBoundingClientRect(); return [e.dataset.type, e.textContent, Math.round(r.width * 10) / 10, Math.round(r.height * 10) / 10, e.getAttribute('aria-hidden')]; })")
    check('Badge: dot 8 × 8; counts 18 high, 18 wide for one digit, wider for two, "99+" above 99; aria-hidden',
          sizes[0][2:4] == [8, 8] and sizes[1][1:4] == ['1', 18, 18] and sizes[2][1] == '12' and 20 <= sizes[2][2] <= 24 and sizes[2][3] == 18 and sizes[3][1] == '99+' and all(s[4] == 'true' for s in sizes), str(sizes))
    ls = ex.locator('[data-vc-component=badge][data-type=count]').first.evaluate("(e) => { const s = getComputedStyle(e); return [s.fontSize, s.lineHeight, s.fontVariantNumeric]; }")
    check('Badge: count text is Label/Status 12/16 with tabular figures', ls[0] == '12px' and ls[1] == '16px' and 'tabular-nums' in ls[2], str(ls))
    for b, a in COMBOS:
        set_theme(page, b, a)
        e = EXP[f'{b}-{a}']
        bad = []
        for ap in ('neutral', 'accent', 'attention'):
            loc = ex.locator(f'[data-vc-component=badge][data-type=count][data-appearance={ap}]').first
            if bg(loc) != e[f'--vc-badge-{ap}-background'] or fg(loc) != e[f'--vc-badge-{ap}-text']:
                bad.append((ap, bg(loc), fg(loc)))
        check(f'Badge {b}-{a}: fill and text follow badge/<appearance>/* for Neutral, Accent and Attention', not bad, str(bad))
        rows = page.get_by_test_id('badge-contrast').locator('tbody tr').evaluate_all("(l) => l.map((r) => r.textContent.includes('✓'))")
        check(f'Badge {b}-{a}: every contrast pairing on the page passes', all(rows) and len(rows) == 6, str(rows))
    set_theme(page, 'vcube', 'light')

    # ------------------------------------------------------------------ Tooltip
    go('indicators/tooltip')
    trig = page.get_by_test_id('tooltip-trigger')
    page.keyboard.press('Tab')
    trig.focus(); page.keyboard.press('Shift+Tab'); page.keyboard.press('Tab'); page.wait_for_timeout(100)
    tip = page.locator('[data-vc-component=tooltip]')
    t1 = [tip.count(), tip.first.get_attribute('aria-hidden') if tip.count() else None, tip.first.text_content() if tip.count() else None, active()[3]]
    check('Tooltip: keyboard focus shows it at once; it is aria-hidden and repeats the name', t1[0] == 1 and t1[1] == 'true' and t1[2] == 'Add to favorites' and t1[3] == 'Add to favorites', str(t1))
    tb = tip.first.evaluate("(e) => { const s = getComputedStyle(e); return [s.maxWidth, s.paddingTop, s.paddingLeft, s.fontSize, s.lineHeight]; }")
    check('Tooltip: max width 240px, 4 × 8 padding, Body/Compact 14/20', tb == ['240px', '4px', '8px', '14px', '20px'], str(tb))
    check('Tooltip: fill and text follow tooltip/background and tooltip/text', bg(tip.first) == EXP['vcube-light']['--vc-tooltip-background'] and fg(tip.first) == EXP['vcube-light']['--vc-tooltip-text'])
    page.keyboard.press('Escape'); page.wait_for_timeout(100)
    check('Tooltip: Escape hides it and focus stays on the trigger (WCAG 1.4.13 dismissible)', tip.count() == 0 and active()[3] == 'Add to favorites', str(active()))
    trig.evaluate("(e) => e.blur()"); page.mouse.move(5, 5); page.wait_for_timeout(150)
    trig.hover(); page.wait_for_timeout(80)
    early = tip.count()
    page.wait_for_timeout(450)
    check('Tooltip: mouse hover shows it after the delay, not at once', early == 0 and tip.count() == 1, f'{early}/{tip.count()}')
    box = tip.first.bounding_box()
    page.mouse.move(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2, steps=4); page.wait_for_timeout(300)
    check('Tooltip: the pointer can move onto the tooltip without it closing (hoverable)', tip.count() == 1)
    page.mouse.move(5, 5); page.wait_for_timeout(300)
    check('Tooltip: leaving both the trigger and the tooltip hides it', tip.count() == 0)
    d = page.get_by_test_id('tooltip-trigger-described'); d.focus(); page.keyboard.press('Shift+Tab'); page.keyboard.press('Tab'); page.wait_for_timeout(100)
    dd = d.evaluate("(e) => { const id = e.getAttribute('aria-describedby'); const t = id && document.getElementById(id); return [t && t.getAttribute('role'), t && t.textContent]; }")
    check('Tooltip (announce="description"): role="tooltip" linked by aria-describedby while shown', dd == ['tooltip', 'Saved items are listed under Favorites'], str(dd))
    page.keyboard.press('Escape')

    # ------------------------------------------------------------------ Tabs
    go('navigation/tabs')
    demo = page.get_by_test_id('tabs-demo')
    tabs = demo.locator('[role=tab]')
    sem = demo.evaluate("""(d) => { const l = d.querySelector('[role=tablist]'); const t = [...d.querySelectorAll('[role=tab]')];
        const p = d.querySelector('[role=tabpanel]');
        return [l.getAttribute('aria-label'), t.map((x) => x.getAttribute('aria-selected')), t.map((x) => x.tabIndex),
                t[0].getAttribute('aria-controls') === p.id, p.getAttribute('aria-labelledby') === t[0].id,
                t[0].querySelector('[data-vc-component=badge]').getAttribute('aria-hidden'), t[0].querySelector('.sr-only').textContent]; }""")
    check('Tabs: tablist named; tab/tabpanel linked both ways; only the selected tab is in the Tab sequence; badge hidden, count read as text',
          sem[0] == 'Example tabs' and sem[1] == ['true', 'false', 'false'] and sem[2] == [0, -1, -1] and sem[3] and sem[4] and sem[5] == 'true' and sem[6] == ', 5 open tasks', str(sem))
    tabs.nth(0).focus(); page.keyboard.press('Shift+Tab'); page.keyboard.press('Tab')
    page.keyboard.press('ArrowRight'); a1 = active()
    page.keyboard.press('End'); a2 = active()
    page.keyboard.press('ArrowRight'); a3 = active()
    page.keyboard.press('ArrowLeft'); a4 = active()
    page.keyboard.press('Home'); a5 = active()
    sel = tabs.evaluate_all("(l) => l.map((x) => x.getAttribute('aria-selected'))")
    check('Tabs: Right selects the next tab, End the last, Right wraps to the first, Left wraps to the last, Home the first (automatic activation)',
          a1[2].startswith('Updates') and a2[2] == 'Archive' and a3[2].startswith('My tasks') and a4[2] == 'Archive' and a5[2].startswith('My tasks') and sel == ['true', 'false', 'false'],
          str([a1, a2, a3, a4, a5, sel]))
    page.keyboard.press('Tab')
    check('Tabs: Tab moves from the tab list into the active panel', active()[1] == 'tabpanel', str(active()))
    g = tabs.nth(0).evaluate("""(t) => { const c = t.firstElementChild, ind = t.lastElementChild; const r = t.getBoundingClientRect();
        return [Math.round(r.height), Math.round(c.getBoundingClientRect().height), Math.round(ind.getBoundingClientRect().height), getComputedStyle(ind).backgroundColor,
                getComputedStyle(c).color, getComputedStyle(t.nextElementSibling.firstElementChild).color, getComputedStyle(c).paddingLeft]; }""")
    check('Tabs: 40px row + 2px indicator (Comfortable), 12px side padding; selected underline tab/indicator; selected and unselected text tokens',
          g[0] == 42 and g[1] == 40 and g[2] == 2 and g[6] == '12px' and to_hex(g[3]) == EXP['vcube-light']['--vc-tab-indicator'] and to_hex(g[4]) == EXP['vcube-light']['--vc-tab-text-selected'] and to_hex(g[5]) == EXP['vcube-light']['--vc-tab-text-default'], str(g))
    tabs.nth(0).focus(); page.keyboard.press('Shift+Tab'); page.keyboard.press('Tab'); page.wait_for_timeout(250)  # after the 100ms color transition
    ring = tabs.nth(0).evaluate("(t) => { const s = getComputedStyle(t.firstElementChild); return [s.outlineStyle, s.outlineWidth, s.outlineOffset, s.outlineColor]; }")
    check('Tabs: keyboard focus draws a 2px inset ring in tab/focus', ring[0] == 'solid' and ring[1] == '2px' and ring[2] == '-2px' and to_hex(ring[3]) == EXP['vcube-light']['--vc-tab-focus'], str(ring))

    # ------------------------------------------------------------------ Notification Button
    go('buttons/notification-button')
    nb = page.get_by_test_id('nb-demo')
    geo = nb.evaluate("""(b) => { const r = b.getBoundingClientRect(); const bd = b.querySelector('[data-vc-component=badge]'); const q = bd.getBoundingClientRect();
        return [Math.round(r.width), Math.round(r.height), Math.round(q.left - r.left), Math.round(q.top - r.top), Math.round(q.width), Math.round(q.height), bd.dataset.appearance,
                b.getAttribute('aria-label'), b.getAttribute('aria-haspopup'), b.getAttribute('aria-expanded'), getComputedStyle(bd).boxShadow]; }""")
    check('Notification Button: 40 × 40; Accent count badge 18 × 18 at x 21, y 0 (top-right corner) with a 2px cutout',
          geo[0:6] == [40, 40, 21, 0, 18, 18] and geo[6] == 'accent' and '2px' in geo[10], str(geo))
    check('Notification Button: name "Notifications, 5 unread", aria-haspopup="dialog", aria-expanded="false"', geo[7:10] == ['Notifications, 5 unread', 'dialog', 'false'], str(geo[7:10]))
    rules = page.get_by_test_id('nb-rules').locator('tbody tr').evaluate_all("""(l) => l.map((r) => { const b = r.querySelector('[data-vc-component=notification-button]'); const bd = b.querySelector('[data-vc-component=badge]');
        return [b.dataset.indicator, bd ? bd.textContent : null, b.getAttribute('aria-label')]; })""")
    check('Notification Button: 12 → "12", 128 → "99+" with the real number in the name, 0 → plain bell, unknown → dot',
          rules == [['count', '5', 'Notifications, 5 unread'], ['count', '12', 'Notifications, 12 unread'], ['count', '99+', 'Notifications, 128 unread'],
                    ['none', None, 'Notifications, no unread notifications'], ['dot', '', 'Notifications, unread count unavailable']], str(rules))
    dot = page.get_by_test_id('nb-rules').locator('[data-indicator=dot]').evaluate("(b) => { const r = b.getBoundingClientRect(), q = b.querySelector('[data-vc-component=badge]').getBoundingClientRect(); return [Math.round(q.left - r.left), Math.round(q.top - r.top), q.width, q.height]; }")
    check('Notification Button: the unavailable dot is 8 × 8 at x 28, y 6', dot == [28, 6, 8, 8], str(dot))
    nb.focus(); page.keyboard.press('Shift+Tab'); page.keyboard.press('Tab'); page.wait_for_timeout(100)
    check('Notification Button: the tooltip "Notifications" shows on keyboard focus', page.locator('[data-vc-component=tooltip]').text_content() == 'Notifications')
    page.keyboard.press('Enter'); page.wait_for_timeout(100)
    for b, a in COMBOS:
        set_theme(page, b, a)
        e = EXP[f'{b}-{a}']
        check(f'Notification Button {b}-{a}: expanded fill and glyph follow notification-button/*', bg(nb) == e['--vc-notification-button-background-expanded'] and fg(nb) == e['--vc-notification-button-foreground-expanded'], f'{bg(nb)} {fg(nb)}')
    set_theme(page, 'vcube', 'light')
    check('Notification Button: aria-expanded="true" while open, and no tooltip while expanded', nb.get_attribute('aria-expanded') == 'true' and page.locator('[data-vc-component=tooltip]').count() == 0)

    # ------------------------------------------------------------------ Notification Center (desktop, non-modal)
    go('patterns/notifications')
    bell = page.get_by_test_id('nc-bell')
    nc = page.locator('[data-vc-component=notification-center]')
    check('Notification Center: closed by default; bell says "Notifications, 5 unread" (2 tasks + 3 updates unread)', nc.count() == 0 and bell.get_attribute('aria-label') == 'Notifications, 5 unread')
    bell.click(); page.wait_for_timeout(300)
    s = nc.evaluate("""(d) => { const t = document.getElementById(d.getAttribute('aria-labelledby'));
        return [d.getAttribute('role'), d.getAttribute('aria-modal'), t && t.tagName, t && t.textContent, d.dataset.layout]; }""")
    check('Notification Center (desktop): role="dialog" labelled by the h2 "Notifications", not modal', s == ['dialog', None, 'H2', 'Notifications', 'popover'], str(s))
    check('Notification Center: on open, focus is on the selected tab (My tasks, 5 open tasks)', active()[1] == 'tab' and active()[2] == 'My tasks5, 5 open tasks', str(active()))
    check('Notification Center: the bell is aria-expanded and aria-controls the panel', bell.get_attribute('aria-expanded') == 'true' and bell.get_attribute('aria-controls') == nc.get_attribute('id'))
    geo = page.evaluate("""() => { const b = document.querySelector('[data-testid=nc-bell]').getBoundingClientRect(); const p = document.querySelector('[data-vc-component=notification-center]'); const r = p.getBoundingClientRect();
        const s = getComputedStyle(p); const l = p.querySelector('[data-vc-part=notification-list]');
        return [Math.round(r.width), Math.round(r.right - b.right), Math.round(r.top - b.bottom), s.borderTopLeftRadius, s.borderTopWidth, s.boxShadow !== 'none',
                Math.round(l.getBoundingClientRect().height), getComputedStyle(l).overflowY]; }""")
    check('Notification Center: 400px wide, trailing edge aligned with the bell, 8px below it; radius/container, 1px border, Elevation/Overlay',
          geo[0] == 400 and geo[1] == 0 and geo[2] == 8 and geo[3] == '8px' and geo[4] == '1px' and geo[5], str(geo))
    check('Notification Center: the list scrolls and is at most notification-center/list/max-height (440px)', geo[6] <= 440 and geo[7] == 'auto', str(geo[6:]))
    items = nc.locator('[data-vc-component=notification-task-item]')
    it = items.first.evaluate("""(a) => { const s = getComputedStyle(a); const li = a.parentElement; return [li.tagName, li.parentElement.tagName, a.tagName, a.getAttribute('href') !== null,
        parseFloat(s.minHeight), s.paddingLeft, s.paddingTop, a.textContent]; }""")
    check('Task item: one link per <li> in a <ul>; min height 48px, padding 12px (Comfortable); name starts "Unread:" and includes priority and overdue text',
          it[0:4] == ['LI', 'UL', 'A', True] and it[4] == 48 and it[5] == '12px' and it[6] == '12px' and it[7].startswith('Unread: Potential inventory shortage') and 'Critical' in it[7] and 'Overdue · 1 day' in it[7], str(it))
    pr = nc.evaluate("""(d) => [...d.querySelectorAll('[data-vc-component=notification-task-item]')].map((a) => [a.dataset.priority, !!a.dataset.unread, a.textContent.includes('Needs your approval')])""")
    check('Task items: Critical and High show a word; Normal shows none; the AI item has "Needs your approval"; two unread',
          [p[0] for p in pr] == ['critical', 'critical', 'high', 'high', 'normal'] and [p[1] for p in pr] == [True, True, False, False, False] and pr[2][2], str(pr))
    for b, a in COMBOS:
        set_theme(page, b, a)  # clicking the header is an outside click, so reopen the panel
        if nc.count() == 0:
            bell.click(); page.wait_for_timeout(300)
        e = EXP[f'{b}-{a}']
        bc = to_hex(nc.evaluate("(e) => getComputedStyle(e).borderTopColor"))
        rows = page.get_by_test_id('nc-contrast').locator('tbody tr').evaluate_all("(l) => l.map((r) => r.textContent.includes('✓'))")
        check(f'Notification Center {b}-{a}: surface and border follow notification-center/*; every contrast pairing passes',
              bg(nc) == e['--vc-notification-center-background'] and bc == e['--vc-notification-center-border'] and all(rows) and len(rows) == 10, f'{bg(nc)} {bc} {rows}')
        if (b, a) == ('vcube', 'dark'):
            page.screenshot(path=str(SHOTS / 'shot-notifications-dark.png'))
    set_theme(page, 'vcube', 'light')
    if nc.count() == 0:
        bell.click(); page.wait_for_timeout(300)
    hov = items.nth(2)
    hov.hover(); page.wait_for_timeout(150)
    check('Task item: hover fills notification-item/background/hover', bg(hov) == EXP['vcube-light']['--vc-notification-item-background-hover'], bg(hov))
    page.mouse.move(5, 300)
    tab0 = nc.locator('[role=tab]').first
    tab0.focus(); page.keyboard.press('ArrowRight'); page.wait_for_timeout(100)
    up = nc.locator('[data-vc-component=notification-update-item]')
    uw = up.evaluate_all("(l) => l.map((a) => [!!a.dataset.unread, getComputedStyle(a.querySelector('span:nth-child(3) > span')).fontWeight])")
    check('Update items: unread are semibold with a dot, read are regular (Updates tab selected by Right arrow)',
          [u[0] for u in uw] == [True, True, True, False] and uw[0][1] == '600' and uw[3][1] == '400', str(uw))
    page.keyboard.press('Tab'); page.wait_for_timeout(50)
    check('Notification Center: Tab from the tab list goes to the first item (the panel itself is not a tab stop)', (active()[2] or '').startswith('Unread: Transfer order TO-1042'), str(active()))
    mk = nc.get_by_role('button', name='Mark all as read')
    mk.click(); page.wait_for_timeout(250)
    st = [bell.get_attribute('aria-label'), mk.is_disabled(), nc.locator('[role=status]').text_content(), active()[1],
          nc.locator('[role=tab]').first.text_content(), nc.locator('[role=tab]').nth(1).text_content()]
    check('Mark all as read: bell "no unread notifications"; control disabled; "All notifications marked as read" announced; focus on the selected tab',
          st[0] == 'Notifications, no unread notifications' and st[1] and st[2] == 'All notifications marked as read' and st[3] == 'tab', str(st))
    check('Mark all as read never resolves a task: "My tasks 5" stays, the Updates count goes away', st[4] == 'My tasks5, 5 open tasks' and st[5] == 'Updates', str(st[4:]))
    page.get_by_test_id('nc-add-critical').evaluate("(b) => b.click()"); page.wait_for_timeout(250)
    live = nc.locator('[role=status]').text_content()
    check('A new Critical task while the panel is open is announced once (polite): "New critical task: <title>"',
          live == 'New critical task: Stock-out risk — Memphis Regional DC' and nc.locator('[role=status]').get_attribute('aria-live') == 'polite' and bell.get_attribute('aria-label') == 'Notifications, 1 unread', f'{live} | {bell.get_attribute("aria-label")}')
    page.keyboard.press('Escape'); page.wait_for_timeout(150)
    check('Escape closes the panel and returns focus to the bell', nc.count() == 0 and active()[0] == 'nc-bell', str(active()))
    bell.click(); page.wait_for_timeout(250)
    nc.get_by_role('button', name='Close notifications').click(); page.wait_for_timeout(150)
    check('Close closes the panel and returns focus to the bell', nc.count() == 0 and active()[0] == 'nc-bell', str(active()))
    bell.click(); page.wait_for_timeout(250)
    page.mouse.click(400, 860); page.wait_for_timeout(150)
    check('A click outside closes the panel without moving focus to the bell', nc.count() == 0 and active()[0] != 'nc-bell', str(active()))
    bell.click(); page.wait_for_timeout(250)
    first = nc.locator('[data-vc-component=notification-task-item]').first
    first.click(); page.wait_for_timeout(200)
    bell.click(); page.wait_for_timeout(250)
    check('Selecting a task closes the panel and marks it read, but it stays in My tasks (6 open)', nc.locator('[role=tab]').first.text_content() == 'My tasks6, 6 open tasks' and not nc.locator('[data-vc-component=notification-task-item]').first.get_attribute('data-unread'), nc.locator('[role=tab]').first.text_content())
    page.keyboard.press('Escape')

    # States: loading / error / unavailable never show a zero; the bell shows the dot.
    page.locator('fieldset', has_text='My tasks').locator('label', has_text='Error').click(); page.wait_for_timeout(100)
    bell.click(); page.wait_for_timeout(250)
    es = [nc.locator('[data-vc-part=notification-state]').get_attribute('data-state'), nc.locator('[role=tab]').first.text_content(), bell.get_attribute('data-indicator'), bell.get_attribute('aria-label')]
    check('Error state: message and Try again; My tasks shows no count; the bell shows the dot ("unread count unavailable")',
          es[0] == 'error' and es[1].startswith('My tasks') and '5' not in es[1].split(',')[0] and es[2] == 'dot' and es[3] == 'Notifications, unread count unavailable' and nc.get_by_role('button', name='Try again').count() == 1, str(es))
    nc.get_by_role('button', name='Try again').click(); page.wait_for_timeout(150)
    check('Try again reloads the list (back to items)', nc.locator('[data-vc-component=notification-task-item]').count() == 6)
    page.keyboard.press('Escape')
    for state in ('Loading', 'Unavailable'):
        page.locator('fieldset', has_text='My tasks').locator('label', has_text=state).click(); page.wait_for_timeout(100)
        bell.click(); page.wait_for_timeout(250)
        p = nc.locator('[data-vc-part=notification-state]')
        ok = p.get_attribute('data-state') == state.lower() and bell.get_attribute('data-indicator') == 'dot'
        if state == 'Loading':
            ok = ok and p.get_attribute('role') == 'status' and nc.locator('[data-vc-part=notification-list][aria-busy=true]').count() == 1
        check(f'{state} state: shown without a zero; the bell shows the dot' + ('; role="status" and aria-busy' if state == 'Loading' else ''), ok)
        page.keyboard.press('Escape')
    page.locator('fieldset', has_text='My tasks').locator('label', has_text='Items').click()
    page.locator('label', has_text='No open tasks').click(); page.wait_for_timeout(100)
    page.get_by_role('button', name='Reset demo').click(); page.locator('label', has_text='No open tasks').click(); page.wait_for_timeout(100)
    bell.click(); page.wait_for_timeout(250)
    check('Default tab: Updates when there are no open tasks and updates are unread', nc.locator('[role=tab][aria-selected=true]').text_content().startswith('Updates'), nc.locator('[role=tab][aria-selected=true]').text_content())
    page.keyboard.press('Escape')
    page.locator('label', has_text='No open tasks').click()

    # ------------------------------------------------------------------ Mobile (modal sheet)
    go('patterns/notifications', width=375, height=760)
    page.get_by_test_id('nc-bell').click(); page.wait_for_timeout(300)
    m = page.evaluate("""() => { const d = document.querySelector('[data-vc-component=notification-center]'); const r = d.getBoundingClientRect();
        const others = [...document.body.children].filter((e) => !e.contains(d)); return [d.getAttribute('aria-modal'), d.dataset.layout, Math.round(r.width), Math.round(r.height), others.every((e) => e.hasAttribute('inert')), getComputedStyle(document.body).overflow]; }""")
    check('Notification Center (375px): full-screen modal sheet (aria-modal), the rest of the page is inert, page scroll locked',
          m[0] == 'true' and m[1] == 'sheet' and m[2] == 375 and m[3] == 760 and m[4] and m[5] == 'hidden', str(m))
    seen = []
    for _ in range(14):
        page.keyboard.press('Tab'); seen.append(page.evaluate("document.querySelector('[data-vc-component=notification-center]').contains(document.activeElement)"))
    check('Notification Center (375px): Tab cycles inside the sheet', all(seen), str(seen))
    page.screenshot(path=str(SHOTS / 'shot-notifications-375.png'))
    page.keyboard.press('Escape'); page.wait_for_timeout(150)
    m2 = page.evaluate("() => [[...document.body.children].some((e) => e.hasAttribute('inert')), document.body.style.overflow, document.activeElement.getAttribute('data-testid')]")
    check('Notification Center (375px): Escape restores the page (no inert, scroll back) and focus to the bell', m2 == [False, '', 'nc-bell'], str(m2))
    go('patterns/notifications')
    page.get_by_test_id('nc-bell').click(); page.wait_for_timeout(300)
    page.screenshot(path=str(SHOTS / 'shot-notifications-1440.png'))
    page.keyboard.press('Escape')
