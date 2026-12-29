"""Browser checks for the Snackbar, its provider and its page: sizes and spacing from Figma, colors in the four themes, and
the documented timing, queue, combine, commit, focus and placement rules.

Called from verify_dsm.py. Timing runs on Playwright's fake clock in its own context. Screen-reader output and a real
on-screen keyboard are NOT covered; forced colors is covered by forced_colors_checks.py.
"""
from header_controls import choose

ROUTE = 'patterns/snackbar'
TONES = ['neutral', 'info', 'success', 'warning', 'danger']
LIVE = '[data-vc-part="snackbar-region"] [data-vc-component="snackbar"][data-state="open"]'  # not one that is sliding out


def run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser=None):
    def go(p=page, width=1440, height=900):
        p.set_viewport_size({'width': width, 'height': height})
        p.goto('about:blank'); p.goto(BASE + '#/' + ROUTE); p.wait_for_load_state('networkidle'); p.wait_for_timeout(300)

    LOOK = """(sel) => [...document.querySelectorAll(sel)].map((e) => {
      const s = getComputedStyle(e), r = e.getBoundingClientRect(), i = e.querySelector('.paint-current'), g = getComputedStyle(i), ir = i.closest('span:not(.paint-current)') , m = e.querySelector('[data-part=message]'), ms = getComputedStyle(m), q = (n) => { const b = e.querySelector(`[data-part=${n}]`); if (!b) return null; const x = b.getBoundingClientRect(); return [Math.round(r.right - x.right), Math.round(x.top - r.top), Math.round(x.width), Math.round(x.height)]; };
      return { tone: e.dataset.tone, layout: e.dataset.layout, w: r.width, h: r.height, pad: s.padding, radius: s.borderTopLeftRadius, bw: s.borderTopWidth, border: s.borderTopColor, bg: s.backgroundColor, shadow: s.boxShadow, icon: g.backgroundColor, mask: g.maskImage, text: ms.color, font: [ms.fontSize, ms.lineHeight, ms.fontWeight].join('/'), mx: Math.round(m.getBoundingClientRect().left - r.left), my: Math.round(m.getBoundingClientRect().top - r.top), action: q('action'), close: q('close') }; })"""
    look = lambda sel, p=page: p.evaluate(LOOK, sel)
    SPEC = '[data-testid="snack-variants"] [data-vc-component="snackbar"]'

    go()
    a = look(SPEC); inline, stacked, plain = a[:5], a[5:10], a[10:]
    check('Snackbar: the 15 Figma variants are shown', [[x['tone'] for x in g] for g in (inline, stacked, plain)] == [TONES] * 3 and {x['layout'] for x in stacked} == {'stacked'} and {x['layout'] for x in inline + plain} == {'inline'}, str(len(a)))
    check('Snackbar: 12px padding with 16px left, 1px border, radius 8, Body/Compact 14/20, with a shadow (Figma)', all(x['pad'] == '12px 12px 12px 16px' and x['bw'] == '1px' and x['radius'] == '8px' and x['font'] == '14px/20px/400' and x['shadow'] != 'none' for x in a), str(a[0]))
    masks = [x['mask'] for x in inline]
    check('Snackbar: the icon follows the tone; Neutral and Info share one, as in Figma', masks[0] == masks[1] and len(set(masks)) == 4)

    demo = '[data-testid="snack-demo"]'
    d = look(demo)[0]
    # Figma: 360 × 66, message at 49,23, action 40 high, Close 40 × 40 with its right edge 13px in.
    check('Snackbar: Inline with an action is 360 × 66, with the parts where Figma has them', [d['w'], d['h'], d['mx'], d['my'], d['close']] == [360, 66, 49, 23, [13, 13, 40, 40]] and d['action'][0] == 65 and d['action'][3] == 40, str(d))
    page.get_by_label('Layout', exact=True).select_option('stacked'); page.wait_for_timeout(100); d = look(demo)[0]
    check('Snackbar: Stacked is 328 × 110, with the action on its own row at the right', [d['w'], d['h'], d['mx'], d['my'], d['close']] == [328, 110, 49, 13, [13, 13, 40, 40]] and d['action'][:2] == [13, 57], str(d))
    page.get_by_label('Action', exact=True).click(); page.wait_for_timeout(100); d = look(demo)[0]
    check('Snackbar: without an action it is 360 × 46, with no Close button', [d['w'], d['h'], d['my'], d['close'], d['layout']] == [360, 46, 13, None, 'inline'], str(d))
    page.get_by_label('Message', exact=True).fill('Layout saved with one widget unavailable. Open the list to see which one.'); page.wait_for_timeout(100)
    d = look(demo)[0]
    check('Snackbar: a long message wraps and nothing is cut off', d['h'] == 66 and page.locator(demo).evaluate('(e) => e.scrollWidth <= e.clientWidth'), str(d['h']))

    for brand, app in COMBOS:
        choose(page, {'vcube': 'VCube', 'custom': 'Custom'}[brand]); choose(page, {'light': 'Light', 'dark': 'Dark'}[app]); page.wait_for_timeout(200)
        E = EXP[f'{brand}-{app}']; now = look(SPEC)
        bad = [x['tone'] for x in now if [to_hex(x['icon']), to_hex(x['bg']), to_hex(x['border']), to_hex(x['text'])] != [E[f"--vc-color-status-{x['tone']}-icon"], E['--vc-color-surface-raised'], E['--vc-color-border-default'], E['--vc-color-text-primary']]]
        check(f'Snackbar {brand}-{app}: icon, container, border and message use their tokens', not bad, str(bad))
        check(f'Snackbar page {brand}-{app}: every measured contrast pair passes', '✗' not in page.locator('[data-testid="snack-contrast"]').inner_text())
        page.locator('[data-testid="snack-variants"]').screenshot(path=str(SHOTS / f'shot-snackbar-{brand}-{app}.png'))
    choose(page, 'VCube'); choose(page, 'Light')

    # The provider, on a fake clock.
    ctx = browser.new_context(viewport={'width': 1440, 'height': 900}); p = ctx.new_page()
    errors = []; p.on('pageerror', lambda e: errors.append(str(e)))
    p.clock.install(); go(p)
    live = p.locator(LIVE); text = lambda: live.locator('[data-part=message]').inner_text() if live.count() else None
    btn = lambda n: p.get_by_role('button', name=n, exact=True).click()
    result = lambda: p.locator('[data-testid="snack-result"]').inner_text().replace('Last result: ', '')
    wait = lambda ms: (p.clock.run_for(ms), p.evaluate('() => 0'))
    away = lambda: p.mouse.move(700, 5)
    settle = lambda: p.wait_for_timeout(450)  # the slide runs on real time, not on the fake clock
    region = p.evaluate("""() => { const r = document.querySelector('[data-vc-part=snackbar-region]'), s = r.querySelector('[role=status]'), a = r.querySelector('[role=alert]'); return [s.getAttribute('aria-atomic'), a.getAttribute('aria-atomic'), s.textContent + a.textContent, r.parentElement.parentElement === document.body]; }""")
    check('Snackbar: polite and assertive live regions are in the page before any message, under the body', region == ['true', 'true', '', True], str(region))

    btn('Reset filter'); away()
    check('Snackbar: shows in the polite region, and focus stays on the button', p.locator('[role=status] [data-vc-component="snackbar"]').count() == 1 and p.evaluate('document.activeElement.textContent') == 'Reset filter', str(text()))
    wait(5500); still = live.count(); wait(700)
    check('Snackbar: without an action it goes away after 6 seconds', still == 1 and live.count() == 0, f'{still} {live.count()}')
    btn('Reset filter'); away(); wait(5000); settle(); live.hover(); wait(20000); held = live.count(); away(); wait(2700); mid = live.count(); wait(600)
    check('Snackbar: hover pauses the timer, and at least 3 seconds are left afterwards', [held, mid, live.count()] == [1, 1, 0], str([held, mid, live.count()]))

    btn('Hide a widget'); away(); wait(60000)
    check('Snackbar: with an action there is no timer', text() == '1 widget hidden.', str(text()))
    btn('Hide a widget'); two = text(); live.get_by_role('button', name='Undo').click(); p.wait_for_timeout(50); wait(50)
    check('Snackbar: repeats combine, and one Undo restores them all', two == '2 widgets hidden.' and p.locator('[data-testid="snack-widgets"] li').count() == 3 and live.count() == 0, str(two))
    check('Snackbar: after Undo, focus goes to the restored widget', p.evaluate('document.activeElement.textContent') == 'Demand forecast' and result().startswith('Undone'), p.evaluate('document.activeElement.textContent'))
    btn('Hide a widget'); btn('Create draft')
    check('Snackbar: a new action message replaces the current one and commits it', text() == 'Draft created. Nothing has been submitted.' and result().startswith('Committed'), f'{text()} {result()}')
    btn('Reset filter'); behind = text(); wait(1000); live.get_by_role('button', name='Close').click(); p.wait_for_timeout(50)
    check('Snackbar: a message without an action waits behind an action message, then shows', behind.startswith('Draft') and text() == 'Filter reset.' and result().startswith('Closed'), f'{behind} {text()}')
    wait(6200)
    btn('Create draft'); btn('Reset filter'); wait(5200); live.get_by_role('button', name='Close').click(); p.wait_for_timeout(50)
    check('Snackbar: a waiting message is dropped after 5 seconds', live.count() == 0, str(text()))

    btn('Create draft'); p.keyboard.press('Escape'); p.wait_for_timeout(50)
    check('Snackbar: Escape dismisses it and commits the action', live.count() == 0 and result().startswith('Closed'))
    btn('Create draft'); opener = p.get_by_role('button', name='Create draft', exact=True)
    live.get_by_role('button', name='View draft').focus()  # arrives from the opener, as a shortcut would
    p.keyboard.press('Tab'); on_close = p.evaluate("document.activeElement.getAttribute('aria-label')"); p.keyboard.press('Enter'); p.wait_for_timeout(50); wait(20)
    check('Snackbar: Tab goes from the action to Close, and focus returns to where it was', on_close == 'Close' and live.count() == 0 and opener.evaluate('(e) => e === document.activeElement'), f"{on_close} {p.evaluate('document.activeElement.outerHTML.slice(0,80)')}")

    btn('Create draft'); settle()
    PLACE = """() => { const s = document.querySelector('[data-vc-part=snackbar-region] [data-vc-component=snackbar]').getBoundingClientRect(), a = document.querySelector('[data-testid=snack-variants]').getBoundingClientRect(); return [Math.round(Math.abs((s.left + s.right) - (a.left + a.right)) / 2), Math.round(innerHeight - s.bottom), s.width, Math.round(s.left)]; }"""
    c = p.evaluate(PLACE)
    check('Snackbar: from 768px it is centered on the content area, not the viewport, 64px from the bottom, 360px wide', c[:3] == [0, 64, 360], str(c))
    p.screenshot(path=str(SHOTS / 'shot-snackbar-live-1440.png'))
    p.get_by_label('Leave room for a 56px sticky bar', exact=True).click(); p.wait_for_timeout(50)
    check('Snackbar: a 56px sticky bar lifts it to 72px, 16px above the bar', p.evaluate(PLACE)[1] == 72, str(p.evaluate(PLACE)))
    p.get_by_label('Leave room for a 56px sticky bar', exact=True).click()
    choose(p, 'Dark'); p.wait_for_timeout(200); wait(200)
    check('Snackbar: an open message follows a theme change', to_hex(look(LIVE, p)[0]['bg']) == EXP['vcube-dark']['--vc-color-surface-raised'], str(look(LIVE, p)[0]['bg']))
    choose(p, 'Light')
    p.evaluate("location.hash = '#/indicators/status-chip'"); p.wait_for_timeout(100); wait(100)
    check('Snackbar: leaving the page ends the message', p.locator('[data-vc-part="snackbar-region"]').count() == 0)

    got = {}
    for w in (320, 360, 375, 700):
        go(p, w, 740); btn('Create draft'); settle(); x = look(LIVE, p)[0]; pl = p.evaluate(PLACE)
        got[w] = [x['w'], pl[3], pl[1], x['layout'], p.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth')]
        p.screenshot(path=str(SHOTS / f'shot-snackbar-live-{w}.png'))
    check('Snackbar: below 768px it fills the width minus 32px (560 at most), and stacks where 328px or less is left', got == {320: [288, 16, 64, 'stacked', True], 360: [328, 16, 64, 'stacked', True], 375: [343, 16, 64, 'inline', True], 700: [560, 70, 64, 'inline', True]}, str(got))
    check('Snackbar: no page errors while messages come and go', not errors, str(errors[:2]))
    ctx.close()

    # The slide, on real time. Positions are read at fixed points of the animation; the wait for it has a limit.
    MOVE = """async ([s, button]) => {
        [...document.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') || b.textContent) === button && (button !== 'Close' || b.closest('[data-vc-part=snackbar-region]'))).click();
        let e, a; const t0 = performance.now();
        while (!a && performance.now() - t0 < 3000) { await new Promise((r) => requestAnimationFrame(r)); e = document.querySelector(s); a = e && e.getAnimations().find((x) => x.transitionProperty === 'translate'); }
        if (!a) return null;
        a.pause();
        const r = [0, 150, 299.9].map((t) => { a.currentTime = t; return Math.round(innerHeight - e.getBoundingClientRect().top); });
        a.play(); return [r, e.dataset.state, e.inert, a.effect.getTiming().duration]; }"""
    ANY = '[data-vc-part="snackbar-region"] [data-vc-component="snackbar"]'
    go()
    i = page.evaluate(MOVE, [ANY, 'Create draft']); page.wait_for_timeout(400)
    # 66px high and 64px from the edge: its top goes from 0 to 130px above the bottom edge. Ease-out is 68% of the way at half time.
    near = lambda got, want: bool(got) and all(abs(g - w) <= 2 for g, w in zip(got[0], want))
    check('Snackbar: it slides up from below the viewport to 64px from the edge in 300 ms, with ease-out', near(i, [0, 89, 130]) and i[1:] == ['open', False, 300], str(i))
    o = page.evaluate(MOVE, [ANY, 'Close']); page.wait_for_timeout(450)
    check('Snackbar: it leaves with the same move in reverse, can no longer be used, and is then removed', near(o, [130, 89, 0]) and o[1:] == ['closing', True, 300] and page.locator(ANY).count() == 0, str(o))
    once = page.evaluate("""async (s) => { const b = [...document.querySelectorAll('main button')].find((x) => x.textContent === 'Hide a widget'); b.click(); await new Promise((r) => setTimeout(r, 500)); const first = document.querySelector(s); b.click(); await new Promise((r) => setTimeout(r, 60));
        const now = document.querySelector(s); return [first === now, now.getAnimations().filter((x) => x.transitionProperty === 'translate').length, now.querySelector('[data-part=message]').textContent]; }""", ANY)
    check('Snackbar: repeats that combine change the text without sliding in again', once == [True, 0, '2 widgets hidden.'], str(once))
    rc = browser.new_context(viewport={'width': 1440, 'height': 900}, reduced_motion='reduce'); q = rc.new_page(); go(q)
    q.get_by_role('button', name='Create draft', exact=True).click(); q.wait_for_selector(ANY)
    b = q.evaluate("(s) => Math.round(innerHeight - document.querySelector(s).getBoundingClientRect().bottom)", ANY)
    q.locator(ANY).get_by_role('button', name='Close').click(); q.wait_for_timeout(80)
    check('Snackbar: with reduced motion it appears in place and goes at once', b == 64 and q.locator(ANY).count() == 0, str(b))
    rc.close()

    over = []
    for w in (320, 375, 1440):
        go(page, w, 800)
        if page.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth') > 1: over.append(w)
        if w == 375: page.locator('[data-testid="snack-variants"]').screenshot(path=str(SHOTS / 'shot-snackbar-variants-375.png'))
    check('Snackbar page: no page-level horizontal overflow at 320, 375 and 1440px', not over, str(over))
    go()
