"""Browser checks for icons and other currentColor shapes in forced-colors mode (Windows contrast themes).

Visits every page in the sidebar with Chromium's forced-colors emulation, in a light and a dark palette. Real Windows
contrast themes, Firefox and Safari are NOT covered.

Called from verify_dsm.py.
"""

# Every visible shape: masked elements, plus anything using the paint-current utility.
SHAPES = """() => [...document.querySelectorAll('body *')].filter((e) => { const m = getComputedStyle(e).maskImage; return (e.classList.contains('paint-current') || (m && m !== 'none')) && e.getClientRects().length; })
  .map((e) => { const b = getComputedStyle(e, '::before'); let p = e.parentElement; while (getComputedStyle(p).backgroundColor.match(/, 0(\\.\\d+)?\\)$/) && p.parentElement) p = p.parentElement;
    return { cls: e.className, painted: b.content !== 'none' && b.borderTopWidth === '100px', color: b.borderTopColor, text: getComputedStyle(e.parentElement).color, bg: getComputedStyle(p).backgroundColor }; })"""

# Shapes whose pixels are compared with and without the shape: [route, name, selector]
PIXELS = [
    ['buttons/icon-button', 'Icon Button', '[data-vc-component="icon-button"] .paint-current'],
    ['menus/action-menu', 'Action Menu dots', '[aria-haspopup="menu"] .paint-current'],
    ['navigation/breadcrumb', 'Breadcrumb chevron', '[data-vc-component="breadcrumb"] .paint-current'],
    ['forms/radio', 'Radio dot', '[data-vc-component="radio"] .paint-current'],
    ['forms/checkbox', 'Checkbox mark', '[data-vc-component="checkbox"] .paint-current'],
    ['forms/select', 'Select chevron', '[data-vc-component="select"] .paint-current'],
    ['indicators/stepper', 'Stepper check icon', '[data-vc-component="stepper"] [data-state="completed"] .paint-current'],
    ['indicators/status-chip', 'Status chip icon', '[data-vc-component="status-chip"] .paint-current'],
]


def run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser=None):
    if not browser:
        return
    page.goto(BASE); page.wait_for_load_state('networkidle')
    routes = page.evaluate("() => [...new Set([...document.querySelectorAll('nav a[href^=\"#/\"]')].map((a) => a.getAttribute('href').slice(2)))]")
    for scheme in ('light', 'dark'):
        ctx = browser.new_context(viewport={'width': 1440, 'height': 900}, forced_colors='active', color_scheme=scheme); fc = ctx.new_page()
        go = lambda r: (fc.goto(BASE + '#/' + r), fc.wait_for_timeout(120))
        fc.goto(BASE); fc.wait_for_load_state('networkidle')
        bad = []; n = 0
        for r in routes:
            go(r); shapes = fc.evaluate(SHAPES); n += len(shapes)
            bad += [(r, s) for s in shapes if not s['painted'] or s['color'] != s['text'] or s['color'] == s['bg']]
        check(f'Forced colors {scheme} (emulated): every icon on every page is drawn in the text color around it', not bad and len(routes) > 30 and n > 200, f'{len(routes)} pages, {n} shapes, {len(bad)} bad {bad[:4]}')
        hidden = []
        for r, name, sel in PIXELS:
            go(r); el = fc.locator(sel).locator('visible=true').first
            if not el.count(): hidden.append(name + ' (not found)'); continue
            el.scroll_into_view_if_needed(); fc.mouse.move(0, 0); fc.wait_for_timeout(150); box = el.bounding_box(); on = fc.screenshot(clip=box)
            el.evaluate("(e) => { e.style.visibility = 'hidden'; }"); fc.wait_for_timeout(50)
            if fc.screenshot(clip=box) == on: hidden.append(name)
        check(f'Forced colors {scheme} (emulated): Icon Button, menu, breadcrumb, radio, checkbox, select and chip shapes show in the pixels', not hidden, str(hidden))
        ctx.close()
    page.goto(BASE + '#/buttons/icon-button'); page.wait_for_timeout(300)
    n = page.evaluate("() => [...document.querySelectorAll('.paint-current')].map((e) => [getComputedStyle(e, '::before').content, getComputedStyle(e).backgroundColor === getComputedStyle(e).color].join())")
    check('Outside forced colors, icons are drawn as before (a background, no extra border)', len(n) > 3 and set(n) == {'none,true'}, str(set(n)))
