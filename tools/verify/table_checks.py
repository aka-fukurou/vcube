"""Browser checks for the Data Table (Figma "Components / Tables → Data Table", 264:118).

Called from verify_dsm.py. Everything is measured on the rendered page.
"""
from header_controls import pick
import re

ROW = {'compact': 32, 'comfortable': 48, 'spacious': 64}


def run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS):
    def go(width=1440):
        page.set_viewport_size({'width': width, 'height': 900}); page.goto(BASE + '#/tables/data-table'); page.wait_for_load_state('networkidle'); page.wait_for_timeout(250)

    demo = lambda: page.get_by_test_id('table-demo')
    go()

    # ---------- Semantics and names
    s = demo().evaluate("""(d) => { const t = d.querySelector('table'); const reg = d.querySelector('[data-vc-part=table-region]');
        const name = (e) => document.getElementById(e.getAttribute('aria-labelledby'))?.textContent;
        return [name(t), reg.getAttribute('role'), name(reg), reg.tabIndex, [...t.querySelectorAll('thead th')].map((h) => h.getAttribute('scope')),
                [...t.querySelectorAll('tbody tr')].map((r) => r.firstElementChild.tagName + ':' + r.firstElementChild.getAttribute('scope')),
                t.querySelector('thead th:last-child .sr-only')?.textContent]; }""")
    check('Data Table: a <table> named by its visible caption, in a focusable scroll region with the same name',
          s[0] == 'Open transfer orders' and s[1] == 'region' and s[2] == 'Open transfer orders' and s[3] == 0, str(s[:4]))
    check('Data Table: every header is th scope="col"; the actions column header is named for screen readers', all(x == 'col' for x in s[4]) and s[6] == 'Actions', str(s[4:]))
    check('Data Table: the first column is the row header (th scope="row") in every row', all(x == 'TH:row' for x in s[5]) and len(s[5]) == 5, str(s[5]))

    # ---------- Visual tokens in four themes
    for b, a in COMBOS:
        set_theme(page, b, a)
        v = demo().evaluate(r"""(d) => { const th = d.querySelector('thead th'); const td = d.querySelector('tbody td'); const reg = d.querySelector('[data-vc-part=table-region]');
            const s = (e, p) => getComputedStyle(e)[p]; return [s(th, 'backgroundColor'), (s(td, 'boxShadow').match(/rgba?\([^)]*\)/g) || []).filter((c) => !c.startsWith('rgba(0, 0, 0, 0)')).join('|'), s(reg, 'borderTopColor'), s(reg, 'backgroundColor'), s(td, 'color'), s(reg, 'borderTopLeftRadius'), s(reg, 'boxShadow')]; }""")
        k = f'{b}-{a}'
        ok = (to_hex(v[0]) == EXP[k]['--vc-color-surface-subtle'] and to_hex(v[1]) == EXP[k]['--vc-color-border-subtle'] and to_hex(v[2]) == EXP[k]['--vc-color-border-subtle']
              and to_hex(v[3]) == EXP[k]['--vc-color-surface-default'] and to_hex(v[4]) == EXP[k]['--vc-color-text-primary'] and v[5] == '8px' and v[6] == 'none')
        check(f'Data Table {k}: header surface/subtle, row dividers (inset line) and box border/subtle, surface/default, text/primary, radius/container, no shadow', ok, str(v))
    set_theme(page, 'vcube', 'light')
    t = demo().evaluate("(d) => { const h = getComputedStyle(d.querySelector('thead button')); const c = getComputedStyle(d.querySelector('tbody td')); return [h.fontSize, h.fontWeight, c.fontSize, c.fontWeight, c.fontVariantNumeric]; }")
    check('Data Table type: header Heading/Group 14/600, cells Data/Value 14/400 with tabular figures', t == ['14px', '600', '14px', '400', 'tabular-nums'], str(t))
    al = demo().evaluate("(d) => { const i = [...d.querySelectorAll('thead th')].findIndex((h) => h.textContent.includes('Cases')); const r = d.querySelector('tbody tr'); const cell = r.children[i]; const th = d.querySelectorAll('thead th')[i]; return [getComputedStyle(cell).textAlign, Math.round(th.querySelector('span').getBoundingClientRect().right), Math.round(cell.getBoundingClientRect().right - parseFloat(getComputedStyle(cell).paddingRight))]; }")
    check('Data Table: figures align End, and the Cases label shares their right edge (sort icon before the label)', al[0] == 'right' and abs(al[1] - al[2]) <= 1, str(al))

    # ---------- Sorting: mouse and keyboard, aria-sort on exactly one header, numeric order, announcement
    order = lambda: demo().evaluate("(d) => [...d.querySelectorAll('tbody tr')].map((r) => r.children[3].textContent)")
    sorted_attr = lambda: demo().evaluate("(d) => [...d.querySelectorAll('thead th')].map((h) => h.getAttribute('aria-sort')).filter(Boolean)")
    check('Data Table: initial sort is Order ascending, shown on exactly one header', sorted_attr() == ['ascending'], str(sorted_attr()))
    demo().get_by_role('button', name='Cases').click(); page.wait_for_timeout(120)
    o1 = order(); a1 = sorted_attr(); st = demo().locator('[role=status]').inner_text()
    check('Data Table: clicking Cases sorts numerically ascending (4, 36, 560, 1,240, 12,800), aria-sort moves, status announces', o1 == ['4', '36', '560', '1,240', '12,800'] and a1 == ['ascending'] and st == 'Sorted by Cases, ascending', f'{o1} {a1} {st!r}')
    btn = demo().get_by_role('button', name='Cases'); btn.focus(); page.keyboard.press('Enter'); page.wait_for_timeout(120)
    o2 = order()
    check('Data Table: Enter on the focused header toggles to descending', o2 == ['12,800', '1,240', '560', '36', '4'] and sorted_attr() == ['descending'], str(o2))
    ring = page.evaluate("() => { const s = getComputedStyle(document.activeElement); return [s.outlineStyle, s.outlineWidth, s.outlineOffset]; }")
    check('Data Table: the sort button shows the inset focus ring (not clipped by the scroll region)', ring == ['solid', '2px', '-2px'], str(ring))

    # ---------- Row actions
    demo().get_by_role('button', name='More actions for transfer order TO-104724').click(); page.wait_for_timeout(200)
    items = page.locator('[data-vc-component=action-menu-surface] [role=menuitem]').count()
    check('Data Table: each row has an Action Menu named after the row; it opens with its items', items == 3, str(items))
    page.keyboard.press('Escape')

    # ---------- Density: header and single-line rows are exactly the density row height; long values wrap and grow
    for d, h in ROW.items():
        r = page.get_by_test_id(f'table-density-{d}').evaluate("(e) => { const t = e.querySelector('table'); return [Math.round(t.querySelector('thead tr').getBoundingClientRect().height), Math.round(t.querySelector('tbody tr').getBoundingClientRect().height), ...[...t.querySelectorAll('tbody tr')].map((r) => Math.round(r.getBoundingClientRect().height))]; }")
        check(f'Data Table {d}: header and a single-line row are exactly {h}px, divider included (density/table/row/min-height); no row is shorter', r[0] == h and r[1] == h and min(r[2:]) >= h, str(r))
    go(1280)
    # Whether a given value wraps depends on the font rendering, so check the guarantees instead: cells may wrap,
    # no cell clips its text, and every row is at least as tall as its tallest cell content.
    w = demo().evaluate("""(d) => { const cells = [...d.querySelectorAll('tbody td, tbody th')].filter((c) => !c.querySelector('[data-vc-component=action-menu]'));
        const clipped = cells.filter((c) => c.scrollWidth > c.clientWidth + 1 || c.scrollHeight > c.clientHeight + 1).length;
        const wraps = cells.every((c) => { const s = getComputedStyle(c); return s.whiteSpace === 'normal' && (s.overflowWrap === 'break-word' || s.wordBreak === 'break-word'); }) ;
        const rowsHold = [...d.querySelectorAll('tbody tr')].every((r) => r.getBoundingClientRect().height + 0.5 >= Math.max(...[...r.children].map((c) => c.scrollHeight)));
        return [clipped, wraps, rowsHold]; }""")
    check('Data Table at 1280px: cells wrap long values (white-space normal, break-word), no cell clips its text, rows grow to their tallest cell', w == [0, True, True], str(w))

    # ---------- Narrow container: stacked items, no column dropped
    go(1440)
    first_id = demo().evaluate("(d) => d.querySelector('tbody tr th').textContent")
    pick(page, '360px', 'Container'); page.wait_for_timeout(200)
    n = demo().evaluate("""(d) => { const reg = d.querySelector('[data-vc-part=table-region]'); const list = d.querySelector('[data-vc-part=stacked-list]');
        const items = [...list.querySelectorAll('[data-vc-part=stacked-item]')];
        return [getComputedStyle(reg).display, getComputedStyle(list).display, items.length, items.map((i) => i.querySelectorAll('dt').length), items[0].querySelector('p').textContent,
                !!items[0].querySelector('[data-vc-component=action-menu]'), document.getElementById(list.getAttribute('aria-labelledby'))?.textContent]; }""")
    check('Data Table in a 360px container: the table hides, stacked items show (named list), every row keeps all 4 other columns and its actions',
          n[0] == 'none' and n[1] == 'block' and n[2] == 5 and all(c == 4 for c in n[3]) and n[5] and n[6] == 'Open transfer orders', str(n))
    check('Data Table stacked: the row identifier titles each item, in the same (current) sort order as the table', n[4] == first_id, f'{n[4]} vs {first_id}')
    demo().screenshot(path=str(SHOTS / 'table-stacked-360.png'))
    pick(page, 'Full width', 'Container'); page.wait_for_timeout(150)

    # ---------- Empty
    e = page.get_by_test_id('table-empty').evaluate("(d) => { const td = d.querySelector('tbody td'); return [td.colSpan, td.textContent]; }")
    check('Data Table empty: one row spanning every column with the message', e == [5, 'No exceptions this week.'], str(e))

    # ---------- Reflow
    go(320)
    ov = page.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
    check('Data Table page: no horizontal page overflow at 320px (narrow tables stack)', ov <= 0, f'{ov}px')
    go(1440)
    demo().screenshot(path=str(SHOTS / 'table-1440.png'))
