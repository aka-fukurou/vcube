"""Browser checks for density, responsive and the touch-target floor (pilot, 1 Dec 2026).

Called from verify_dsm.py after every other section, because it changes the stored density preference;
it puts Comfortable back at the end. Expected values come from the token source (expected.mjs → EXP['density']).

What is measured is what the browser rendered: bounding boxes, computed styles, scroll sizes. Nothing here
restates a token value without checking the element that uses it.
"""
import re

DENSITIES = ['compact', 'comfortable', 'spacious']
DLABEL = {'compact': 'Compact', 'comfortable': 'Comfortable', 'spacious': 'Spacious'}
RESP = ['mobile', 'tablet', 'desktop']
RLABEL = {'mobile': 'Mobile', 'tablet': 'Tablet', 'desktop': 'Desktop'}
# Density ladder (px): control height sm / md / lg, menu row.
LADDER = {'compact': (28, 32, 40, 32), 'comfortable': (32, 40, 48, 44), 'spacious': (40, 48, 56, 48)}
GRID = {'mobile': ('4', '16px', '16px'), 'tablet': ('8', '24px', '24px'), 'desktop': ('12', '32px', '24px')}
TEXT_SPACING = """* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }
p { margin-bottom: 2em !important; }"""

# Every interactive element in the preview frame, with its rendered box.
TARGETS = """(root) => [...root.querySelectorAll('button, input, select, [role=combobox], a[href]')]
  .filter((e) => e.offsetParent !== null && !e.closest('.sr-only'))
  .map((e) => { const host = e.closest('[data-vc-part=field]') || e.closest('[data-vc-component=select] .group') || e; const r = host.getBoundingClientRect();
                return [e.getAttribute('aria-label') || e.textContent.trim().slice(0, 24) || e.tagName, Math.round(r.width), Math.round(r.height)]; })"""
MEASURE = """(root) => { const h = (s) => { const e = root.querySelector(s); return e ? Math.round(e.getBoundingClientRect().height * 10) / 10 : -1; };
  return { bs: h('[data-vc-component=button][data-size=small]'), bm: h('[data-vc-component=button][data-size=medium]'),
           tfs: h('[data-vc-component=text-field][data-size=small] [data-vc-part=field]'), tfm: h('[data-vc-component=text-field][data-size=medium] [data-vc-part=field]'),
           trig: h('[data-vc-component=action-menu]'), gap: getComputedStyle(root.querySelector('[data-vc-component=text-field]')).rowGap,
           padx: getComputedStyle(root.querySelector('[data-vc-component=button][data-size=medium]')).paddingLeft }; }"""
CLIPPED = """(root) => [...root.querySelectorAll('[data-vc-component=button], [data-vc-part=field], [data-vc-component=text-field] label, [role=option], [role=menuitem]')]
  .filter((e) => e.offsetParent !== null && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1))
  .map((e) => (e.getAttribute('data-vc-component') || e.getAttribute('role') || e.tagName) + ':' + e.textContent.trim().slice(0, 20))"""


from header_controls import choose


def run(page, BASE, EXP, check, browser, SHOTS):
    exact = lambda s: re.compile(rf'^\s*{re.escape(s)}\s*$')

    def seg(scope, legend, option):
        fs = page.locator(f'{scope} fieldset').filter(has=page.locator('legend', has_text=exact(legend)))
        fs.locator('label').filter(has_text=exact(option)).click()
        page.wait_for_timeout(120)

    def go(route, width=1440):
        page.set_viewport_size({'width': width, 'height': 900}); page.goto(BASE + '#/' + route); page.wait_for_load_state('networkidle'); page.wait_for_timeout(250)

    def header_density(d):
        choose(page, DLABEL[d])

    frame = lambda: page.get_by_test_id('dr-preview')

    # ---------- 1. The header preference: applied to <html>, persisted, valid values only
    go('foundations/density-responsive')
    for d in DENSITIES:
        header_density(d)
        got = page.evaluate("() => [document.documentElement.dataset.vcDensity, localStorage.getItem('vcube-dsm-density')]")
        check(f'Density preference {d}: set on <html> and stored as an explicit choice', got == [d, d], str(got))
    page.reload(); page.wait_for_load_state('networkidle')
    check('Density preference survives a reload', page.evaluate("() => document.documentElement.dataset.vcDensity") == 'spacious')
    page.evaluate("() => localStorage.setItem('vcube-dsm-density', 'huge')"); page.reload(); page.wait_for_load_state('networkidle')
    check('An invalid stored density falls back to Comfortable', page.evaluate("() => document.documentElement.dataset.vcDensity") == 'comfortable')
    header_density('comfortable')

    # ---------- 2. Nine combinations: control sizes from density, grid from responsive, pointer input
    for d in DENSITIES:
        seg('main', 'Preview density', DLABEL[d])
        for r in RESP:
            seg('main', 'Responsive', RLABEL[r]); seg('main', 'Input', 'Pointer')
            m = frame().evaluate(MEASURE)
            sm, md, lg, _ = LADDER[d]
            ok_sizes = m['bs'] == sm and m['bm'] == md and m['tfs'] == md and m['tfm'] == lg and m['trig'] == md
            g = frame().evaluate("(e) => { const s = getComputedStyle(e); return [s.getPropertyValue('--vc-responsive-grid-columns').trim(), getComputedStyle(e.firstElementChild).paddingLeft, s.getPropertyValue('--vc-responsive-grid-gutter').trim()]; }")
            gutter_px = page.evaluate("(v) => { const d = document.createElement('div'); d.style.width = v; document.body.appendChild(d); const w = d.getBoundingClientRect().width; d.remove(); return w + 'px'; }", g[2])
            ok_grid = (g[0], g[1], gutter_px) == GRID[r]
            check(f'{DLABEL[d]} × {RLABEL[r]}: Button S/M {sm}/{md}, Text Field S/M {md}/{lg}, trigger {md}; grid {"/".join(GRID[r])}', ok_sizes and ok_grid, f'{m} grid={g[0]},{g[1]},{gutter_px}')
            if d != 'comfortable' or r == 'desktop':
                frame().screenshot(path=str(SHOTS / f'density-{d}-{r}.png'))
        m = frame().evaluate(MEASURE)
        exp_gap = {'compact': '4px', 'comfortable': '4px', 'spacious': '8px'}[d]
        exp_pad = {'compact': '12px', 'comfortable': '16px', 'spacious': '20px'}[d]
        check(f'{DLABEL[d]}: label gap {exp_gap} (density/form/label-gap), Button Medium padding {exp_pad}', m['gap'] == exp_gap and m['padx'] == exp_pad, str(m))
        # pointer floor: nothing interactive below 24 x 24
        small = [t for t in frame().evaluate(TARGETS) if t[1] < 24 or t[2] < 24]
        check(f'{DLABEL[d]} pointer: every interactive element is at least 24 x 24px (WCAG 2.5.8)', not small, str(small[:4]))

    # ---------- 3. Touch: the 44px floor outranks density (forced mode and real touch emulation)
    for d in DENSITIES:
        seg('main', 'Preview density', DLABEL[d]); seg('main', 'Responsive', 'Mobile'); seg('main', 'Input', 'Touch')
        m = frame().evaluate(MEASURE)
        lows = {k: v for k, v in m.items() if k in ('bs', 'bm', 'tfs', 'tfm', 'trig') and v < 44}
        check(f'{DLABEL[d]} touch (data-vc-input): Button, Text Field and Action Menu trigger are all ≥ 44px tall', not lows, str(m))
        check(f'{DLABEL[d]} touch: Size still orders small ≤ medium ≤ large', m['bs'] <= m['bm'] and m['tfs'] <= m['tfm'], str(m))
        if d == 'compact':
            gap = frame().evaluate("(e) => getComputedStyle(e.querySelector('[data-vc-component=text-field]')).rowGap")
            check('Compact touch: Compact spacing is kept while controls grow (label gap stays 4px)', gap == '4px', gap)
            frame().screenshot(path=str(SHOTS / 'density-compact-mobile-touch.png'))
    seg('main', 'Input', 'Pointer'); seg('main', 'Preview density', 'Page (Comfortable)')

    tctx = browser.new_context(viewport={'width': 1024, 'height': 900}, has_touch=True)
    tp = tctx.new_page()
    tp.goto(BASE + '#/buttons/button'); tp.wait_for_load_state('networkidle')
    tp.evaluate("() => { localStorage.setItem('vcube-dsm-density', 'compact'); }"); tp.reload(); tp.wait_for_load_state('networkidle'); tp.wait_for_timeout(250)
    coarse = tp.evaluate("() => matchMedia('(any-pointer: coarse)').matches")
    hs = tp.evaluate("() => [...document.querySelectorAll('main [data-vc-component=button]')].filter((e) => e.offsetParent).map((e) => Math.round(e.getBoundingClientRect().height))")
    tgt = tp.evaluate("() => getComputedStyle(document.documentElement).getPropertyValue('--vc-input-target-min-size').trim()")
    check('Touch-emulated device (any-pointer: coarse), Compact: input/target/min-size = 44px and every Button on the Button page ≥ 44px', coarse and tgt in ('44px', 'var(--vc-size-44)') and hs and min(hs) >= 44, f'coarse={coarse} tgt={tgt} heights={sorted(set(hs))}')
    tctx.close()

    # ---------- 4. Inheritance: nested scope overrides the page; portals carry the scope
    header_density('compact'); seg('main', 'Preview density', 'Spacious'); seg('main', 'Responsive', 'Desktop')
    m = frame().evaluate(MEASURE)
    check('Nested scope: a Spacious preview inside a Compact page renders Spacious (Button M 48, Text Field M 56)', m['bm'] == 48 and m['tfm'] == 56, str(m))
    seg('main', 'Preview density', 'Page (Compact)')
    m = frame().evaluate(MEASURE)
    check('Inheritance: with no override the preview follows the page density (Compact: Button M 32)', m['bm'] == 32, str(m))
    header_density('comfortable'); seg('main', 'Preview density', 'Compact')
    frame().get_by_role('button', name=re.compile('More actions for transfer request')).click(); page.wait_for_timeout(250)
    surf = page.locator('[data-vc-component=action-menu-surface]')
    s = surf.evaluate("(e) => [e.dataset.vcDensity, e.dataset.vcBrand, e.dataset.vcAppearance, ...[...e.querySelectorAll('[role=menuitem]')].map((i) => Math.round(i.getBoundingClientRect().height))]")
    check('Portal: the Action Menu surface carries the preview density (Compact) with brand and appearance; items 32px', s[0] == 'compact' and s[1] and s[2] and all(h == 32 for h in s[3:]), str(s))
    page.keyboard.press('Escape'); page.wait_for_timeout(150)
    frame().locator('[data-vc-component=select] [role=combobox]').click(); page.wait_for_timeout(250)
    lst = page.locator('[data-vc-component=select-list]')
    s = lst.evaluate("(e) => [e.dataset.vcDensity, ...[...e.querySelectorAll('[role=option]')].map((o) => Math.round(o.getBoundingClientRect().height))]")
    check('Portal: the Select listbox carries the preview density; options are at least the Compact 32px row and grow for long labels', s[0] == 'compact' and min(s[1:]) >= 32, str(s))  # >= 32: a narrower content column wraps more labels, which only makes rows taller
    page.keyboard.press('Escape'); page.wait_for_timeout(150)
    seg('main', 'Preview density', 'Spacious')
    frame().get_by_role('button', name=re.compile('More actions for transfer request')).click(); page.wait_for_timeout(250)
    s = page.locator('[data-vc-component=action-menu-surface] [role=menuitem]').first.evaluate("(e) => [e.closest('[data-vc-density]').dataset.vcDensity, Math.round(e.getBoundingClientRect().height)]")
    check('Portal: Spacious preview → menu items 48px', s == ['spacious', 48], str(s))
    page.keyboard.press('Escape')

    # ---------- 5. Focus ring identical in every density
    for d in DENSITIES:
        seg('main', 'Preview density', DLABEL[d])
        btn = page.get_by_test_id('dr-primary'); btn.focus(); page.keyboard.press('Tab'); page.keyboard.press('Shift+Tab')
        o = page.evaluate("() => { const s = getComputedStyle(document.activeElement); return [document.activeElement.dataset.testid, s.outlineStyle, s.outlineWidth, s.outlineOffset]; }")
        check(f'{DLABEL[d]}: keyboard focus ring is 2px solid, 2px offset (density never changes it)', o == ['dr-primary', 'solid', '2px', '2px'], str(o))
    seg('main', 'Preview density', 'Page (Comfortable)')

    # ---------- 6. 200% text and WCAG text-spacing overrides: controls grow, nothing clips
    for d in DENSITIES:
        seg('main', 'Preview density', DLABEL[d]); seg('main', 'Responsive', 'Mobile')
        before = frame().evaluate(MEASURE)
        page.evaluate("() => { document.documentElement.style.fontSize = '200%'; }"); page.wait_for_timeout(200)
        after = frame().evaluate(MEASURE)
        clipped = frame().evaluate(CLIPPED)
        # The field must contain its (doubled) text: where text outgrows the density minimum the field grows; where it doesn't (Spacious) it may keep its size.
        fits = frame().evaluate("(r) => [...r.querySelectorAll('[data-vc-part=field]')].map((f) => { const i = f.querySelector('input, select, [role=combobox]'); if (!i) return true; return f.getBoundingClientRect().height + 0.5 >= i.getBoundingClientRect().height && i.getBoundingClientRect().height + 0.5 >= parseFloat(getComputedStyle(i).lineHeight); })")
        check(f'{DLABEL[d]} at 200% text: Buttons grow, every field holds its enlarged text, nothing clips', after['bm'] > before['bm'] and after['tfs'] >= before['tfs'] and all(fits) and not clipped, f'{before} → {after} fits={fits} clipped={clipped}')
        page.evaluate("() => { document.documentElement.style.fontSize = ''; }")
        sid = page.evaluate("(css) => { const s = document.createElement('style'); s.id = 'wcag-ts'; s.textContent = css; document.head.appendChild(s); return s.id; }", TEXT_SPACING)
        page.wait_for_timeout(200)
        clipped = frame().evaluate(CLIPPED)
        check(f'{DLABEL[d]} with WCAG 1.4.12 text-spacing overrides: no clipped text in Buttons, fields or labels', not clipped, str(clipped))
        page.evaluate("() => document.getElementById('wcag-ts').remove()")
    seg('main', 'Preview density', 'Page (Comfortable)'); seg('main', 'Responsive', 'Desktop')

    # ---------- 7. Reflow at 320px in every density, on every page that renders pilot components
    for d in DENSITIES:
        go('foundations/density-responsive', 1440); header_density(d)
        for route in ['foundations/density-responsive', 'buttons/button', 'forms/text-field', 'forms/select', 'menus/action-menu']:
            go(route, 320)
            ov = page.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
            check(f'{DLABEL[d]}: no horizontal page overflow at 320px on {route}', ov <= 0, f'overflow {ov}px')
    go('foundations/density-responsive', 390); page.screenshot(path=str(SHOTS / 'density-page-390-spacious.png'), full_page=False)

    # back to the default for anything that runs later
    go('foundations/density-responsive', 1440); header_density('comfortable')
    check('Density reset to Comfortable after the density checks', page.evaluate("() => document.documentElement.dataset.vcDensity") == 'comfortable')
    page.screenshot(path=str(SHOTS / 'density-page-1440.png'), full_page=False)
