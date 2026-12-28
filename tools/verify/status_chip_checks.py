"""Browser checks for the Status chip component and its page: sizes, type and spacing from Figma, one icon per tone,
colors in the four themes, no truncation, static text semantics and density.

Called from verify_dsm.py. Forced colors is checked with Chromium's emulation only. Screen-reader output is NOT covered.
"""
from header_controls import choose

ROUTE = 'indicators/status-chip'
TONES = ['neutral', 'info', 'success', 'warning', 'danger']
WORDS = ['Draft', 'In transit', 'Delivered', 'On hold', 'Rejected']


def run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser=None):
    def go(width=1440, height=900):
        page.set_viewport_size({'width': width, 'height': height})
        page.goto('about:blank'); page.goto(BASE + '#/' + ROUTE); page.wait_for_load_state('networkidle'); page.wait_for_timeout(300)

    SPEC = '[data-testid="status-chip-specimens"] [data-vc-component="status-chip"]'
    demo = page.locator('[data-testid="status-chip-demo"]')
    look = lambda sel: page.evaluate("""(sel) => [...document.querySelectorAll(sel)].map((e) => {
      const s = getComputedStyle(e), i = e.querySelector('span[aria-hidden]'), g = i && getComputedStyle(i), r = e.getBoundingClientRect(), q = i && i.getBoundingClientRect();
      return { a: e.dataset.appearance, t: e.dataset.tone, w: Math.round(r.width * 10) / 10, h: r.height, bg: s.backgroundColor, color: s.color, font: [s.fontSize, s.lineHeight, s.fontWeight].join('/'),
        pad: s.padding, gap: s.columnGap, radius: s.borderTopLeftRadius, text: e.textContent, icon: g && g.backgroundColor, mask: g && g.maskImage, isize: q && [q.width, q.height].join('x'), cy: q && Math.abs((q.top + q.height / 2) - (r.top + r.height / 2)) }; })""", sel)

    go()
    chips = look(SPEC); filled = [c for c in chips if c['a'] == 'filled']; minimal = [c for c in chips if c['a'] == 'minimal']
    check('Status chip: Filled and Minimal each show the five tones with their words', [c['t'] for c in filled] == TONES and [c['t'] for c in minimal] == TONES and [c['text'] for c in filled] == WORDS, str([c['text'] for c in chips]))
    check('Status chip Filled: 24 px high, 4 × 8 padding, 4 px gap, 16 px radius, Label/Status 12/16 (Figma)',
          all(c['h'] == 24 and c['pad'] == '4px 8px' and c['gap'] == '4px' and c['radius'] == '16px' and c['font'] == '12px/16px/500' for c in filled), str(filled[0]))
    check('Status chip Minimal: 20 px high, no container or padding, 4 px gap, Body/Compact 14/20 (Figma)',
          all(c['h'] == 20 and c['pad'] == '0px' and c['bg'] == 'rgba(0, 0, 0, 0)' and c['gap'] == '4px' and c['font'] == '14px/20px/400' for c in minimal), str(minimal[0]))
    check('Status chip: the icon is 16 × 16 and vertically centered', all(c['isize'] == '16x16' and c['cy'] < 0.6 for c in chips), str([(c['isize'], c['cy']) for c in chips]))
    check('Status chip: each tone has its own icon, the same in both appearances', len({c['mask'] for c in filled}) == 5 and [c['mask'] for c in filled] == [c['mask'] for c in minimal])

    # Figma measures: "Critical" is 77 px wide Filled and 67 px Minimal. The headless browser used in CI rounds each
    # letter to whole pixels (Minimal is 65 there, 66.4 in full Chromium), so the total may differ by up to 2 px, but
    # everything around the word (padding, icon, gap) must be exact.
    around = lambda: demo.evaluate("(e) => { const q = document.createRange(); q.selectNodeContents(e.lastChild); return Math.round((e.getBoundingClientRect().width - q.getBoundingClientRect().width) * 10) / 10; }")
    label = page.get_by_label('Label', exact=True)
    label.fill('Critical'); page.wait_for_timeout(100); w1 = demo.bounding_box(); a1 = around()
    page.get_by_label('Appearance', exact=True).last.select_option('minimal'); page.wait_for_timeout(100); w2 = demo.bounding_box(); a2 = around()
    check('Status chip: "Critical" is 77 × 24 Filled and 67 × 20 Minimal, as in Figma', abs(w1['width'] - 77) <= 2 and w1['height'] == 24 and abs(w2['width'] - 67) <= 2 and w2['height'] == 20, f'{w1} {w2}')
    check('Status chip: padding, icon and gap take exactly 36 px Filled and 20 px Minimal', [a1, a2] == [36, 20], str([a1, a2]))
    page.get_by_label('Appearance', exact=True).last.select_option('filled')
    page.get_by_label('Show icon', exact=True).click(); page.wait_for_timeout(100)
    check('Status chip: Show icon off removes the icon and its gap', demo.locator('span').count() == 0 and abs(demo.bounding_box()['width'] - 57) <= 1, str(demo.bounding_box()))
    page.get_by_label('Show icon', exact=True).click()

    # Long labels grow, never wrap or truncate
    label.fill('Partially fulfilled and waiting for quality inspection'); page.set_viewport_size({'width': 375, 'height': 812}); page.wait_for_timeout(200)
    o = demo.evaluate("(e) => [e.getBoundingClientRect().height, e.scrollWidth <= e.clientWidth, getComputedStyle(e).textOverflow, getComputedStyle(e).whiteSpace]")
    check('Status chip: a long label stays on one line and is never cut, even at 375 px', o == [24, True, 'clip', 'nowrap'], str(o))
    page.set_viewport_size({'width': 1440, 'height': 900}); label.fill('Delivered')

    # Static text
    sem = page.evaluate("""(sel) => [...document.querySelectorAll(sel)].map((e) => [e.tagName, e.getAttribute('role'), e.getAttribute('tabindex'), e.querySelector('span').getAttribute('aria-hidden')].join())""", SPEC)
    check('Status chip: plain text with no role or focus, and the icon is hidden from assistive technology', set(sem) == {'SPAN,,,true'}, str(set(sem)))

    # In a table: Minimal matches the cell text
    t = page.evaluate("""() => { const c = document.querySelector('[data-testid="status-chip-table"] [data-vc-component="status-chip"]'); const cell = c.closest('td'), other = cell.previousElementSibling;
      const f = (e) => { const s = getComputedStyle(e); return [s.fontSize, s.lineHeight, s.color].join(); }; return [f(c), f(other), cell.parentElement.getBoundingClientRect().height, c.dataset.appearance]; }""")
    check('Status chip: Minimal in a table cell matches the other cells and keeps the 48 px row', t[0] == t[1] and t[2] in (48, 49) and t[3] == 'minimal', str(t))

    tops = page.evaluate("""() => [...document.querySelectorAll('[data-testid="status-chip-table"] tbody tr')].map((r) => { const top = (c) => { const w = document.createTreeWalker(c, 4); let n, l; while ((n = w.nextNode())) l = n; const q = document.createRange(); q.selectNodeContents(l); return q.getBoundingClientRect().top; }; return Math.abs(top(r.lastElementChild) - top(r.children[1])); })""")
    check('Status chip: the word lines up with the text in the other cells', len(tops) == 3 and max(tops) <= 0.5, str(tops))

    # Density does not change it
    d = page.evaluate("""(sel) => { const r = []; for (const v of ['compact', 'comfortable', 'spacious']) { document.documentElement.setAttribute('data-vc-density', v); r.push([...document.querySelectorAll(sel)].map((e) => e.getBoundingClientRect().height + 'x' + Math.round(e.getBoundingClientRect().width)).join()); }
      document.documentElement.removeAttribute('data-vc-density'); return r; }""", SPEC)
    check('Status chip: the size is the same at the three densities', len(set(d)) == 1, str(d))
    go()

    # Four themes
    seen = {}
    for brand, app in COMBOS:
        choose(page, {'vcube': 'VCube', 'custom': 'Custom'}[brand]); choose(page, {'light': 'Light', 'dark': 'Dark'}[app]); page.wait_for_timeout(150)
        E = EXP[f'{brand}-{app}']; bad = []
        for c in look(SPEC):
            if to_hex(c['icon']) != E[f"--vc-color-status-{c['t']}-icon"] or to_hex(c['color']) != E['--vc-color-text-primary']: bad.append((c['a'], c['t'], c['icon'], c['color']))
            if c['a'] == 'filled' and to_hex(c['bg']) != E[f"--vc-color-status-{c['t']}-background"]: bad.append((c['t'], c['bg']))
        check(f'Status chip {brand}-{app}: fill, icon and label use their tokens', not bad, str(bad))
        check(f'Status chip page {brand}-{app}: every measured contrast pair passes', '✗' not in page.locator('[data-testid="status-chip-contrast"]').inner_text())
        seen[(brand, app)] = [(c['bg'], c['icon']) for c in look(SPEC)]
        page.locator('[data-testid="status-chip-specimens"]').screenshot(path=str(SHOTS / f'shot-status-chip-{brand}-{app}.png'))
    check('Status chip: the tones do not follow the brand', all(seen[('vcube', a)] == seen[('custom', a)] for a in ('light', 'dark')))
    choose(page, 'VCube'); choose(page, 'Light')

    if browser:
        ctx = browser.new_context(viewport={'width': 1200, 'height': 800}, forced_colors='active'); fc = ctx.new_page()
        fc.goto(BASE + '#/' + ROUTE); fc.wait_for_load_state('networkidle'); fc.wait_for_timeout(300)
        f = fc.evaluate("""(sel) => [...document.querySelectorAll(sel)].map((e) => [getComputedStyle(e.querySelector('span'), '::before').borderTopColor, getComputedStyle(e).color, getComputedStyle(document.body).backgroundColor])""", SPEC)
        check('Status chip forced colors (emulated): the icon is drawn in the system text color, not hidden', len(f) == 10 and all(i == c and i != bg for i, c, bg in f), str(f[:1]))
        fc.locator('[data-testid="status-chip-specimens"]').screenshot(path=str(SHOTS / 'shot-status-chip-forced.png')); ctx.close()

    over = []
    for w in (320, 375, 1440):
        go(w, 800)
        if page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") > 1: over.append(w)
        if w == 375: page.locator('[data-testid="status-chip-specimens"]').screenshot(path=str(SHOTS / 'shot-status-chip-375.png'))
    check('Status chip page: no page-level horizontal overflow at 320, 375 and 1440px', not over, str(over))
    go()
