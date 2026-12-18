"""Browser checks for Status chip and Delta indicator.

Figma: Components / Indicators (Status chip 1099:520, Delta indicator 1099:499). Called from verify_dsm.py; also runnable
on its own through run_indicators.py.
"""

TONES = ('neutral', 'info', 'success', 'warning', 'danger')


def run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser=None):
    def go(route, width=1440, height=900):
        page.set_viewport_size({'width': width, 'height': height})
        page.goto(BASE + '#/' + route); page.wait_for_load_state('networkidle'); page.wait_for_timeout(250)

    def css(loc, prop):
        return loc.evaluate("(e, p) => getComputedStyle(e)[p]", prop)

    def box(loc):
        return loc.evaluate("(e) => { const r = e.getBoundingClientRect(); return [Math.round(r.width * 10) / 10, Math.round(r.height * 10) / 10]; }")

    def sc_all_pass(testid, n):
        rows = page.get_by_test_id(testid).locator('tbody tr').evaluate_all("(l) => l.map((r) => r.textContent.includes('✓'))")
        return all(rows) and len(rows) == n, str(rows)

    # ------------------------------------------------------------------ Status chip
    go('indicators/status-chip')
    m = page.get_by_test_id('status-chip-matrix')
    filled = m.locator('[data-vc-component=status-chip][data-appearance=filled]')
    minimal = m.locator('[data-vc-component=status-chip][data-appearance=minimal]')
    fh = filled.evaluate_all("(l) => l.map((e) => Math.round(e.getBoundingClientRect().height))")
    mh = minimal.evaluate_all("(l) => l.map((e) => Math.round(e.getBoundingClientRect().height))")
    check('Status chip: five Filled chips are 24 high; five Minimal chips are 20 high', fh == [24] * 5 and mh == [20] * 5, f'{fh} {mh}')
    g = filled.first.locator('svg, [style*=mask], span span').first
    gs = filled.first.evaluate("(e) => { const i = e.querySelector('[aria-hidden=true]'); const r = i.getBoundingClientRect(); return [r.width, r.height, i.getAttribute('aria-hidden')]; }")
    check('Status chip: the glyph is 16 × 16 and aria-hidden', gs[:2] == [16, 16] and gs[2] == 'true', str(gs))
    ft = css(filled.first, 'fontSize') + '/' + css(filled.first, 'lineHeight')
    mt = css(minimal.first, 'fontSize') + '/' + css(minimal.first, 'lineHeight')
    check('Status chip: Filled is Label/Status 12/16, Minimal is Body/Compact 14/20', ft == '12px/16px' and mt == '14px/20px', f'{ft} {mt}')
    check('Status chip: no role and no focus stop', filled.first.get_attribute('role') is None and filled.first.get_attribute('tabindex') is None)
    page.get_by_test_id('status-chip-demo').locator('[data-vc-component=status-chip]').click()
    check('Status chip: click does not move focus onto it', page.evaluate("document.activeElement.getAttribute('data-vc-component')") != 'status-chip')
    for b, a in COMBOS:
        set_theme(page, b, a)
        e = EXP[f'{b}-{a}']
        bad = []
        for i, t in enumerate(TONES):
            loc = filled.nth(i)
            bgc = to_hex(css(loc, 'backgroundColor'))
            tx = to_hex(css(loc, 'color'))
            ic = to_hex(css(loc.locator('[aria-hidden=true]').first.locator('xpath=..'), 'color'))
            if bgc != e[f'--vc-color-status-{t}-background'] or tx != e['--vc-color-text-primary'] or ic != e[f'--vc-color-status-{t}-icon']:
                bad.append((t, bgc, tx, ic))
        check(f'Status chip {b}-{a}: fill, label and glyph follow color/status/<tone>/*', not bad, str(bad))
        ok, d = sc_all_pass('status-chip-contrast', 15)
        check(f'Status chip {b}-{a}: every contrast pairing on the page passes', ok, d)
    set_theme(page, 'vcube', 'light')
    for w in (375, 1440):
        go('indicators/status-chip', w)
        ov = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        check(f'Status chip: no horizontal page overflow at {w}px', ov <= 0, str(ov))
    page.screenshot(path=str(SHOTS / 'status-chip-375.png'), full_page=False)
    go('indicators/status-chip')
    page.get_by_test_id('status-chip-demo').scroll_into_view_if_needed()
    page.get_by_role('textbox').first.fill('A very long status label that must not truncate at all')
    w = page.get_by_test_id('status-chip-demo').locator('[data-vc-component=status-chip]')
    tr = w.evaluate("(e) => [getComputedStyle(e).textOverflow, e.scrollWidth <= Math.ceil(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)]")
    check('Status chip: a long label grows the chip; nothing is truncated; stays one line', tr[0] != 'ellipsis' and tr[1] and tr[2] == 24, str(tr))

    # ------------------------------------------------------------------ Delta indicator
    go('indicators/delta-indicator')
    mx = page.get_by_test_id('delta-matrix')
    items = mx.locator('[data-vc-component=delta-indicator]')
    info = items.evaluate_all("(l) => l.map((e) => [e.dataset.change, e.dataset.meaning, !!e.querySelector('[data-part=icon]'), !!e.querySelector('[data-part=meaning]'), !!e.querySelector('[data-part=comparison]')])")
    check('Delta indicator: five rows × (default, with meaning) render with the right change and meaning',
          len(info) == 10 and [i[:2] for i in info[::2]] == [['increase', 'favorable'], ['increase', 'unfavorable'], ['decrease', 'favorable'], ['decrease', 'unfavorable'], ['none', 'neutral']]
          and all(i[2] for i in info) and all(i[3] for i in info[1::2]) and not any(i[3] for i in info[::2]) and all(i[4] for i in info[::2]), str(info))
    d0 = items.first
    gs = d0.evaluate("(e) => { const r = e.querySelector('[data-part=icon] [aria-hidden=true], [data-part=icon] > *').getBoundingClientRect(); return [r.width, r.height]; }")
    dt = css(d0, 'fontSize') + '/' + css(d0, 'lineHeight')
    check('Delta indicator: arrow is 16 × 16; text is Body/Compact 14/20', gs == [16, 16] and dt == '14px/20px', f'{gs} {dt}')
    check('Delta indicator: no role and no focus stop', d0.get_attribute('role') is None and d0.get_attribute('tabindex') is None)
    for b, a in COMBOS:
        set_theme(page, b, a)
        e = EXP[f'{b}-{a}']
        want = {'favorable': e['--vc-color-status-success-icon'], 'unfavorable': e['--vc-color-status-danger-icon'], 'neutral': e['--vc-color-text-secondary']}
        bad = []
        for i in range(0, 10, 2):
            it = items.nth(i)
            mean = it.get_attribute('data-meaning')
            ic = to_hex(css(it.locator('[data-part=icon]'), 'color'))
            vc = to_hex(css(it.locator('[data-part=value]'), 'color'))
            cc = to_hex(css(it.locator('[data-part=comparison]'), 'color'))
            if ic != want[mean] or vc != e['--vc-color-text-primary'] or cc != e['--vc-color-text-secondary']:
                bad.append((mean, ic, vc, cc))
        check(f'Delta indicator {b}-{a}: arrow follows meaning; value is text/primary; comparison is text/secondary', not bad, str(bad))
        ok, d = sc_all_pass('delta-contrast', 5)
        check(f'Delta indicator {b}-{a}: every contrast pairing on the page passes', ok, d)
    set_theme(page, 'vcube', 'light')
    # Try it toggles
    demo = page.get_by_test_id('delta-demo').locator('[data-vc-component=delta-indicator]')
    page.get_by_role('switch', name='Show icon').click() if page.get_by_role('switch', name='Show icon').count() else page.get_by_label('Show icon').click()
    check('Delta indicator: Show icon off removes the arrow', demo.locator('[data-part=icon]').count() == 0)
    for w in (375, 1440):
        go('indicators/delta-indicator', w)
        ov = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        check(f'Delta indicator: no horizontal page overflow at {w}px', ov <= 0, str(ov))
    page.screenshot(path=str(SHOTS / 'delta-375.png'))
    go('indicators/delta-indicator')
    narrow = page.evaluate("""() => { const d = document.querySelector('[data-testid=delta-matrix] [data-vc-component=delta-indicator]'); const w = d.style.width; d.style.width = '90px'; const r = d.getBoundingClientRect(); const ov = d.scrollWidth > d.clientWidth + 1; d.style.width = w; return [Math.round(r.height), ov]; }""")
    check('Delta indicator: in a narrow container the comparison wraps instead of overflowing', narrow[0] >= 40 and not narrow[1], str(narrow))
    page.screenshot(path=str(SHOTS / 'delta-1440.png'))
