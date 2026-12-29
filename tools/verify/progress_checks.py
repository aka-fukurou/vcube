"""Browser checks for Stepper and Tracker: layout choice, semantics, keyboard, expandable rows, derived connectors,
target sizes, density, four themes, overflow and emulated forced colors.

Called from verify_dsm.py. Screen-reader output is NOT covered.
"""
from header_controls import choose


def run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser=None):
    def go(route, width=1440, height=900):
        page.set_viewport_size({'width': width, 'height': height})
        page.goto('about:blank'); page.goto(BASE + '#/indicators/' + route); page.wait_for_load_state('networkidle'); page.wait_for_timeout(300)

    go('stepper')
    demo = page.locator('[data-testid="stepper-demo"]')
    items = demo.locator('li')
    check('Stepper: an ordered list named by its label, four steps', demo.locator('ol[aria-label="Create transfer order"]').count() == 1 and items.count() == 4)
    check('Stepper: Auto is Horizontal in a wide container', demo.get_attribute('data-layout') == 'horizontal', demo.get_attribute('data-layout'))
    current = demo.locator('li[aria-current="step"]')
    check('Stepper: one current step, with hidden state words', current.count() == 1 and 'Current step: Transfer details' in current.inner_text().replace('\n', ' '), current.inner_text())
    check('Stepper: only the completed step is a button', demo.locator('button').count() == 1 and 'Select inventory' in demo.locator('button').inner_text())
    box = demo.locator('button').bounding_box()
    check('Stepper: the clickable step is at least 24 px', box['width'] >= 24 and box['height'] >= 24, str(box))
    conns = demo.locator('[data-vc-part="connector"]:not(.invisible)').evaluate_all('(e) => e.map((x) => x.dataset.filled)')
    check('Stepper: connectors are filled up to the current step only', conns == ['true', 'true', 'false', 'false', 'false', 'false'], str(conns))
    demo.locator('button').focus(); page.keyboard.press('Shift+Tab'); page.keyboard.press('Tab')
    outline = page.evaluate('() => getComputedStyle(document.activeElement).outlineStyle')
    check('Stepper: keyboard focus shows the focus ring', outline == 'solid', outline)
    page.keyboard.press('Enter'); page.wait_for_timeout(100)
    check('Stepper: Enter on a completed step goes back to it', 'Select inventory' in demo.locator('li[aria-current="step"]').inner_text())

    states = page.locator('[data-testid="stepper-states"] [data-vc-component="stepper"]')
    marks = states.nth(0).locator('[data-vc-part="indicator"]').evaluate_all('(e) => e.map((x) => x.dataset.state)')
    text = states.nth(0).inner_text()
    check('Stepper: every state has its own mark, and error and skipped are written', marks == ['completed', 'error', 'skipped', 'current', 'upcoming'] and 'Error: quantity is missing' in text and 'Skipped' in text, str(marks))
    summary = states.nth(1)
    s = summary.inner_text()
    check('Stepper Summary: count, current step, the error from another step, and next', all(x in s for x in ['Step 4 of 5', 'Review', 'Transfer details: Error: quantity is missing', 'Next: Submit']), s)
    segs = summary.locator('[data-vc-part="segment"]').evaluate_all('(e) => e.map((x) => x.dataset.state)')
    check('Stepper Summary: one segment per step', segs == ['filled', 'error', 'filled', 'filled', 'empty'], str(segs))
    toggle = summary.locator('button', has_text='Show all 5 steps')
    check('Stepper Summary: toggle is collapsed and at least 44 px high', toggle.get_attribute('aria-expanded') == 'false' and toggle.bounding_box()['height'] >= 44)
    toggle.click(); page.wait_for_timeout(100)
    check('Stepper Summary: the toggle opens the full list', summary.locator('li').count() == 5 and summary.locator('button[aria-expanded="true"]', has_text='Hide steps').count() == 1)

    go('tracker')
    demo = page.locator('[data-testid="tracker-demo"]')
    check('Tracker: Auto is Horizontal at 1440 px', demo.get_attribute('data-layout') == 'horizontal', demo.get_attribute('data-layout'))
    check('Tracker: read-only, no buttons in Horizontal, and no numbers', demo.locator('button').count() == 0 and demo.locator('[data-vc-part="indicator"]').all_inner_texts() == [''] * 6)
    page.get_by_label('Layout', exact=True).last.select_option('vertical'); page.wait_for_timeout(100)
    row = demo.locator('button[aria-expanded]')
    check('Tracker Vertical: only the stage with details expands, and the delayed one starts open', row.count() == 1 and row.get_attribute('aria-expanded') == 'true' and demo.locator('dl').is_visible())
    row.focus(); page.keyboard.press('Enter'); page.wait_for_timeout(100)
    check('Tracker Vertical: Enter closes the details', row.get_attribute('aria-expanded') == 'false' and not demo.locator('dl').is_visible())
    page.keyboard.press('Space'); page.wait_for_timeout(100)
    check('Tracker Vertical: Space opens them again', row.get_attribute('aria-expanded') == 'true' and demo.locator('dl').is_visible())

    heights = page.evaluate("""() => ['compact', 'comfortable', 'spacious'].map((v) => { document.documentElement.setAttribute('data-vc-density', v);
      return document.querySelector('[data-testid="tracker-demo"]').getBoundingClientRect().height; })""")
    page.evaluate("document.documentElement.removeAttribute('data-vc-density')")
    check('Tracker: density changes the Vertical height', heights[0] < heights[1] < heights[2], str(heights))

    s = page.locator('[data-testid="tracker-summary"]').inner_text()
    check('Tracker Summary: a failed stage is named and written', 'Stage 4 of 4' not in s and 'Failed: purity below specification' in s, s)

    for brand, app in COMBOS:
        set_theme(page, brand, app)
        for route in ('tracker', 'stepper'):
            go(route)
            set_theme(page, brand, app)
            check(f'{route} {brand}-{app}: every measured contrast pair passes', '✗' not in page.locator(f'[data-testid="{route}-contrast"]').inner_text())
            page.locator(f'[data-testid="{route}-states"]').screenshot(path=str(SHOTS / f'shot-{route}-{brand}-{app}.png'))
    choose(page, 'VCube'); choose(page, 'Light')

    for route, narrow in (('stepper', 'summary'), ('tracker', 'vertical')):
        over, layout = [], None
        for w in (320, 375, 768, 1440):
            go(route, w, 800)
            if page.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth') > 1: over.append(w)
            if w == 375: layout = page.locator(f'[data-testid="{route}-demo"]').get_attribute('data-layout')
            if w in (375, 1440): page.screenshot(path=str(SHOTS / f'shot-{route}-page-{w}.png'), full_page=True)
        check(f'{route}: no page-level horizontal overflow at 320, 375, 768 and 1440 px', not over, str(over))
        check(f'{route}: Auto is {narrow} at 375 px', layout == narrow, str(layout))

    if browser:
        ctx = browser.new_context(viewport={'width': 1200, 'height': 900}, forced_colors='active'); fc = ctx.new_page()
        fc.goto(BASE + '#/indicators/stepper'); fc.wait_for_load_state('networkidle'); fc.wait_for_timeout(300)
        widths = fc.locator('[data-testid="stepper-states"] [data-vc-part="indicator"]').evaluate_all('(e) => e.map((x) => parseFloat(getComputedStyle(x).borderTopWidth))')
        check('Stepper forced colors (emulated): every indicator keeps a border', widths and min(widths) >= 1, str(widths))
        fc.locator('[data-testid="stepper-states"]').screenshot(path=str(SHOTS / 'shot-stepper-forced.png')); ctx.close()
    go('stepper')
