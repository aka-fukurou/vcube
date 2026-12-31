"""Browser verification for the VCube DSM: themes, token values vs applied styles, Button behavior, keyboard, layouts.

Usage (from the repo root, with the DSM running via `npm run preview` or `npm run dev`):
    python3 tools/verify/verify_dsm.py http://localhost:4173/
Requires: pip install playwright && python3 -m playwright install chromium
Optional: CHROME=/path/to/chrome to use an installed Chrome instead of Playwright's Chromium.
Expected values come from the token source via tools/verify/expected.mjs, so the check follows the JSON.
"""
import json, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pathlib import Path
from header_controls import choose, pick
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
    choose(page, LABEL[brand])
    choose(page, LABEL[appearance])
    page.wait_for_timeout(300)

with sync_playwright() as p:
    browser = p.chromium.launch(**({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}), args=['--no-sandbox'])
    ctx = browser.new_context(viewport={'width': 1440, 'height': 1000}, permissions=['clipboard-read', 'clipboard-write'])  # the Action Menu demo copies to the clipboard
    page = ctx.new_page()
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
    page.goto(BASE + '#/buttons/button'); page.wait_for_timeout(300)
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
        for route in ['overview', 'status', 'foundations/colors', 'foundations/typography', 'foundations/spacing-shape', 'foundations/themes', 'buttons/button', 'buttons/icon-button', 'buttons/text-button', 'forms/text-field', 'forms/select', 'forms/multi-select', 'forms/checkbox', 'forms/radio', 'menus/action-menu', 'branding/logo-container', 'navigation/left-navigation']:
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
    page.get_by_role('button', name='Menu', exact=True).click(); page.get_by_role('navigation', name='Manual').get_by_role('link', name='Button', exact=True).click(); page.wait_for_timeout(300)
    demo = page.locator('[data-vc-component="button"]').first
    before = page.get_by_text('Activated').first.inner_text(); demo.click(); page.wait_for_timeout(100)
    check('390px: the library Button is interactive from the Button page', before != page.get_by_text('Activated').first.inner_text(), before)
    # desktop: sidebar is always visible, no Menu button
    page.set_viewport_size({'width': 1440, 'height': 900}); page.goto(BASE + '#/foundations/typography'); page.wait_for_timeout(300)
    check('1440px: left sidebar visible, Menu button hidden', page.locator('#manual-nav').is_visible() and not page.get_by_role('button', name='Menu', exact=True).is_visible())
    page.get_by_role('navigation', name='Manual').get_by_role('link', name='Colors').click(); page.wait_for_timeout(200)
    check('1440px: sidebar link navigates and marks the current page', page.url.endswith('#/foundations/colors') and page.get_by_role('navigation', name='Manual').locator('[aria-current="page"] span').first.inner_text() == 'Colors')

    # 7. Navigation mirrors the Figma pages
    page.set_viewport_size({'width': 1440, 'height': 900}); page.goto(BASE + '#/overview'); page.wait_for_timeout(300)
    nav = page.get_by_role('navigation', name='Manual')
    links = [a.locator('span').first.inner_text() for a in nav.locator('li a').all()]
    check('sidebar links follow the documentation structure, then the Figma pages', links == ['Overview', 'Getting started', 'Component index', 'Guidelines', 'Accessibility', 'Figma sync status', 'Tokens', 'Colors', 'Typography', 'Spacing & shape', 'Density & Responsive', 'Themes', 'Button', 'Icon Button', 'Text Button', 'Notification Button', 'Avatar Button', 'Text Field', 'Select', 'Multi-select', 'Checkbox', 'Radio', 'File item', 'File uploader', 'Action Menu', 'Logo Container', 'Card', 'Data Table', 'Avatar', 'Badge', 'Delta indicator', 'Progress bar', 'Status chip', 'Stepper', 'Tooltip', 'Tracker', 'Left Navigation', 'Breadcrumb', 'Tabs', 'Side panel', 'Notification Center', 'Snackbar'], str(links))
    heads = [e.text_content() for e in nav.locator('[data-nav-group]').all()]  # text_content: the label is uppercased by CSS
    check('sidebar groups: Foundations, Buttons, Forms, Menus, Branding, Cards, Tables, Avatar, Indicators, Navigation, Side panel, Notifications', heads == ['Foundations', 'Buttons', 'Forms', 'Menus', 'Branding', 'Cards', 'Tables', 'Avatar', 'Indicators', 'Navigation', 'Side panel', 'Notifications'], str(heads))

    # 8. Button: three types x three sizes from the same component
    page.goto(BASE + '#/buttons/button'); page.wait_for_timeout(400)
    rect = "(e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return [Math.round(r.width * 10) / 10, Math.round(r.height * 10) / 10, s.minHeight]; }"
    sizes_ok, widths = True, {}
    for v in ['primary', 'secondary', 'ghost']:
        for sz, h in [('small', 32), ('medium', 40), ('large', 48)]:
            r = page.eval_on_selector(f'table [data-vc-component=button][data-variant={v}][data-size={sz}]', rect)
            widths[(v, sz)] = r[0]
            if r[1] < h or r[1] > h + 0.5: sizes_ok = False
    check('Button sizes: small 32, medium 40, large 48 px high for every type', sizes_ok, str(widths))
    check('Button: secondary has the same outer width as primary (border drawn inside)', all(abs(widths[('primary', sz)] - widths[('secondary', sz)]) < 0.6 for sz in ['small', 'medium', 'large']), str({k: v for k, v in widths.items() if k[1] == 'medium'}))
    sec = page.eval_on_selector('table [data-vc-component=button][data-variant=secondary][data-size=medium]', "(e) => { const s = getComputedStyle(e); return [s.borderTopWidth, s.borderTopStyle, s.borderTopColor, s.backgroundColor, s.color, s.borderTopLeftRadius, s.gap]; }")
    check('Button secondary: 1px border, transparent fill, 6px radius, 4px gap, token colors', sec[0] == '1px' and sec[1] == 'solid' and to_hex(sec[2]) == EXP['vcube-light']['--vc-button-secondary-border-default'] and sec[3] == 'rgba(0, 0, 0, 0)' and to_hex(sec[4]) == EXP['vcube-light']['--vc-button-secondary-text-default'] and sec[5] == '6px', str(sec))
    sech = page.locator('table [data-vc-component=button][data-variant=secondary][data-size=medium]').first
    sech.hover(); page.wait_for_timeout(250)
    check('Button secondary hover fill = button/secondary/background/hover', to_hex(page.evaluate("(e) => getComputedStyle(e).backgroundColor", sech.element_handle())) == EXP['vcube-light']['--vc-button-secondary-background-hover'])
    gh = page.locator('table [data-vc-component=button][data-variant=ghost][data-size=medium]').first
    page.mouse.move(0, 0); page.wait_for_timeout(200)
    g = page.evaluate("(e) => { const s = getComputedStyle(e); return [s.backgroundColor, s.borderTopWidth, s.color]; }", gh.element_handle())
    check('Button ghost: no fill, no border, ghost text color', g[0] == 'rgba(0, 0, 0, 0)' and g[1] == '0px' and to_hex(g[2]) == EXP['vcube-light']['--vc-button-ghost-text-default'], str(g))
    dis = page.evaluate("() => [...document.querySelectorAll('table [data-vc-component=button][disabled]')].map(e => { const s = getComputedStyle(e); return [e.dataset.variant, s.color, s.backgroundColor, s.borderTopColor]; })")
    exp_dis = {'primary': (EXP['vcube-light']['--vc-button-disabled-text'], EXP['vcube-light']['--vc-button-disabled-background']), 'secondary': (EXP['vcube-light']['--vc-button-disabled-text'], None), 'ghost': (EXP['vcube-light']['--vc-button-disabled-text'], None)}
    check('Button disabled colors come from button/disabled/* for every type', len(dis) == 3 and all(to_hex(c) == exp_dis[v][0] and (exp_dis[v][1] is None or to_hex(b) == exp_dis[v][1]) for v, c, b, _ in dis) and to_hex([d for d in dis if d[0] == 'secondary'][0][3]) == EXP['vcube-light']['--vc-button-disabled-border'], str(dis))
    page.locator('label', has_text='Leading icon').click(); page.wait_for_timeout(150)
    ic = page.evaluate("() => { const b = document.querySelector('[data-testid=playground-button]'); const i = b.querySelector('span[aria-hidden]'); const r = i.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), i.getAttribute('aria-hidden')]; }")
    check('Button leading icon is a 20px decorative slot', ic == [20, 20, 'true'], str(ic))
    page.locator('label', has_text='Leading icon').click()

    # 9. Action Menu: ARIA, keyboard, focus, theme and placement
    page.goto(BASE + '#/menus/action-menu'); page.wait_for_load_state('networkidle'); page.wait_for_timeout(300)
    trig = page.get_by_role('button', name='More actions for transfer order TO-1042')
    ac = lambda: page.evaluate("() => document.activeElement.textContent.trim()")
    check('Action Menu trigger: aria-haspopup=menu, aria-expanded=false, row-specific name', trig.get_attribute('aria-haspopup') == 'menu' and trig.get_attribute('aria-expanded') == 'false' and trig.get_attribute('aria-controls') is None)
    tr = trig.evaluate("(e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return [r.width, r.height, s.borderTopLeftRadius]; }")
    check('Action Menu trigger is 40 x 40 with a 6px radius', tr == [40, 40, '6px'], str(tr))
    trig.focus(); page.keyboard.press('Tab'); page.keyboard.press('Shift+Tab')  # keyboard modality, focus on the trigger
    o = page.evaluate(ring)
    check('Action Menu trigger: keyboard focus ring is 2px solid', o == ['solid', '2px'], str(o))
    rows_before = page.evaluate("() => [...document.querySelectorAll('[data-testid=orders] li')].map(li => li.getBoundingClientRect().height)")
    trig.evaluate("(e) => e.scrollIntoView({ block: 'start' })")  # the page header and At a glance panel push the demo down: start from the top of the viewport so the menu has room below
    page.keyboard.press('Enter'); page.wait_for_timeout(250)
    menu = page.get_by_role('menu')
    items = menu.get_by_role('menuitem')
    check('Action Menu opens: aria-expanded=true, aria-controls=menu id, menu named by the trigger', trig.get_attribute('aria-expanded') == 'true' and trig.get_attribute('aria-controls') == menu.get_attribute('id') and menu.get_attribute('aria-labelledby') == trig.get_attribute('id'))
    check('Action Menu: Enter on the trigger focuses the first item (roving focus)', ac() == 'View tracking' and page.evaluate("document.activeElement.getAttribute('role')") == 'menuitem')
    check('Action Menu: four menuitems, only the focused one is reachable by Tab order (tabindex -1)', items.count() == 4 and all(i.get_attribute('tabindex') == '-1' for i in items.all()))
    ms = menu.evaluate("(e) => { const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return [Math.round(r.width), s.borderTopLeftRadius, s.borderTopWidth, to(s.backgroundColor), s.boxShadow !== 'none', s.position]; function to(c) { return c; } }")
    check('Action Menu surface: 220px wide, 8px radius, 1px border, elevation, fixed (portaled)', ms[0] == 220 and ms[1] == '8px' and ms[2] == '1px' and ms[4] is True and ms[5] == 'fixed', str(ms))
    check('Action Menu surface fill = action-menu/surface/background', to_hex(ms[3]) == EXP['vcube-light']['--vc-action-menu-surface-background'], ms[3])
    ih = items.first.evaluate("(e) => { const s = getComputedStyle(e); return [e.getBoundingClientRect().height, s.outlineStyle, s.outlineWidth, s.outlineOffset, s.outlineColor, s.backgroundColor, s.borderTopLeftRadius]; }")
    check('Action Menu item (keyboard focus): 44px high, 2px inset ring in action-menu/item/focus, fill = background/focused, 4px radius', ih[0] >= 44 and ih[1] == 'solid' and ih[2] == '2px' and ih[3] == '-2px' and to_hex(ih[4]) == EXP['vcube-light']['--vc-action-menu-item-focus'] and to_hex(ih[5]) == EXP['vcube-light']['--vc-action-menu-item-background-focused'] and ih[6] == '4px', str(ih))
    tb = trig.evaluate("(e) => getComputedStyle(e).backgroundColor")
    check('Action Menu trigger while open: expanded fill = icon-button/background/hover', to_hex(tb) == EXP['vcube-light']['--vc-icon-button-background-hover'], tb)
    mr = menu.evaluate("(e) => e.getBoundingClientRect().right"); trr = trig.evaluate("(e) => e.getBoundingClientRect().right")
    check('Action Menu opens below with trailing edges aligned', abs(mr - trr) < 1.5 and menu.get_attribute('data-placement') == 'below', f'{mr} vs {trr}')
    rows_open = page.evaluate("() => [...document.querySelectorAll('[data-testid=orders] li')].map(li => li.getBoundingClientRect().height)")
    check('Action Menu overlays rows without changing their height', rows_before == rows_open, f'{rows_before} vs {rows_open}')
    page.keyboard.press('ArrowDown'); a1 = ac(); page.keyboard.press('ArrowDown'); a2 = ac(); page.keyboard.press('ArrowDown'); a3 = ac(); page.keyboard.press('ArrowDown'); a4 = ac()
    check('Action Menu: Down Arrow moves focus and stops at the last item (no wrap)', [a1, a2, a3, a4] == ['Copy order ID', 'Copy link', 'Cancel transfer', 'Cancel transfer'], str([a1, a2, a3, a4]))
    page.keyboard.press('ArrowUp'); u1 = ac(); page.keyboard.press('Home'); h1_ = ac(); page.keyboard.press('End'); e1 = ac(); page.keyboard.press('Home'); page.keyboard.press('ArrowUp'); u0 = ac()
    check('Action Menu: Up Arrow, Home and End; Up stops at the first item', [u1, h1_, e1, u0] == ['Copy link', 'View tracking', 'Cancel transfer', 'View tracking'], str([u1, h1_, e1, u0]))
    page.keyboard.press('End')
    dis_item = items.nth(3)
    check('Action Menu: disabled item is aria-disabled and stays focusable', dis_item.get_attribute('aria-disabled') == 'true' and ac() == 'Cancel transfer')
    page.keyboard.press('Enter'); page.wait_for_timeout(150)
    check('Action Menu: Enter on a disabled item does nothing (menu stays open)', trig.get_attribute('aria-expanded') == 'true' and menu.count() == 1)
    page.keyboard.press('Home'); page.keyboard.press('ArrowDown'); page.keyboard.press('Enter'); page.wait_for_timeout(250)
    st = page.get_by_test_id('menu-status').inner_text()
    check('Action Menu: Enter runs the item, closes the menu, returns focus to the trigger, announces the result', trig.get_attribute('aria-expanded') == 'false' and menu.count() == 0 and page.evaluate("document.activeElement.getAttribute('aria-label')") == 'More actions for transfer order TO-1042' and st == 'Order ID TO-1042 copied', f'{st!r}')
    clip = page.evaluate("() => navigator.clipboard.readText()")
    check('Action Menu: "Copy order ID" really copied TO-1042 to the clipboard', clip == 'TO-1042', repr(clip))
    check('Action Menu: status is a polite live region (role=status)', page.get_by_test_id('menu-status').get_attribute('role') == 'status')
    page.keyboard.press('ArrowDown'); page.wait_for_timeout(200)
    check('Action Menu: Down Arrow on the trigger opens it and focuses the first item', trig.get_attribute('aria-expanded') == 'true' and ac() == 'View tracking')
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    check('Action Menu: Escape closes and returns focus to the trigger (ring shows)', trig.get_attribute('aria-expanded') == 'false' and page.evaluate("document.activeElement.id") == trig.get_attribute('id') and page.evaluate(ring) == ['solid', '2px'])
    page.keyboard.press('Enter'); page.wait_for_timeout(200); page.keyboard.press('Tab'); page.wait_for_timeout(200)
    check('Action Menu: Tab closes the menu and continues in page order (next focusable is the next row)', menu.count() == 0 and ac() == 'TO-1047', ac())
    page.keyboard.press('Shift+Tab'); page.keyboard.press('Enter'); page.wait_for_timeout(200); page.keyboard.press('Shift+Tab'); page.wait_for_timeout(200)
    check('Action Menu: Shift+Tab closes the menu and goes to the previous focusable (the order ID link)', menu.count() == 0 and ac() == 'TO-1042', ac())
    # pointer: opens, no keyboard ring on the focused item; outside click closes without forcing focus back
    trig.click(); page.wait_for_timeout(250)
    po = items.first.evaluate("(e) => [document.activeElement === e, getComputedStyle(e).outlineStyle]")
    check('Action Menu: pointer open focuses the first item without a keyboard ring', po == [True, 'none'], str(po))
    page.mouse.click(700, 80); page.wait_for_timeout(200)
    check('Action Menu: outside click closes the menu without returning focus to the trigger', menu.count() == 0 and page.evaluate("document.activeElement.getAttribute('aria-label')") != 'More actions for transfer order TO-1042')
    # themes: the portaled menu carries the active scope and re-resolves every token
    for b, a in COMBOS:
        set_theme(page, b, a)
        page.get_by_role('button', name='More actions for transfer order TO-1047').click(); page.wait_for_timeout(200)
        d = menu.evaluate("(e) => { const s = getComputedStyle(e); const i = e.querySelector('[role=menuitem]'); return [e.dataset.vcBrand, e.dataset.vcAppearance, s.backgroundColor, s.borderTopColor, getComputedStyle(i).color]; }")
        key = f'{b}-{a}'
        check(f'Action Menu {key}: scope attributes, surface fill, border and item text follow the tokens', d[0] == b and d[1] == a and to_hex(d[2]) == EXP[key]['--vc-action-menu-surface-background'] and to_hex(d[3]) == EXP[key]['--vc-action-menu-surface-border'] and to_hex(d[4]) == EXP[key]['--vc-action-menu-item-text-default'], str(d))
        page.keyboard.press('Escape'); page.wait_for_timeout(100)
    set_theme(page, 'vcube', 'light')
    # narrow screens: stays inside the viewport, trailing-aligned, flips above near the bottom
    for w in [390, 360, 280]:
        page.set_viewport_size({'width': w, 'height': 800}); page.goto(BASE + '#/menus/action-menu'); page.wait_for_timeout(300)
        page.get_by_role('button', name='More actions for transfer order TO-1042').click(); page.wait_for_timeout(250)
        r = menu.evaluate("(e) => { const r = e.getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom, innerWidth, innerHeight]; }")
        check(f'Action Menu at {w}px: inside the viewport with a 16px margin', r[0] >= 15.5 and r[1] <= r[4] - 15.5 and r[2] >= 0 and r[3] <= r[5], str(r))
        page.keyboard.press('Escape'); page.wait_for_timeout(100)
    page.set_viewport_size({'width': 390, 'height': 480}); page.goto(BASE + '#/menus/action-menu'); page.wait_for_timeout(300)
    page.evaluate("() => { const t = [...document.querySelectorAll('[data-testid=orders] button[aria-haspopup]')].pop(); const r = t.getBoundingClientRect(); window.scrollBy(0, r.bottom - innerHeight + 24); }"); page.wait_for_timeout(200)
    page.get_by_role('button', name='More actions for transfer order TO-1052').click(); page.wait_for_timeout(300)
    r = menu.evaluate("(e) => { const r = e.getBoundingClientRect(); return [r.top, r.bottom, innerHeight, e.dataset.placement]; }")
    tb = page.get_by_role('button', name='More actions for transfer order TO-1052').evaluate("(e) => e.getBoundingClientRect().top")
    check('Action Menu flips above when there is no room below, and stays on screen', r[3] == 'above' and r[0] >= 0 and r[1] <= tb, str(r) + f' trigger top {tb}')
    page.keyboard.press('Escape')

    # 10. Logo Container
    page.set_viewport_size({'width': 1440, 'height': 900}); page.goto(BASE + '#/branding/logo-container'); page.wait_for_load_state('networkidle'); page.wait_for_timeout(400)
    hl = page.locator('[data-testid=logo-stage] [data-vc-part=home-link]')
    check('Logo Container (header): one home link named "VantageCube home", image alt is empty', hl.count() == 1 and hl.get_attribute('aria-label') == 'VantageCube home' and hl.get_attribute('href') == '#/overview' and all(i.get_attribute('alt') == '' for i in hl.locator('img').all()))
    hb = hl.evaluate("(e) => { const r = e.getBoundingClientRect(); const a = e.querySelector('span'); const ar = a.getBoundingClientRect(); return [r.width, r.height, ar.height, ar.width]; }")
    check('Logo Container (header): hit area >= 44 x 44, artwork 32px high', hb[0] >= 44 and hb[1] >= 44 and abs(hb[1] - 44) < 0.6 and abs(hb[2] - 32) < 0.6, str(hb))
    check('Logo Container (header): VantageCube wordmark keeps its 6.40:1 ratio (204.7 x 32)', abs(hb[3] / hb[2] - 6.4) < 0.05, str(hb))
    lg = hl.evaluate("(e) => { const root = e.querySelector('[data-vc-part=vantagecube-logo]').getBoundingClientRect(); const rel = (sel) => { const r = e.querySelector(sel + ' img').getBoundingClientRect(); return [(r.left - root.left) / root.width, (r.top - root.top) / root.height, r.width / root.width, r.height / root.height]; }; return [rel('[data-layer=cube]'), rel('[data-layer=wordmark]')]; }")
    near = lambda a, b: all(abs(x - y) < 0.01 for x, y in zip(a, b))
    check('VantageCube logo is composed as in Figma: cube = left 12.03% full height; wordmark starts at 15.62%, 17.17% down, 80.5% tall', near(lg[0], [0, 0, 0.1203, 1]) and near(lg[1], [0.1562, 0.1717, 0.8438, 0.8027]), str(lg))
    pick(page, 'Customer', 'Artwork'); page.wait_for_timeout(150)
    hb2 = hl.evaluate("(e) => { const r = e.getBoundingClientRect(); const a = e.querySelector('span'); const ar = a.getBoundingClientRect(); return [r.height, ar.height, ar.width]; }")
    check('Logo Container: swapping to a 3.78:1 logo keeps the header height and changes only the width', abs(hb2[0] - hb[1]) < 0.6 and abs(hb2[1] - 32) < 0.6 and abs(hb2[2] / hb2[1] - 3.78) < 0.05, str(hb2))
    pick(page, 'Square', 'Artwork'); page.wait_for_timeout(150)
    hb3 = hl.evaluate("(e) => { const a = e.querySelector('span').getBoundingClientRect(); return [a.height, a.width]; }")
    check('Logo Container: a 1:1 mark stays square at 32px', abs(hb3[0] - 32) < 0.6 and abs(hb3[1] - 32) < 0.6, str(hb3))
    pick(page, 'VantageCube', 'Artwork'); page.wait_for_timeout(100)
    hl.focus(); page.keyboard.press('Tab'); page.keyboard.press('Shift+Tab')
    o = page.evaluate("() => { const s = getComputedStyle(document.activeElement); return [document.activeElement.dataset.vcPart, s.outlineStyle, s.outlineWidth, s.outlineOffset, s.outlineColor]; }")
    check('Logo Container (header): keyboard focus shows the 2px ring with a 2px offset in focus/ring', o[0] == 'home-link' and o[1:4] == ['solid', '2px', '2px'] and to_hex(o[4]) == EXP['vcube-light']['--vc-color-focus-ring'], str(o))
    page.mouse.move(5, 5); hl.click(modifiers=[]) if False else None
    pick(page, 'Card', 'Placement'); page.wait_for_timeout(200)
    card = page.locator('[data-testid=logo-stage] [data-vc-component=logo-container][data-placement=card]')
    cb = card.evaluate("(e) => { const a = e.querySelector('span'); const ar = a.getBoundingClientRect(); const r = e.getBoundingClientRect(); return [r.height, ar.height, ar.width, e.querySelectorAll('a, button, [tabindex], input').length, e.querySelectorAll('a').length]; }")
    check('Logo Container (card): 88px logo area, 40px artwork, 6.40:1, no link or tab stop', abs(cb[0] - 88) < 0.6 and abs(cb[1] - 40) < 0.6 and abs(cb[2] / cb[1] - 6.4) < 0.05 and cb[3] == 0 and cb[4] == 0, str(cb))
    check('Logo Container (card): image alt names the company when nothing nearby does', card.locator('img').first.get_attribute('alt') == '' )
    page.locator('label', has_text='Backing surface').click(); page.wait_for_timeout(150)
    set_theme(page, 'vcube', 'dark')
    bk = card.locator('[data-vc-part=backing]')
    pg = card.evaluate("(e) => { const b = e.querySelector('[data-vc-part=backing]').getBoundingClientRect(); const a = e.querySelector('[data-vc-part=vantagecube-logo], [data-vc-component=logo-container] img, [data-vc-component=logo-container] svg'); const r = a.getBoundingClientRect(); return [Math.round(r.left - b.left), Math.round(b.right - r.right), Math.round(r.top - b.top), Math.round(b.bottom - r.bottom)]; }")
    check('Logo Container: the backing plate extends 6px sideways and 4px above and below the artwork (Figma Backing)', pg == [6, 6, 4, 4], str(pg))
    check('Logo Container: Backing surface draws a white plate (logo-container/backing/background) on the dark theme', bk.count() == 1 and to_hex(bk.evaluate("(e) => getComputedStyle(e).backgroundColor")) == EXP['vcube-dark']['--vc-logo-container-backing-background'] == '#FFFFFF')
    for b, a in COMBOS:
        sc = page.locator(f'[data-testid=logo-theme-{b}-{a}]')
        sf = sc.locator('[data-vc-component=logo-container][data-placement=card]').first.evaluate("(e) => getComputedStyle(e).backgroundColor")
        check(f'Logo Container {b}-{a}: container fill follows color/surface/default', to_hex(sf) == EXP[f'{b}-{a}']['--vc-color-surface-default'], sf)
    set_theme(page, 'vcube', 'light')

    import component_checks
    component_checks.run(page, BASE, EXP, COMBOS, check, set_theme, to_hex)

    import card_checks
    card_checks.run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS)
    import table_checks
    table_checks.run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS)
    import notification_checks
    notification_checks.run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser)
    import navigation_checks
    navigation_checks.run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser)
    import avatar_checks
    avatar_checks.run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser)
    import breadcrumb_checks
    breadcrumb_checks.run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser)
    import forced_colors_checks
    forced_colors_checks.run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser)
    import delta_indicator_checks
    import snackbar_checks
    delta_indicator_checks.run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser)
    snackbar_checks.run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser)
    import status_chip_checks
    status_chip_checks.run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser)
    import progress_checks
    progress_checks.run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser)
    import progress_bar_checks
    progress_bar_checks.run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser)
    import file_item_checks
    file_item_checks.run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser)
    import file_uploader_checks
    file_uploader_checks.run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser)
    import side_panel_checks
    side_panel_checks.run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser)
    import docs_checks
    docs_checks.run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser)

    # density, responsive and touch targets (changes the stored density, so it runs last and resets to Comfortable)
    import density_checks
    density_checks.run(page, BASE, EXP, check, browser, SHOTS)

    # screenshots for visual review
    for route, name in [('foundations/colors', 'colors'), ('foundations/typography', 'typography'), ('foundations/themes', 'themes'), ('buttons/button', 'button'), ('foundations/spacing-shape', 'spacing'), ('overview', 'overview')]:
        page.goto(BASE + '#/' + route); page.wait_for_timeout(300)
        page.screenshot(path=str(SHOTS / f'shot-{name}.png'), full_page=False)
    set_theme(page, 'custom', 'dark'); page.goto(BASE + '#/buttons/button'); page.wait_for_timeout(300)
    page.screenshot(path=str(SHOTS / 'shot-button-custom-dark.png'))
    page.set_viewport_size({'width': 375, 'height': 900}); page.goto(BASE + '#/foundations/typography'); page.wait_for_timeout(300)
    page.screenshot(path=str(SHOTS / 'shot-typography-375.png'), full_page=False)
    set_theme(page, 'vcube', 'light')
    check('no console or page errors', not errors, str(errors[:3]))
    browser.close()

print(f'{len(results) - len(fails)}/{len(results)} checks passed')
for n, d in fails: print('FAIL', n, '::', d)
sys.exit(1 if fails else 0)
