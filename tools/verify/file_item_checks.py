"""Browser checks for the File item component and its page: states, actions and names, sizes from Figma, the automatic
layout switch, long names, focus after Retry, themes, touch targets, forced colors and overflow.

Called from verify_dsm.py. Screen-reader output and real devices are NOT covered.
"""
from header_controls import choose

ROUTE = 'forms/file-item'
SPEC = '[data-testid="file-item-states"] [data-vc-component="file-item"]'
STACK = '[data-testid="file-item-stacked"] [data-vc-component="file-item"]'
DEMO = '[data-testid="file-item-demo"] [data-vc-component="file-item"]'
LOOK = """(sel) => [...document.querySelectorAll(sel)].map((e) => { const s = getComputedStyle(e), q = (x) => e.querySelector(x), r = e.getBoundingClientRect();
  const st = q('[data-vc-part="status"]'), n = q('[data-vc-part="name"]');
  return { state: e.dataset.state, layout: e.dataset.layout, h: Math.round(r.height), w: r.width, pad: [s.paddingTop, s.paddingLeft].join(), gap: s.columnGap, bg: s.backgroundColor,
    name: getComputedStyle(n).color, font: getComputedStyle(n).fontSize + '/' + getComputedStyle(n).lineHeight, msg: getComputedStyle(st.lastElementChild).color, icon: getComputedStyle(st.firstElementChild).color,
    text: st.textContent, bar: !!q('[role="progressbar"]'), now: q('[role="progressbar"]')?.getAttribute('aria-valuenow'),
    buttons: [...e.querySelectorAll('button')].map((b) => b.getAttribute('aria-label')),
    sizes: [...e.querySelectorAll('button')].map((b) => Math.round(b.getBoundingClientRect().width) + 'x' + Math.round(b.getBoundingClientRect().height)),
    over: e.scrollWidth - e.clientWidth }; })"""


def run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser=None):
    def go(width=1440, height=900, target=None):
        p = target or page
        p.set_viewport_size({'width': width, 'height': height})
        p.goto('about:blank'); p.goto(BASE + '#/' + ROUTE); p.wait_for_load_state('networkidle'); p.wait_for_timeout(500)

    go()
    rows = page.evaluate(LOOK, SPEC)
    check('File item: five states in Row layout', [(x['state'], x['layout']) for x in rows] == [(s, 'row') for s in ('waiting', 'uploading', 'processing', 'uploaded', 'failed')], str([(x['state'], x['layout']) for x in rows]))
    check('File item: 56 px rows, 64 with a progress bar, 8 by 12 padding, 12 gap (Figma)', [x['h'] for x in rows] == [56, 64, 64, 56, 56] and all(x['pad'] == '8px,12px' and x['gap'] == '12px' and x['font'] == '14px/20px' for x in rows), str([(x['h'], x['pad']) for x in rows]))
    check('File item: a bar only while uploading (with a value) or processing (without)', [(x['bar'], x['now']) for x in rows] == [(False, None), (True, '64'), (True, None), (False, None), (False, None)], str([(x['bar'], x['now']) for x in rows]))
    verbs = [[b.split(' ')[0] for b in x['buttons']] for x in rows]
    check('File item: each state shows only its own actions', verbs == [['Remove'], ['Cancel'], ['Remove'], ['Remove'], ['Retry', 'Remove']], str(verbs))
    check('File item: every action name includes the file name', all(b.endswith(('.pdf', '.csv', '.jpg')) for x in rows for b in x['buttons']), str([x['buttons'] for x in rows]))
    check('File item: only the failed message starts with "Failed:"', [x['text'].startswith('Failed: ') for x in rows] == [False] * 4 + [True], str([x['text'] for x in rows]))
    check('File item: nothing overflows', all(x['over'] <= 0 for x in rows), str([x['over'] for x in rows]))

    name = page.locator(SPEC).nth(3).locator('[data-vc-part="name"]')
    check('File item: a name that fits has no tab stop', page.locator(SPEC).nth(0).locator('[data-vc-part="name"]').get_attribute('tabindex') is None)
    go(900)
    page.locator(SPEC).nth(3).evaluate("(e) => { e.parentElement.style.width = '520px'; }"); page.wait_for_timeout(200)
    cut = name.evaluate("(e) => ({ cut: e.dataset.cut, tab: e.tabIndex, end: e.lastElementChild.textContent, endShown: e.lastElementChild.getBoundingClientRect().right <= e.parentElement.getBoundingClientRect().right + 0.5, full: e.firstElementChild.textContent })")
    check('File item: a long name is cut in the middle, keeps its extension and can take focus', cut['cut'] == 'true' and cut['tab'] == 0 and cut['end'].endswith('.pdf') and cut['endShown'] and cut['full'].endswith('_Signed.pdf'), str(cut))
    page.locator(SPEC).nth(2).locator('button').focus(); page.keyboard.press('Tab'); page.wait_for_timeout(200)
    tip = page.locator('[data-vc-component="tooltip"]')
    check('File item: keyboard focus on a cut name shows it in full', tip.count() == 1 and tip.inner_text().replace('\n', '') == cut['full'], str(tip.all_inner_texts()))
    page.keyboard.press('Escape')

    go()
    st = page.evaluate(LOOK, STACK)
    check('File item: Stacked wraps the name and fits 320 px', all(x['layout'] == 'stacked' and x['over'] <= 0 and x['w'] <= 320 for x in st) and st[0]['h'] > 100, str([(x['w'], x['h'], x['over']) for x in st]))
    check('File item: warning, replace and download on an uploaded file; read-only has download only', [b.split(' ')[0] for b in st[0]['buttons']] == ['Replace', 'Download', 'Remove'] and [b.split(' ')[0] for b in st[2]['buttons']] == ['Download'] and 'Another file' in page.locator(STACK).first.inner_text(), str([x['buttons'] for x in st]))
    img = page.locator(STACK).nth(2).locator('img[data-vc-part="media"]')
    check('File item: the thumbnail is 40 px and decorative', img.count() == 1 and img.bounding_box()['width'] == 40 and img.get_attribute('alt') == '')

    demo = page.locator(DEMO)
    for w, want in ((520, 'row'), (479, 'stacked'), (480, 'row')):
        demo.evaluate("(e, w) => { e.style.width = w + 'px'; }", w); page.wait_for_timeout(150)
        check(f'File item: at {w} px of its own width it is {want}', demo.get_attribute('data-layout') == want, demo.get_attribute('data-layout'))

    go()
    page.get_by_label('State', exact=True).select_option('failed'); page.wait_for_timeout(200)
    demo.get_by_role('button', name='Retry Delivery_Note_DN-2291.pdf').focus(); page.keyboard.press('Enter'); page.wait_for_timeout(200)
    focused = page.evaluate("document.activeElement.getAttribute('aria-label')")
    check('File item: after Retry, focus stays on the item (on Cancel)', demo.get_attribute('data-state') == 'uploading' and focused == 'Cancel upload of Delivery_Note_DN-2291.pdf', str(focused))
    page.get_by_label('State', exact=True).select_option('processing'); page.wait_for_timeout(200)
    check('File item: processing offers Remove', demo.get_by_role('button', name='Remove Delivery_Note_DN-2291.pdf').count() == 1)

    for brand, app in COMBOS:
        choose(page, {'vcube': 'VCube', 'custom': 'Custom'}[brand]); choose(page, {'light': 'Light', 'dark': 'Dark'}[app]); page.wait_for_timeout(300)
        E = EXP[f'{brand}-{app}']; now = page.evaluate(LOOK, SPEC)
        want = ['--vc-color-text-secondary', '--vc-color-feedback-info-icon', '--vc-color-text-secondary', '--vc-color-feedback-success-icon', '--vc-color-feedback-error-icon']
        check(f'File item {brand}-{app}: surface, name, message and icon colors use their tokens', all(to_hex(x['bg']) == E['--vc-color-surface-default'] and to_hex(x['name']) == E['--vc-color-text-primary'] and to_hex(x['icon']) == E[t] for x, t in zip(now, want)) and to_hex(now[4]['msg']) == E['--vc-color-feedback-error-text'] and to_hex(now[0]['msg']) == E['--vc-color-text-secondary'], str(now[4]))
        page.locator('[data-testid="file-item-states"]').screenshot(path=str(SHOTS / f'shot-file-item-{brand}-{app}.png'))
    choose(page, 'VCube'); choose(page, 'Light')
    page.locator('[data-testid="file-item-stacked"]').screenshot(path=str(SHOTS / 'shot-file-item-stacked.png'))

    over = []
    for w in (320, 375, 1440):
        go(w, 800)
        if page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") > 1: over.append(w)
        if w == 375:
            narrow = page.evaluate(LOOK, SPEC)
            check('File item: on a phone the list stacks and nothing overflows', all(x['layout'] == 'stacked' and x['over'] <= 0 for x in narrow), str([(x['layout'], x['over']) for x in narrow]))
            page.locator('[data-testid="file-item-states"]').screenshot(path=str(SHOTS / 'shot-file-item-375.png'))
    check('File item page: no page-level horizontal overflow at 320, 375 and 1440px', not over, str(over))

    if browser:
        ctx = browser.new_context(has_touch=True, is_mobile=True, viewport={'width': 375, 'height': 800}); tp = ctx.new_page(); go(375, 800, tp)
        sizes = [s for x in tp.evaluate(LOOK, SPEC) for s in x['sizes']]
        check('File item: every action is at least 44 by 44 px on touch', all(min(map(int, s.split('x'))) >= 44 for s in sizes), str(sizes))
        ctx.close()
        ctx = browser.new_context(forced_colors='active'); fc = ctx.new_page(); go(target=fc)
        fc.locator('[data-testid="file-item-states"]').screenshot(path=str(SHOTS / 'shot-file-item-forced.png'))
        ctx.close()
    go()
