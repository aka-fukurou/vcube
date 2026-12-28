"""Browser checks for the Delta indicator component and its page: arrows, type and spacing from Figma, colors in the four
themes, wrapping, static text semantics and density.

Called from verify_dsm.py. Screen-reader output is NOT covered; forced colors is covered by forced_colors_checks.py.
"""
from header_controls import choose

ROUTE = 'indicators/delta-indicator'
PAIRS = [['increase', 'favorable'], ['increase', 'unfavorable'], ['decrease', 'favorable'], ['decrease', 'unfavorable'], ['no-change', 'neutral']]
TOKEN = {'favorable': '--vc-color-status-success-icon', 'unfavorable': '--vc-color-status-danger-icon', 'neutral': '--vc-color-text-secondary'}


def run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser=None):
    def go(width=1440, height=900):
        page.set_viewport_size({'width': width, 'height': height})
        page.goto('about:blank'); page.goto(BASE + '#/' + ROUTE); page.wait_for_load_state('networkidle'); page.wait_for_timeout(300)

    SPEC = '[data-testid="delta-variants"] [data-vc-component="delta-indicator"]'
    demo = page.locator('[data-testid="delta-demo"]')
    look = lambda sel: page.evaluate("""(sel) => [...document.querySelectorAll(sel)].map((e) => {
      const s = getComputedStyle(e), k = [...e.children], i = k.find((x) => x.classList.contains('paint-current')), t = k.filter((x) => x !== i), g = i && getComputedStyle(i), r = e.getBoundingClientRect();
      return { c: e.dataset.change, m: e.dataset.meaning, h: r.height, gap: s.columnGap, row: s.rowGap, font: [s.fontSize, s.lineHeight, s.fontWeight].join('/'), text: e.textContent, icon: g && g.backgroundColor, mask: g && g.maskImage,
        isize: i && [i.offsetWidth, i.offsetHeight].join('x'), cy: i && Math.abs(i.getBoundingClientRect().top + 8 - r.top - r.height / 2), value: getComputedStyle(t[0]).color, rest: t.slice(1).map((x) => getComputedStyle(x).color) }; })""", sel)

    go()
    all_ = look(SPEC); comp, word = all_[:5], all_[5:]
    check('Delta indicator: the five Figma pairs of change and meaning are shown', [[x['c'], x['m']] for x in comp] == PAIRS and [[x['c'], x['m']] for x in word] == PAIRS, str([[x['c'], x['m']] for x in comp]))
    check('Delta indicator: 20 px high, 4 px gap, none between lines, Body/Compact 14/20 (Figma)', all(x['h'] == 20 and x['gap'] == '4px' and x['row'] in ('normal', '0px') and x['font'] == '14px/20px/400' for x in all_), str(all_[0]))
    masks = [x['mask'] for x in comp]
    check('Delta indicator: the arrow is 16 × 16, centered, and its shape follows the change, not the meaning', all(x['isize'] == '16x16' and x['cy'] < 0.6 for x in all_) and masks[0] == masks[1] and masks[2] == masks[3] and len(set(masks)) == 3, str([x['isize'] for x in all_]))
    check('Delta indicator: Show meaning adds the Figma words, and it is off by default', [x['text'].split('· ')[-1] for x in word] == ['Favorable', 'Unfavorable', 'Favorable', 'Unfavorable', 'Neutral'] and all('·' not in x['text'] for x in comp), str([x['text'] for x in all_]))
    check('Delta indicator: negative values use a true minus sign', all(x['text'].startswith('−') for x in all_ if x['c'] == 'decrease') and not any('-' in x['text'] for x in all_), str([x['text'] for x in all_]))

    # Playground. Figma: "+13.1%" with "vs prior 30d" is 149 × 20. CI's headless browser rounds letter widths, so the
    # total may differ by up to 3 px; the icon and gaps must be exact.
    b = demo.bounding_box()
    around = demo.evaluate("(e) => { const w = [...e.children].slice(1).reduce((n, c) => n + c.getBoundingClientRect().width, 0); return Math.round((e.getBoundingClientRect().width - w) * 10) / 10; }")
    check('Delta indicator: the default is 149 × 20 as in Figma, with exactly 24 px for the arrow and gaps', abs(b['width'] - 149) <= 3 and b['height'] == 20 and around == 24, f'{b} {around}')
    tog = lambda n: page.get_by_label(n, exact=True).click()
    tog('Show icon'); page.wait_for_timeout(100)
    check('Delta indicator: Show icon off removes the arrow and its gap', demo.locator('.paint-current').count() == 0 and abs(b['width'] - demo.bounding_box()['width'] - 20) < 0.6, str(demo.bounding_box()))
    tog('Show icon'); tog('Show comparison'); page.wait_for_timeout(100)
    check('Delta indicator: without a comparison only the value is left', demo.inner_text().strip() == '+13.1%', demo.inner_text())
    tog('Show comparison'); tog('Show meaning'); page.wait_for_timeout(100)
    check('Delta indicator: text order is value, meaning, comparison, with spaces between', demo.evaluate('(e) => e.textContent') == '+13.1% · Favorable vs prior 30d', demo.evaluate('(e) => e.textContent'))
    tog('Show meaning'); tog('Narrow container (112px)'); page.wait_for_timeout(100)
    n = demo.evaluate("(e) => { const [i, v, c] = [...e.children].map((x) => x.getBoundingClientRect()), b = e.parentElement; return [e.getBoundingClientRect().height, Math.abs(i.top + 8 - v.top - 10) < 0.6, c.top - v.top, b.scrollWidth <= b.clientWidth]; }")
    check('Delta indicator: in a narrow container the comparison moves to the next line and nothing is clipped', n == [40, True, 20, True], str(n))
    tog('Narrow container (112px)')
    page.get_by_label('Change', exact=True).select_option('no-change'); page.wait_for_timeout(100)
    check('Delta indicator: No change is always Neutral, and Meaning can no longer be chosen', demo.get_attribute('data-meaning') == 'neutral' and page.get_by_label('Meaning', exact=True).count() == 0)

    sem = page.evaluate("""(sel) => [...document.querySelectorAll(sel)].map((e) => [e.tagName, e.getAttribute('role'), e.getAttribute('tabindex'), e.firstElementChild.getAttribute('aria-hidden')].join())""", SPEC)
    check('Delta indicator: plain text with no role or focus, and the arrow is hidden from assistive technology', set(sem) == {'SPAN,,,true'}, str(set(sem)))
    d = page.evaluate("""(sel) => { const r = []; for (const v of ['compact', 'comfortable', 'spacious']) { document.documentElement.setAttribute('data-vc-density', v); r.push([...document.querySelectorAll(sel)].map((e) => e.getBoundingClientRect().height + 'x' + Math.round(e.getBoundingClientRect().width)).join()); }
      document.documentElement.removeAttribute('data-vc-density'); return r; }""", SPEC)
    check('Delta indicator: the size is the same at the three densities', len(set(d)) == 1, str(d))
    go()

    seen = {}
    for brand, app in COMBOS:
        choose(page, {'vcube': 'VCube', 'custom': 'Custom'}[brand]); choose(page, {'light': 'Light', 'dark': 'Dark'}[app]); page.wait_for_timeout(150)
        E = EXP[f'{brand}-{app}']; now = look(SPEC)
        bad = [(x['c'], x['m'], x['icon'], x['value'], x['rest']) for x in now if to_hex(x['icon']) != E[TOKEN[x['m']]] or to_hex(x['value']) != E['--vc-color-text-primary'] or [to_hex(c) for c in x['rest']] != [E['--vc-color-text-secondary']]]
        check(f'Delta indicator {brand}-{app}: arrow, value, meaning and comparison use their tokens', not bad, str(bad[:2]))
        check(f'Delta indicator page {brand}-{app}: every measured contrast pair passes', '✗' not in page.locator('[data-testid="delta-contrast"]').inner_text())
        seen[(brand, app)] = [x['icon'] for x in now]
        page.locator('[data-testid="delta-variants"]').screenshot(path=str(SHOTS / f'shot-delta-{brand}-{app}.png'))
    check('Delta indicator: the arrow colors do not follow the brand', all(seen[('vcube', a)] == seen[('custom', a)] for a in ('light', 'dark')))
    choose(page, 'VCube'); choose(page, 'Light')
    page.locator('[data-testid="delta-kpis"]').screenshot(path=str(SHOTS / 'shot-delta-kpis.png'))

    over = []
    for w in (320, 375, 1440):
        go(w, 800)
        if page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") > 1: over.append(w)
        if w == 375: page.locator('[data-testid="delta-kpis"]').screenshot(path=str(SHOTS / 'shot-delta-kpis-375.png'))
    check('Delta indicator page: no page-level horizontal overflow at 320, 375 and 1440px', not over, str(over))
    go()
