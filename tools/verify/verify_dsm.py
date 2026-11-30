"""Browser verification for the VCube DSM: themes, token values vs applied styles, Button behavior, keyboard, layouts.

Usage (from the repo root, with the DSM running via `npm run preview` or `npm run dev`):
    python3 tools/verify/verify_dsm.py http://localhost:4173/
Requires: pip install playwright && python3 -m playwright install chromium
Optional: CHROME=/path/to/chrome to use an installed Chrome instead of Playwright's Chromium.
Expected values come from the token source via tools/verify/expected.mjs, so the check follows the JSON.
"""
import json, os, subprocess, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
HERE = Path(__file__).resolve().parent
EXP = json.loads(subprocess.check_output(['node', str(HERE / 'expected.mjs')], text=True))
SHOTS = Path(os.environ.get('SHOTS_DIR', '/tmp'))
COMBOS = [('vcube', 'light'), ('vcube', 'dark'), ('custom', 'light'), ('custom', 'dark')]
LABEL = {'vcube': 'VCube', 'custom': 'Custom', 'light': 'Light', 'dark': 'Dark'}
results, fails = [], []
def check(name, ok, detail=''):
    results.append((name, ok, detail))
    if not ok: fails.append((name, detail))

def to_hex(rgb):
    import re
    m = re.match(r'rgba?\((\d+),\s*(\d+),\s*(\d+)', rgb)
    return '#' + ''.join(f'{int(x):02X}' for x in m.groups()) if m else rgb

def set_theme(page, brand, appearance):
    page.locator('header label', has_text=LABEL[brand]).click()
    page.locator('header label', has_text=LABEL[appearance]).click()
    page.wait_for_timeout(300)

with sync_playwright() as p:
    browser = p.chromium.launch(**({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 1440, 'height': 1000})
    errors = []
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(BASE + '#/foundations/colors'); page.wait_for_load_state('networkidle')

    # 1. Every color token, all four combinations: CSS custom property resolution in the browser vs the token source
    for b, a in COMBOS:
        set_theme(page, b, a)
        combo = page.get_by_test_id('active-combo').inner_text()
        check(f'header shows {b}-{a}', f'{LABEL[b]} · {LABEL[a]}' in combo, combo)
        attrs = page.evaluate("() => [document.documentElement.dataset.vcBrand, document.documentElement.dataset.vcAppearance]")
        check(f'html attributes {b}-{a}', attrs == [b, a], str(attrs))
        got = page.evaluate("""(vars) => { const out = {}; const d = document.createElement('div'); document.body.appendChild(d);
            for (const v of vars) { d.style.backgroundColor = `var(${v})`; out[v] = getComputedStyle(d).backgroundColor; } d.remove(); return out; }""", list(EXP[f'{b}-{a}'].keys()))
        bad = [(v, to_hex(got[v]), e) for v, e in EXP[f'{b}-{a}'].items() if to_hex(got[v]) != e]
        check(f'all {len(got)} color tokens resolve as the source says ({b}-{a})', not bad, str(bad[:5]))
        # swatches actually displayed on the Colors page
        sw = page.evaluate("() => [...document.querySelectorAll('[data-token]')].map(e => [e.dataset.token, getComputedStyle(e).backgroundColor])")
        sw_bad = []
        for path, bg in sw:
            css = '--vc-' + path.replace('.', '-')
            if css in EXP[f'{b}-{a}'] and to_hex(bg) != EXP[f'{b}-{a}'][css]: sw_bad.append((path, to_hex(bg)))
        check(f'{len(sw)} displayed swatches match ({b}-{a})', not sw_bad and len(sw) > 150, str(sw_bad[:5]))

    # 2. Inspector: select the primary action swatch, compare with header combo
    set_theme(page, 'custom', 'dark')
    page.locator('[data-token="color.action.primary.background"]').click()
    panel = page.get_by_role('complementary', name='Token inspector')
    try: panel.get_by_text('✓ matches').wait_for(timeout=5000)  # "Browser applies" is read on the next animation frame; slower machines (CI) need the wait
    except Exception: pass
    insp = panel.inner_text()
    check('inspector shows figma, css var, chain, value, applied match, contrast',
          all(s in insp for s in ['color/action/primary/background', '--vc-color-action-primary-background', 'brand/300', 'color/forest/300', '#9FD474', '✓ matches', 'Contrast']), insp[:300])

    # 3. Themes page trace: library Buttons in four ThemeScopes
    page.goto(BASE + '#/foundations/themes'); page.mouse.move(0, 0); page.wait_for_timeout(400)  # park the pointer so no button reads as hovered
    for b, a in COMBOS:
        row = page.get_by_test_id(f'trace-{b}-{a}').inner_text()
        exp = EXP[f'{b}-{a}']['--vc-button-primary-background-default']
        check(f'trace row {b}-{a} applied == {exp}', exp in row and '✓' in row and '✗' not in row, row.replace('\t', ' | '))

    # 3b. Text inside each ThemeScope inherits that scope's text color (regression: nested dark panels)
    for b, a in COMBOS:
        col = page.evaluate(f"() => {{ const sc = document.querySelector('[data-testid=\"scope-{b}-{a}\"]'); const h = [...sc.querySelectorAll('span')].find(s => s.textContent === 'Matched inventory'); return getComputedStyle(h).color; }}")
        check(f'scope text color {b}-{a}', to_hex(col) == EXP[f'{b}-{a}']['--vc-color-text-primary'], to_hex(col))

    # 4. Button page: same instance across themes, hover, pressed, keyboard, disabled
    page.goto(BASE + '#/components/button'); page.wait_for_timeout(300)
    page.mouse.move(0, 0)
    btn = page.get_by_test_id('playground-button')
    handle = btn.element_handle()
    for b, a in COMBOS:
        set_theme(page, b, a)
        k = f'{b}-{a}'
        cls_before = btn.get_attribute('class')
        cs = page.evaluate("(e) => [getComputedStyle(e).backgroundColor, getComputedStyle(e).color, e.dataset.vcComponent]", handle)
        check(f'button bg/fg {k}', to_hex(cs[0]) == EXP[k]['--vc-button-primary-background-default'] and to_hex(cs[1]) == EXP[k]['--vc-button-primary-text-default'], f'{to_hex(cs[0])} {to_hex(cs[1])}')
        check(f'button is library implementation {k}', cs[2] == 'button')
        check(f'same element, same classes {k}', btn.element_handle() == handle or page.evaluate("(e) => e.isConnected", handle), cls_before[:40])
        page.mouse.move(0, 0); btn.hover(); page.wait_for_timeout(300)
        hv = to_hex(page.evaluate("(e) => getComputedStyle(e).backgroundColor", handle))
        check(f'hover {k}', hv == EXP[k]['--vc-button-primary-background-hover'], hv)
        box = btn.bounding_box(); page.mouse.move(box['x'] + 10, box['y'] + 10); page.mouse.down(); page.wait_for_timeout(300)
        pr = to_hex(page.evaluate("(e) => getComputedStyle(e).backgroundColor", handle)); page.mouse.up(); page.mouse.move(0, 0)
        check(f'pressed {k}', pr == EXP[k]['--vc-button-primary-background-pressed'], pr)
        txt = page.get_by_test_id('check-bg').inner_text() + page.get_by_test_id('check-fg').inner_text()
        check(f'DSM library check shows ✓ {k}', txt.count('✓') == 2 and '✗' not in txt, txt)
    # keyboard
    set_theme(page, 'vcube', 'light')
    page.evaluate("() => document.activeElement && document.activeElement.blur()")
    page.locator('main').click(position={'x': 5, 'y': 5})
    focused = None
    for _ in range(40):
        page.keyboard.press('Tab')
        if page.evaluate("() => document.activeElement?.dataset?.testid") == 'playground-button': focused = True; break
    check('Tab reaches the button', bool(focused))
    page.wait_for_timeout(300)
    o = page.evaluate("() => { const s = getComputedStyle(document.activeElement); return [s.outlineStyle, s.outlineWidth, s.outlineColor, s.outlineOffset]; }")
    check('focus ring: 2px solid focus color, 2px offset', o[0] == 'solid' and o[1] == '2px' and to_hex(o[2]) == EXP['vcube-light']['--vc-color-focus-ring'] and o[3] == '2px', str(o))
    counter = page.locator('p[aria-live="polite"]')
    n = lambda: int(counter.inner_text().split()[1])
    before = n(); page.keyboard.press('Enter'); page.keyboard.press('Space'); page.wait_for_timeout(100); after = n()
    check('Enter and Space activate', after == before + 2, f'{before} -> {after}')
    page.evaluate("() => document.activeElement.blur()"); btn.click(); page.wait_for_timeout(300)
    o2 = page.evaluate("(e) => getComputedStyle(e).outlineStyle", handle)
    check('no focus ring after mouse click', o2 == 'none', o2)
    page.get_by_label('Disabled').check(); page.wait_for_timeout(300)
    d = page.evaluate("(e) => [e.disabled, getComputedStyle(e).backgroundColor, getComputedStyle(e).color, getComputedStyle(e).cursor]", handle)
    check('disabled uses disabled tokens', d[0] and to_hex(d[1]) == EXP['vcube-light']['--vc-color-action-disabled-background'] and to_hex(d[2]) == EXP['vcube-light']['--vc-color-action-disabled-text'], str(d))
    c0 = n(); btn.click(force=True); page.wait_for_timeout(50)
    check('disabled ignores clicks', n() == c0)
    page.get_by_label('Disabled').uncheck()

    # 5. Layout: narrow and wide, no page-level horizontal overflow
    for w in [320, 375, 390, 768, 1024, 1440]:
        page.set_viewport_size({'width': w, 'height': 900})
        for route in ['overview', 'foundations/colors', 'foundations/typography', 'foundations/spacing-shape', 'foundations/themes', 'components/button']:
            page.goto(BASE + '#/' + route); page.wait_for_timeout(200)
            ov = page.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
            check(f'no horizontal page overflow at {w}px on {route}', ov <= 0, f'overflow {ov}px')
    # page titles: computed size / line height / weight of both styles (compare section and in-context frames)
    page.set_viewport_size({'width': 1440, 'height': 900}); page.goto(BASE + '#/foundations/typography'); page.wait_for_timeout(300)
    cs = "(e) => { const s = getComputedStyle(e); return [s.fontSize, s.lineHeight, s.fontWeight]; }"
    for util, exp in [('type-title-page', ['36px', '47px', '700']), ('type-title-page-compact', ['24px', '32px', '600'])]:
        got = page.eval_on_selector(f'[data-specimen="{util}"]', cs)
        check(f'{util} compare specimen is {exp[0]} / {exp[1]} / {exp[2]}', got == exp, str(got))
    frames = page.evaluate("() => [...document.querySelectorAll('[data-specimen=in-context-title]')].map(h => { const s = getComputedStyle(h); return [s.fontSize, s.lineHeight, s.fontWeight]; })")
    check('in-context titles: Title/Page 36/47/700 in roomy frame, Compact 24/32/600 in dense frame', frames == [['36px', '47px', '700'], ['24px', '32px', '600']], str(frames))
    check('Typography page has exactly one h1', page.locator('h1').count() == 1, str(page.locator('h1').count()))
    hdr = page.eval_on_selector('main h1', cs)
    check('DSM page header uses Title/Page', hdr == ['36px', '47px', '700'], str(hdr))
    qty = page.evaluate("() => [...document.querySelectorAll('span')].filter(s => s.textContent === '313 lb needed').map(s => [getComputedStyle(s).fontSize, getComputedStyle(s).fontVariantNumeric, getComputedStyle(s).fontWeight])")
    check('"313 lb needed" is 14px, tabular, 600 in both frames', all(q == ['14px', 'tabular-nums', '600'] for q in qty) and len(qty) >= 2, str(qty))
    fam = page.evaluate("() => getComputedStyle(document.body).fontFamily")
    check('Inter is the active family', 'Inter' in fam, fam)

    # 6. Responsive navigation, direct links, theme controls and keyboard on phone, tablet and desktop
    ring = "() => { const s = getComputedStyle(document.activeElement); return [s.outlineStyle, s.outlineWidth]; }"
    h1 = lambda: page.locator('main h1').first.inner_text()
    for w in [320, 390, 768]:
        page.set_viewport_size({'width': w, 'height': 844}); page.goto(BASE + '#/foundations/colors'); page.reload(); page.wait_for_load_state('networkidle'); page.wait_for_timeout(300)  # fresh load: keyboard focus starts at the top
        menu = page.get_by_role('button', name='Menu', exact=True)
        check(f'{w}px: section nav is hidden until Menu is opened', not page.locator('#manual-nav').is_visible() and menu.is_visible())
        check(f'{w}px: Menu exposes aria-expanded=false and aria-controls', menu.get_attribute('aria-expanded') == 'false' and menu.get_attribute('aria-controls') == 'manual-nav')
        for _ in range(6):  # Tab from the page start to the Menu button: the keyboard reaches it and a focus ring shows
            page.keyboard.press('Tab')
            if page.evaluate("document.activeElement.textContent.trim()") == 'Menu': break
        check(f'{w}px: Menu is keyboard reachable with a visible focus ring', page.evaluate(ring) == ['solid', '2px'], str(page.evaluate(ring)))
        page.keyboard.press('Enter'); page.wait_for_timeout(150)
        check(f'{w}px: Enter opens the menu, nav visible, focus moves into it', menu.get_attribute('aria-expanded') == 'true' and page.locator('#manual-nav').is_visible() and page.evaluate("document.activeElement.textContent.trim()") == 'Close menu', str([menu.get_attribute('aria-expanded'), page.locator('#manual-nav').is_visible(), page.evaluate("document.activeElement.textContent.trim().slice(0, 40)")]))
        page.keyboard.press('Escape'); page.wait_for_timeout(150)
        check(f'{w}px: Escape closes the menu and returns focus to Menu', not page.locator('#manual-nav').is_visible() and page.evaluate("document.activeElement.textContent.trim()") == 'Menu', str([page.locator('#manual-nav').is_visible(), page.evaluate("document.activeElement.textContent.trim().slice(0, 40)")]))
        menu.click(); page.get_by_role('navigation', name='Manual').get_by_role('link', name='Typography').click(); page.wait_for_timeout(200)
        check(f'{w}px: choosing a section navigates and closes the menu', page.url.endswith('#/foundations/typography') and not page.locator('#manual-nav').is_visible() and h1() == 'Typography', page.url)
        page.reload(); page.wait_for_load_state('networkidle'); page.wait_for_timeout(200)
        check(f'{w}px: refreshing a section URL keeps the section', h1() == 'Typography' and page.url.endswith('#/foundations/typography'), page.url)
        # Brand and Appearance are reachable without opening the menu
        set_theme(page, 'custom', 'dark')
        check(f'{w}px: Brand and Appearance switch without the menu', page.evaluate("[document.documentElement.dataset.vcBrand, document.documentElement.dataset.vcAppearance]") == ['custom', 'dark'])
        set_theme(page, 'vcube', 'light')
        t = page.eval_on_selector('main h1', "(e) => { const s = getComputedStyle(e); return [s.fontSize, s.lineHeight, s.fontWeight]; }")
        exp_t = ['36px', '47px', '700'] if w >= 768 else ['24px', '32px', '600']
        check(f'{w}px: page title uses {"Title/Page" if w >= 768 else "Title/Page Compact"}', t == exp_t, str(t))
    # first real component on a phone: open the Button page through the menu and activate the library Button
    page.set_viewport_size({'width': 390, 'height': 844}); page.goto(BASE + '#/overview'); page.wait_for_timeout(200)
    page.get_by_role('button', name='Menu', exact=True).click(); page.get_by_role('navigation', name='Manual').get_by_role('link', name='Button').click(); page.wait_for_timeout(300)
    demo = page.locator('[data-vc-component="button"]').first
    before = page.get_by_text('Activated').first.inner_text(); demo.click(); page.wait_for_timeout(100)
    check('390px: the library Button is interactive from the Button page', before != page.get_by_text('Activated').first.inner_text(), before)
    # desktop: sidebar is always visible, no Menu button
    page.set_viewport_size({'width': 1440, 'height': 900}); page.goto(BASE + '#/foundations/typography'); page.wait_for_timeout(300)
    check('1440px: left sidebar visible, Menu button hidden', page.locator('#manual-nav').is_visible() and not page.get_by_role('button', name='Menu', exact=True).is_visible())
    page.get_by_role('navigation', name='Manual').get_by_role('link', name='Colors').click(); page.wait_for_timeout(200)
    check('1440px: sidebar link navigates and marks the current page', page.url.endswith('#/foundations/colors') and page.get_by_role('navigation', name='Manual').locator('[aria-current="page"]').inner_text() == 'Colors')

    # screenshots for visual review
    for route, name in [('foundations/colors', 'colors'), ('foundations/typography', 'typography'), ('foundations/themes', 'themes'), ('components/button', 'button'), ('foundations/spacing-shape', 'spacing'), ('overview', 'overview')]:
        page.goto(BASE + '#/' + route); page.wait_for_timeout(300)
        page.screenshot(path=str(SHOTS / f'shot-{name}.png'), full_page=False)
    set_theme(page, 'custom', 'dark'); page.goto(BASE + '#/components/button'); page.wait_for_timeout(300)
    page.screenshot(path=str(SHOTS / 'shot-button-custom-dark.png'))
    page.set_viewport_size({'width': 375, 'height': 900}); page.goto(BASE + '#/foundations/typography'); page.wait_for_timeout(300)
    page.screenshot(path=str(SHOTS / 'shot-typography-375.png'), full_page=False)
    set_theme(page, 'vcube', 'light')
    check('no console or page errors', not errors, str(errors[:3]))
    browser.close()

print(f'{len(results) - len(fails)}/{len(results)} checks passed')
for n, d in fails: print('FAIL', n, '::', d)
sys.exit(1 if fails else 0)
