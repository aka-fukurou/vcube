"""Browser checks for the File uploader component and its page: choosing files, validation, the list, focus and
announcements, limits, drag states, drop outside, layout, touch, themes, forced colors and overflow.

Files are made in memory; drags are synthetic events. Screen-reader output, real drag and drop and real phones are
NOT covered. Called from verify_dsm.py.
"""
from header_controls import choose

ROUTE = 'forms/file-uploader'
DEMO = '[data-testid="file-uploader-demo"] [data-vc-component="file-uploader"]'
MANY = '[data-testid="file-uploader-many"] [data-vc-component="file-uploader"]'
STATES = '[data-testid="file-uploader-states"] [data-vc-component="file-uploader"]'


def f(name, size=2048, mime='application/pdf'):
    return {'name': name, 'mimeType': mime, 'buffer': b'x' * size}


def drag(page, selector, kind, name='Note.pdf', mime='application/pdf'):
    """Fire a synthetic drag event carrying one file; returns whether the page claimed it (preventDefault)."""
    return page.evaluate("""([sel, kind, name, mime]) => { const d = new DataTransfer(); d.items.add(new File(['x'], name, { type: mime }));
      const e = new DragEvent(kind, { bubbles: true, cancelable: true, dataTransfer: d }); document.querySelector(sel).dispatchEvent(e); return e.defaultPrevented; }""", [selector, kind, name, mime])


def run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser=None):
    def go(width=1440, height=900, target=None):
        p = target or page
        p.set_viewport_size({'width': width, 'height': height})
        p.goto('about:blank'); p.goto(BASE + '#/' + ROUTE); p.wait_for_load_state('networkidle'); p.wait_for_timeout(500)

    go()
    demo = page.locator(DEMO)
    zone = demo.locator('[data-vc-part="drop-zone"]')
    focused = lambda: page.evaluate("document.activeElement.getAttribute('aria-label') || document.activeElement.textContent")
    said = lambda: demo.locator('[role="status"]').inner_text()
    pick = lambda files, button='Browse files': _pick(page, demo, button, files)

    check('File uploader: a named group with one tab stop in the drop zone', demo.get_attribute('role') == 'group' and zone.locator('button, a, input:not([type=file]), [tabindex]').count() == 1, str(zone.locator('button').count()))
    ids = zone.get_by_role('button').get_attribute('aria-describedby')
    check('File uploader: the Browse button is described by the restrictions', bool(ids) and 'MB per file' in page.locator(f'[id="{ids.split()[0]}"]').inner_text(), str(ids))
    b = zone.bounding_box()
    check('File uploader: wide drop zone, 24 px padding, capped at 720 (Figma)', demo.get_attribute('data-layout') == 'wide' and zone.evaluate('(e) => getComputedStyle(e).paddingTop') == '24px' and b['width'] <= 720, str(b))
    with page.expect_file_chooser() as fc:
        zone.click(position={'x': 20, 'y': 20})
    check('File uploader: clicking anywhere in the zone opens the picker', fc.value.is_multiple())

    sel = DEMO + ' [data-vc-part="drop-zone"]'
    drag(page, sel, 'dragover'); page.wait_for_timeout(100)
    check('File uploader: dragging a file over the zone says so', zone.get_attribute('data-state') == 'over' and 'Drop files to add them' in zone.inner_text(), zone.get_attribute('data-state'))
    page.evaluate("(s) => document.querySelector(s).dispatchEvent(new DragEvent('dragleave', { bubbles: true }))", sel); page.wait_for_timeout(100)
    check('File uploader: leaving the zone restores it', zone.get_attribute('data-state') == 'default')
    claimed = drag(page, 'h1', 'drop')
    check('File uploader: a file dropped outside the zone is not opened by the browser', claimed)

    drag(page, sel, 'drop', 'Dropped_Note.pdf'); page.wait_for_timeout(300)
    check('File uploader: a dropped file is added', demo.locator('[data-vc-component="file-item"]').count() == 1 and zone.count() == 0 and demo.locator('[data-vc-part="add-area"]').count() == 1)
    pick([f('Packing_List.pdf'), f('Movie.mov', mime='video/quicktime'), f('Huge_Scan.pdf', 11 * 1048576)], 'Add files')
    page.wait_for_timeout(200)
    states = demo.locator('[data-vc-component="file-item"]').evaluate_all('(es) => es.map((e) => e.dataset.state)')
    check('File uploader: unusable files are flagged as soon as they are chosen', states[2:] == ['failed', 'failed'] and states[1] in ('uploading', 'uploaded'), str(states))
    check('File uploader: no Retry where it cannot work', demo.get_by_role('button', name='Retry').count() == 0)
    page.wait_for_timeout(2600)
    summary = demo.locator('[data-vc-part="summary"]').inner_text()
    check('File uploader: the summary counts uploaded and failed files', summary == '2 of 4 files uploaded. 2 need attention.', summary)
    check('File uploader: the live region repeats the counts, with no percentages', said() == summary and '%' not in said(), said())
    check('File uploader: the list is a list, one item per file', demo.locator('ul > li > [data-vc-component="file-item"]').count() == 4)

    demo.get_by_role('button', name='Remove Packing_List.pdf').focus(); page.keyboard.press('Enter'); page.wait_for_timeout(200)
    check('File uploader: after Remove, focus goes to the next file', focused() == 'Remove Movie.mov', focused())
    check('File uploader: a removal is announced', said().startswith('Packing_List.pdf removed. '), said())
    demo.get_by_role('button', name='Remove Huge_Scan.pdf').focus(); page.keyboard.press('Enter'); page.wait_for_timeout(200)
    check('File uploader: removing the last file in the list moves focus to the previous one', focused() == 'Remove Movie.mov', focused())
    demo.get_by_role('button', name='Remove Movie.mov').focus(); page.keyboard.press('Enter'); page.wait_for_timeout(200)
    demo.get_by_role('button', name='Remove Dropped_Note.pdf').focus(); page.keyboard.press('Enter'); page.wait_for_timeout(200)
    check('File uploader: with no files left, focus goes to the Browse button', focused() == 'Browse files' and zone.count() == 1, focused())

    pick([f(f'File_{i:02}.pdf') for i in range(12)])
    page.wait_for_timeout(300)
    check('File uploader: files over the limit are named in a message, not dropped silently', '2 files weren’t added because the limit is 10.' in demo.inner_text())
    check('File uploader: at the limit the add control gives way to a limit message', demo.get_by_role('button', name='Add files').count() == 0 and '10 of 10 files added' in demo.inner_text())

    page.get_by_label('One file only', exact=True).click(); page.wait_for_timeout(200)
    pick([f('Certificate.pdf')])
    page.wait_for_timeout(2600)
    check('File uploader: one file leaves no add control and offers Replace', demo.locator('button', has_text='Browse files').count() == 0 and demo.get_by_role('button', name='Replace Certificate.pdf').count() == 1)
    with page.expect_file_chooser() as fc:
        demo.get_by_role('button', name='Replace Certificate.pdf').click()
    fc.value.set_files([f('Certificate_v2.pdf')]); page.wait_for_timeout(300)
    names = demo.locator('[data-vc-part="name"]').all_inner_texts()
    check('File uploader: Replace swaps the file', len(names) == 1 and 'v2' in names[0], str(names))
    page.get_by_label('One file only', exact=True).click()

    many = page.locator(MANY)
    rows = many.locator('[data-vc-component="file-item"]')
    more = many.get_by_role('button', name='Show 10 uploaded files')
    check('File uploader: from ten files the uploaded ones collapse and failed ones stay', rows.count() == 2 and more.get_attribute('aria-expanded') == 'false', str(rows.count()))
    more.click(); page.wait_for_timeout(100)
    check('File uploader: Show more opens the whole list', rows.count() == 12 and many.get_by_role('button', name='Hide uploaded files').get_attribute('aria-expanded') == 'true')
    check('File uploader: Retry all is offered for two retryable failures', many.get_by_role('button', name='Retry all').count() == 1)

    err = page.locator(STATES).first
    described = err.get_by_role('button', name='Browse files').get_attribute('aria-describedby').split()
    words = ' '.join(page.locator(f'[id="{i}"]').inner_text() for i in described)
    check('File uploader: an error is shown on the zone and described on the button', err.locator('[data-vc-part="drop-zone"]').get_attribute('data-state') == 'error' and 'Add the certificate' in words and 'Required' in words, words)
    check('File uploader: disabled turns the button off', page.locator(STATES).nth(1).get_by_role('button').is_disabled())

    for w, want in ((1440, 'wide'), (375, 'narrow')):
        go(w, 800)
        check(f'File uploader: at a {w} px viewport it is {want}', page.locator(DEMO).get_attribute('data-layout') == want)

    go()
    for brand, app in COMBOS:
        choose(page, {'vcube': 'VCube', 'custom': 'Custom'}[brand]); choose(page, {'light': 'Light', 'dark': 'Dark'}[app]); page.wait_for_timeout(300)
        E = EXP[f'{brand}-{app}']
        z = page.locator(DEMO + ' [data-vc-part="drop-zone"]')
        page.mouse.move(0, 0); page.wait_for_timeout(100)
        rest = z.evaluate('(e) => { const s = getComputedStyle(e); return [s.backgroundColor, s.borderTopColor, s.borderTopStyle]; }')
        drag(page, DEMO + ' [data-vc-part="drop-zone"]', 'dragover'); page.wait_for_timeout(100)
        over = z.evaluate('(e) => { const s = getComputedStyle(e); return [s.backgroundColor, s.borderTopColor, s.borderTopStyle]; }')
        page.locator(DEMO).screenshot(path=str(SHOTS / f'shot-uploader-drag-{brand}-{app}.png'))
        page.evaluate("(s) => document.querySelector(s).dispatchEvent(new DragEvent('dragleave', { bubbles: true }))", DEMO + ' [data-vc-part="drop-zone"]'); page.wait_for_timeout(100)
        check(f'File uploader {brand}-{app}: the zone and drag-over colors use their tokens', to_hex(rest[0]) == E['--vc-color-surface-default'] and to_hex(rest[1]) == E['--vc-color-border-default'] and rest[2] == 'dashed' and to_hex(over[0]) == E['--vc-color-surface-selected'] and to_hex(over[1]) == E['--vc-color-action-primary-background'] and over[2] == 'solid', str((rest, over)))
        page.locator(MANY).screenshot(path=str(SHOTS / f'shot-uploader-many-{brand}-{app}.png'))
        page.locator('[data-testid="file-uploader-states"]').screenshot(path=str(SHOTS / f'shot-uploader-states-{brand}-{app}.png'))
    choose(page, 'VCube'); choose(page, 'Light')

    over = []
    for w in (320, 375, 1440):
        go(w, 800)
        pick([f('Sodium_Citrate_Certificate_of_Analysis_Batch_2026-12_Signed.pdf')])
        page.wait_for_timeout(2600)
        if page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") > 1: over.append(w)
        page.locator(DEMO).screenshot(path=str(SHOTS / f'shot-uploader-files-{w}.png'))
    check('File uploader page: no page-level horizontal overflow at 320, 375 and 1440px with files', not over, str(over))

    if browser:
        ctx = browser.new_context(has_touch=True, is_mobile=True, viewport={'width': 375, 'height': 800}); tp = ctx.new_page(); go(375, 800, tp)
        d = tp.locator(DEMO)
        check('File uploader: without a fine pointer the drop zone is a full-width button with no drag wording', d.get_attribute('data-appearance') == 'button' and 'Drag' not in d.inner_text() and d.get_by_role('button', name='Choose files').bounding_box()['width'] >= d.bounding_box()['width'] - 1, d.inner_text())
        sizes = tp.locator(MANY).locator('button').evaluate_all('(es) => es.map((e) => Math.round(e.getBoundingClientRect().height))')
        check('File uploader: every button is at least 44 px high on touch', bool(sizes) and min(sizes) >= 44, str(sizes))
        d.screenshot(path=str(SHOTS / 'shot-uploader-touch.png'))
        ctx.close()
        ctx = browser.new_context(forced_colors='active'); fc_ = ctx.new_page(); go(target=fc_)
        fc_.locator(MANY).screenshot(path=str(SHOTS / 'shot-uploader-forced.png'))
        fc_.locator('[data-testid="file-uploader-states"]').screenshot(path=str(SHOTS / 'shot-uploader-forced-states.png'))
        ctx.close()
    go()


def _pick(page, demo, button, files):
    with page.expect_file_chooser() as fc:
        demo.get_by_role('button', name=button).click()
    fc.value.set_files(files)
