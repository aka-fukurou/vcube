"""Browser checks for the Progress bar component and its page: semantics, size from Figma, fill widths, the moving
segment and reduced motion, four themes, emulated forced colors and overflow.

Called from verify_dsm.py. Screen-reader output is NOT covered.
"""
from header_controls import choose

ROUTE = 'indicators/progress-bar'
SPEC = '[data-testid="progress-bar-specimens"] [data-vc-component="progress-bar"]'
DEMO = '[data-testid="progress-bar-demo"] [data-vc-component="progress-bar"]'
LOOK = """(sel) => [...document.querySelectorAll(sel)].map((e) => { const f = e.firstElementChild, s = getComputedStyle(e), g = getComputedStyle(f);
  return { role: e.getAttribute('role'), now: e.getAttribute('aria-valuenow'), min: e.getAttribute('aria-valuemin'), max: e.getAttribute('aria-valuemax'), tab: e.getAttribute('tabindex'),
    name: (document.getElementById(e.getAttribute('aria-labelledby')) || {}).textContent, h: e.getBoundingClientRect().height, fh: f.getBoundingClientRect().height,
    ratio: f.getBoundingClientRect().width / e.getBoundingClientRect().width, left: (f.getBoundingClientRect().left - e.getBoundingClientRect().left) / e.getBoundingClientRect().width,
    track: s.backgroundColor, fill: g.borderTopColor, anim: g.animationName, outline: s.outlineStyle }; })"""


def run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser=None):
    def go(width=1440, height=900, target=None):
        p = target or page
        p.set_viewport_size({'width': width, 'height': height})
        p.goto('about:blank'); p.goto(BASE + '#/' + ROUTE); p.wait_for_load_state('networkidle'); p.wait_for_timeout(500)

    go()
    bars = page.evaluate(LOOK, SPEC)
    check('Progress bar: role, range and no tab stop on every bar', len(bars) == 5 and all((b['role'], b['min'], b['max'], b['tab']) == ('progressbar', '0', '100', None) for b in bars), str(bars[0]))
    check('Progress bar: named by the file name beside it', [b['name'].endswith(('.pdf', '.jpg', '.csv')) for b in bars] == [True] * 5, str([b['name'] for b in bars]))
    check('Progress bar: 4 px high track and fill (Figma)', all(b['h'] == 4 and b['fh'] == 4 for b in bars), str([(b['h'], b['fh']) for b in bars]))
    check('Progress bar: the fill matches the value, and unknown gives no current value', [b['now'] for b in bars] == ['0', '25', '64', '100', None] and all(abs(b['ratio'] - w) < 0.01 for b, w in zip(bars, (0, .25, .64, 1, .3))), str([(b['now'], b['ratio']) for b in bars]))
    check('Progress bar: only the unknown bar moves', [b['anim'] for b in bars] == ['none'] * 4 + ['vc-progress-indeterminate'], str([b['anim'] for b in bars]))

    page.get_by_label('Value', exact=True).select_option('90'); page.wait_for_timeout(500)
    d = page.evaluate(LOOK, DEMO)[0]
    check('Progress bar: changing the value updates the fill and the value', d['now'] == '90' and abs(d['ratio'] - .9) < 0.01, str(d))
    page.get_by_label('Unknown duration', exact=True).click(); page.wait_for_timeout(200)
    d = page.evaluate(LOOK, DEMO)[0]
    check('Progress bar: switching to unknown removes the current value', d['now'] is None and d['anim'] == 'vc-progress-indeterminate', str(d))

    page.emulate_media(reduced_motion='reduce'); go()
    last = page.evaluate(LOOK, SPEC)[-1]
    check('Progress bar: with reduced motion the unknown segment rests in the middle', last['anim'] == 'none' and abs(last['left'] - .35) < 0.01, str(last))
    page.emulate_media(reduced_motion='no-preference'); go()

    for brand, app in COMBOS:
        choose(page, {'vcube': 'VCube', 'custom': 'Custom'}[brand]); choose(page, {'light': 'Light', 'dark': 'Dark'}[app]); page.wait_for_timeout(200)
        E = EXP[f'{brand}-{app}']; now = page.evaluate(LOOK, SPEC)
        check(f'Progress bar {brand}-{app}: track and fill use their tokens', all(to_hex(b['track']) == E['--vc-progress-bar-track-background'] and to_hex(b['fill']) == E['--vc-progress-bar-fill-background'] for b in now), str(now[1]))
        check(f'Progress bar page {brand}-{app}: every measured contrast pair passes', '✗' not in page.locator('[data-testid="progress-bar-contrast"]').inner_text())
        page.locator('[data-testid="progress-bar-specimens"]').screenshot(path=str(SHOTS / f'shot-progress-bar-{brand}-{app}.png'))
    choose(page, 'VCube'); choose(page, 'Light')

    over = []
    for w in (320, 375, 1440):
        go(w, 800)
        if page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") > 1: over.append(w)
        if w == 375: page.locator('[data-testid="progress-bar-specimens"]').screenshot(path=str(SHOTS / 'shot-progress-bar-375.png'))
    check('Progress bar page: no page-level horizontal overflow at 320, 375 and 1440px', not over, str(over))

    if browser:
        for scheme in ('light', 'dark'):
            ctx = browser.new_context(forced_colors='active', color_scheme=scheme); fc = ctx.new_page(); go(target=fc)
            bar = fc.locator(SPEC).nth(2); bar.scroll_into_view_if_needed()
            on = bar.screenshot()
            bar.locator('[data-vc-part="fill"]').evaluate("(e) => { e.style.visibility = 'hidden'; }"); fc.wait_for_timeout(50)
            state = fc.evaluate(LOOK, SPEC)[2]
            check(f'Forced colors {scheme} (emulated): the progress fill shows in the pixels and the track is outlined', bar.screenshot() != on and state['outline'] == 'solid', str(state))
            ctx.close()
    go()
