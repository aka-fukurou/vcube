"""Browser checks for the Side panel component and its page: sizes and spacing from Figma, modal behavior, focus,
Escape layering, scrolling, outside click, slide and reduced motion, and colors in the four themes.

Called from verify_dsm.py. Screen-reader output and forced colors are NOT covered.
"""
from header_controls import choose

ROUTE = 'side-panel/side-panel'
P = '[data-testid="side-panel-demo"]'


def run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser=None):
    def go(width=1440, height=900, pg=None):
        pg = pg or page
        pg.set_viewport_size({'width': width, 'height': height})
        pg.goto('about:blank'); pg.goto(BASE + '#/' + ROUTE); pg.wait_for_load_state('networkidle'); pg.wait_for_timeout(300)

    def opened(pg=None):
        pg = pg or page
        pg.locator('[data-testid="side-panel-open"]').click()
        pg.wait_for_function("(s) => { const e = document.querySelector(s); return e && Math.abs(e.getBoundingClientRect().right - innerWidth) < 0.5; }", arg=P)

    def closed():
        page.wait_for_selector(P, state='detached', timeout=2000)

    def size(label):
        page.get_by_label('Size', exact=True).select_option(label=label)

    toggle = lambda name: page.get_by_label(name, exact=True).click()
    focus = lambda: page.evaluate("""(s) => { const a = document.activeElement, p = document.querySelector(s);
        return a === p ? 'PANEL' : (p && p.contains(a) ? 'in:' : 'out:') + (a.getAttribute('aria-label') || a.dataset.vcPart || a.dataset.testid || a.textContent.trim().slice(0, 30) || a.tagName); }""", P)
    rect = lambda sel: page.locator(sel).evaluate("(e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom, r.width, r.height].map((v) => Math.round(v * 10) / 10); }")

    go()
    check('Side panel: nothing is rendered while it is closed', page.locator(P).count() == 0)

    # ---- Dialog semantics, inert page, focus in and out
    opened()
    d = page.locator(P)
    check('Side panel: a modal dialog named by its visible title', d.get_attribute('role') == 'dialog' and d.get_attribute('aria-modal') == 'true' and page.get_by_role('dialog', name='Dismiss recommendation').count() == 1)
    check('Side panel: focus moves to the panel on open', focus() == 'PANEL', focus())
    st = page.evaluate("() => [document.querySelector('#root').hasAttribute('inert'), document.body.style.overflow]")
    check('Side panel: the page is inert and does not scroll while the panel is open', st == [True, 'hidden'], str(st))
    seq = []
    for _ in range(6):
        page.keyboard.press('Tab'); seq.append(focus())
    check('Side panel: Tab goes Close, content, actions and then wraps to Close', seq[0] == 'in:Close' and seq[-3:] == ['in:Cancel', 'in:Dismiss', 'in:Close'] and all(s.startswith('in:') for s in seq), str(seq))
    page.keyboard.press('Shift+Tab'); back = focus()
    check('Side panel: Shift+Tab from Close wraps to the last button', back == 'in:Dismiss', back)
    page.keyboard.press('Escape'); page.wait_for_timeout(30)
    f, st = focus(), page.evaluate("() => [document.querySelector('#root').hasAttribute('inert'), document.body.style.overflow]")
    check('Side panel: Escape closes it, frees the page at once and returns focus to the opener', f == 'out:side-panel-open' and st == [False, ''], f'{f} {st}')
    closed()
    check('Side panel: it is removed after sliding out', page.locator('[data-vc-portal="side-panel"]').count() == 0 and page.locator('[data-testid="side-panel-closed-by"]').inner_text() == 'Closed with: escape')
    opened(); page.keyboard.press('Shift+Tab')
    check('Side panel: Shift+Tab right after opening goes to the last button', focus() == 'in:Dismiss', focus())
    page.locator(P + ' button[aria-label="Close"]').click(); closed()
    check('Side panel: the Close button closes it and returns focus', focus() == 'out:side-panel-open' and 'close-button' in page.locator('[data-testid="side-panel-closed-by"]').inner_text(), focus())

    # ---- Escape layering with a list opened inside the panel
    opened()
    combo = page.locator(P + ' [role="combobox"]')
    combo.click(); page.wait_for_timeout(150)
    n_open = page.locator('[role="listbox"]').count()
    page.keyboard.press('Escape'); page.wait_for_timeout(100)
    check('Side panel: the first Escape closes only the open list inside it', n_open == 1 and page.locator('[role="listbox"]').count() == 0 and d.get_attribute('data-state') == 'open', str(n_open))
    combo.click(); page.wait_for_timeout(150); page.get_by_role('option', name='Freight cost is too high').click(); page.wait_for_timeout(100)
    check('Side panel: an option in a list opened from the panel can be chosen', 'Freight cost' in combo.inner_text() and d.get_attribute('data-state') == 'open', combo.inner_text())

    # ---- Outside click: off by default, optional
    page.mouse.click(200, 500); page.wait_for_timeout(100)
    check('Side panel: by default a click outside does not close it, and focus stays in the panel', d.get_attribute('data-state') == 'open' and focus().startswith('in:'), focus())
    page.evaluate("() => document.activeElement.blur()"); page.keyboard.press('Tab')
    check('Side panel: if focus is lost, Tab brings it back to the panel', focus() == 'in:Close', focus())
    page.evaluate("() => document.activeElement.blur()")  # Escape below must work from the body too
    page.keyboard.press('Escape'); closed()
    toggle('Close on outside click'); opened()
    combo.click(); page.wait_for_timeout(150); page.get_by_role('option', name='Another reason').click(); page.wait_for_timeout(100)
    kept = d.get_attribute('data-state') == 'open'
    page.mouse.click(200, 500); closed()
    check('Side panel: with closeOnOutsideClick a press on the page closes it, a press in its own list does not', kept and 'outside' in page.locator('[data-testid="side-panel-closed-by"]').inner_text())
    toggle('Close on outside click')

    # ---- Sizes and spacing from Figma
    for label, w in (('Small (360 px)', 360), ('Medium (480 px)', 480), ('Large (640 px)', 640)):
        size(label); opened()
        r, c = rect(P), rect(P + ' button[aria-label="Close"]')
        check(f'Side panel {w}: {w} px wide, full height, flush with the right edge; Close is 40 × 40, 16 px from the top and right',
              r == [1440 - w, 0, 1440, 900, w, 900] and c[4:] == [40, 40] and c[1] == 16 and 1440 - c[2] == 16, f'{r} {c}')
        page.keyboard.press('Escape'); closed()
    size('Medium (480 px)'); opened()
    css = lambda sel, props: page.locator(sel).evaluate("(e, ps) => { const s = getComputedStyle(e); return ps.map((p) => s.getPropertyValue(p)); }", props)
    pad = ['padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'row-gap']
    t, b, a = css(P + ' [data-vc-part="side-panel-title"]', pad), css(P + ' [data-vc-part="side-panel-body"]', pad), css(P + ' [data-vc-part="side-panel-actions"]', pad[:4] + ['column-gap'])
    check('Side panel: Title, Body and actions use the Figma padding and gaps', t == ['20px', '64px', '20px', '24px', '4px'] and b == ['24px'] * 4 + ['16px'] and a == ['16px', '24px', '16px', '24px', '8px'], f'{t} {b} {a}')
    hh, ah = rect(P + ' [data-vc-part="side-panel-header"]')[5], rect(P + ' [data-vc-part="side-panel-actions"]')[5]
    check('Side panel: the header is 89 px and the actions 73 px high (Figma)', [hh, ah] == [89, 73], f'{hh} {ah}')
    fr = css(P, ['border-left-width', 'border-top-left-radius', 'border-right-width', 'box-shadow'])
    check('Side panel: 1 px left border only, square corners and the modal elevation', fr[:3] == ['1px', '0px', '0px'] and '12px 32px' in fr[3], str(fr))
    ty = css(P + ' h2', ['font-size', 'line-height']) + css(P + ' [data-vc-part="side-panel-title"] > div', ['font-size', 'line-height'])
    check('Side panel: the title is Heading/Section and the description Body/Compact', ty == ['18px', '24px', '14px', '20px'], str(ty))
    cont = page.locator(P + ' [data-vc-part="side-panel-content"]')
    check('Side panel: content that fits is not a tab stop', cont.get_attribute('tabindex') is None and cont.get_attribute('role') is None)
    page.keyboard.press('Escape'); closed()

    # ---- Long content scrolls in the middle only
    toggle('Long content'); opened()
    before = [rect(P + s) for s in (' [data-vc-part="side-panel-header"]', ' button[aria-label="Close"]', ' [data-vc-part="side-panel-actions"]')]
    check('Side panel: content that overflows is a named region in the tab order', cont.get_attribute('tabindex') == '0' and page.get_by_role('region', name='Dismiss recommendation').count() == 1)
    page.keyboard.press('Tab'); page.keyboard.press('Tab'); f = focus(); ring = css(P + ' [data-vc-part="side-panel-content"]', ['outline-style', 'outline-width'])
    page.keyboard.press('End'); page.wait_for_timeout(500)
    top = cont.evaluate('(e) => [e.scrollTop, e.scrollHeight - e.clientHeight]')
    after = [rect(P + s) for s in (' [data-vc-part="side-panel-header"]', ' button[aria-label="Close"]', ' [data-vc-part="side-panel-actions"]')]
    check('Side panel: the content scrolls with the keyboard and shows a focus ring', f == 'in:side-panel-content' and ring[0] == 'solid' and top[0] > 0 and abs(top[0] - top[1]) < 2, f'{f} {ring} {top}')
    check('Side panel: header, Close and actions stay in place while the content scrolls', before == after, f'{before} {after}')
    page.keyboard.press('Escape'); closed(); toggle('Long content')

    # ---- Show actions off
    toggle('Show actions'); opened()
    check('Side panel: without actions there is no footer', page.locator(P + ' [data-vc-part="side-panel-actions"]').count() == 0 and rect(P + ' [data-vc-part="side-panel-content"]')[3] == 900)
    page.keyboard.press('Escape'); closed(); toggle('Show actions')

    # ---- Slide in and out
    page.locator('[data-testid="side-panel-open"]').click()
    xs = page.evaluate("""(s) => new Promise((res) => { const out = []; const t0 = performance.now(); const f = () => { const e = document.querySelector(s);
        if (e) out.push(Math.round(e.getBoundingClientRect().left)); performance.now() - t0 < 450 ? requestAnimationFrame(f) : res(out); }; f(); })""", P)
    tr = css(P, ['transition-duration', 'transition-property'])
    check('Side panel: it slides in from the right edge in 300 ms', max(xs) > 960 and xs[-1] == 960 and xs == sorted(xs, reverse=True) and '0.3s' in tr[0], f'{xs[:3]}…{xs[-1]} {tr}')
    # Figma: Move in, Left, ease out, 300 ms; closing plays the same move in reverse. Read the panel at fixed points of the
    # animation, so the result doesn't depend on the machine's speed. Standard ease-out is 68% of the way at half time.
    # The click happens in the page, and the wait has a limit: the panel can take a few frames to appear.
    MOVE = """async ([s, button]) => {
        document.querySelector(button).click();
        let e, a; const t0 = performance.now();
        while (!a && performance.now() - t0 < 3000) { await new Promise((r) => requestAnimationFrame(r)); e = document.querySelector(s); a = e && e.getAnimations()[0]; }
        if (!a) return null;
        a.pause();
        const r = [0, 75, 150, 225, 299.9].map((t) => { a.currentTime = t; return Math.round(e.getBoundingClientRect().left); });
        a.play(); return r; }"""
    page.keyboard.press('Escape'); closed()
    ins = page.evaluate(MOVE, [P, '[data-testid="side-panel-open"]']); page.wait_for_timeout(400)
    outs = page.evaluate(MOVE, [P, P + ' button[aria-label="Close"]']); closed()
    near = lambda got, want: bool(got) and all(abs(g - w) <= 3 for g, w in zip(got, want))
    check('Side panel: it starts fully outside the right edge and moves left with a standard ease-out (Figma)', near(ins, [1440, 1259, 1111, 1005, 960]), str(ins))
    check('Side panel: it closes with the same move in reverse', near(outs, ins[::-1]), f'{outs} {ins}')
    page.locator('[data-testid="side-panel-open"]').click(); page.wait_for_timeout(400)
    over = page.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")
    page.keyboard.press('Escape'); page.wait_for_timeout(150)
    mid = page.evaluate("(s) => { const e = document.querySelector(s); return e ? [e.dataset.state, Math.round(e.getBoundingClientRect().left), e.closest('[data-vc-portal]').hasAttribute('inert')] : null; }", P)
    closed()
    check('Side panel: it slides out to the right and is inert while it does', bool(mid) and mid[0] == 'closing' and mid[1] > 960 and mid[2] and over <= 0, str(mid))

    # ---- Four themes: the portaled panel follows the theme
    for brand, app in COMBOS:
        choose(page, {'vcube': 'VCube', 'custom': 'Custom'}[brand]); choose(page, {'light': 'Light', 'dark': 'Dark'}[app])
        opened(); E = EXP[f'{brand}-{app}']
        got = [to_hex(x) for x in css(P, ['background-color', 'border-left-color']) + css(P + ' h2', ['color']) + css(P + ' [data-vc-part="side-panel-title"] > div', ['color'])]
        want = [E['--vc-color-surface-default'], E['--vc-color-border-subtle'], E['--vc-color-text-primary'], E['--vc-color-text-secondary']]
        check(f'Side panel {brand}-{app}: surface, border, title and description use their tokens', got == want, f'{got} {want}')
        page.screenshot(path=str(SHOTS / f'shot-side-panel-{brand}-{app}.png'))
        page.keyboard.press('Escape'); closed()
        check(f'Side panel page {brand}-{app}: every measured contrast pair passes', '✗' not in page.locator('[data-testid="side-panel-contrast"]').inner_text())
    choose(page, 'VCube'); choose(page, 'Light')

    # ---- Below 768 px every size fills the screen
    for w, h in ((375, 812), (320, 640), (767, 900)):
        go(w, h); opened(); r = rect(P)
        ov = page.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")
        check(f'Side panel at {w}px: it fills the screen with no horizontal overflow', r[4:] == [w, h] and ov <= 0, f'{r} {ov}')
        if w == 375: page.screenshot(path=str(SHOTS / 'shot-side-panel-375.png'))
        page.keyboard.press('Escape'); closed()
        ov = page.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")
        check(f'Side panel page at {w}px: no page-level horizontal overflow', ov <= 0, str(ov))
    go(768, 900); opened(); r = rect(P)
    check('Side panel at 768px: Medium is 480 px wide again', r[4] == 480, str(r))
    page.keyboard.press('Escape'); closed()

    # ---- Reduced motion
    if browser:
        ctx = browser.new_context(viewport={'width': 1440, 'height': 900}, reduced_motion='reduce'); q = ctx.new_page(); go(pg=q)
        q.locator('[data-testid="side-panel-open"]').click(); q.wait_for_selector(P)
        x = q.evaluate("(s) => Math.round(document.querySelector(s).getBoundingClientRect().left)", P)
        q.keyboard.press('Escape'); q.wait_for_timeout(80)
        check('Side panel: with reduced motion it appears and goes at once', x == 960 and q.locator(P).count() == 0, str(x))
        ctx.close()
    go()
