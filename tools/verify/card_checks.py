"""Browser checks for the Card (Figma "Components / Cards → Card", 215:80).

Called from verify_dsm.py. Measures the rendered page: region spacing in every structure and density, dividers,
appearance tokens in the four themes, title styles, heading level and landmark naming, wrapping at 320px.
"""
import re

PAD = {'compact': 12, 'comfortable': 16, 'spacious': 24}

# Gap between regions: [header content bottom → body content top, body content bottom → footer content top],
# plus the outer padding, measured from the rendered boxes.
GEOM = """(card) => {
  const r = (e) => e && e.getBoundingClientRect();
  const c = r(card);
  const titleCol = card.querySelector('[data-vc-part=card-title]');
  const headerRow = titleCol ? titleCol.parentElement : null;
  const body = card.querySelector('[data-vc-part=card-body]');
  const bodyFirst = r(body.firstElementChild), bodyLast = r(body.lastElementChild);
  const footerRow = card.querySelector('[data-vc-part=card-footer] > div');
  const footerFirst = footerRow ? r(footerRow.firstElementChild) : null;
  const headerContentBottom = headerRow ? Math.max(...[...headerRow.children].map((e) => r(e).bottom)) : null;
  const titleTop = titleCol ? r(titleCol).top : null;
  const bw = parseFloat(getComputedStyle(card).borderTopWidth);
  const round = (n) => n === null ? null : Math.round(n * 10) / 10;
  return {
    top: round((titleTop ?? bodyFirst.top) - c.top - bw),
    left: round((titleCol ? r(titleCol).left : bodyFirst.left) - c.left - bw),
    headerToBody: headerContentBottom === null ? null : round(bodyFirst.top - headerContentBottom),
    bodyToFooter: footerFirst ? round(footerFirst.top - bodyLast.bottom) : null,
    bottom: round(c.bottom - bw - (footerFirst ? r(footerRow).bottom - parseFloat(getComputedStyle(footerRow).paddingBottom) : bodyLast.bottom)),
    dividers: card.querySelectorAll('[data-vc-part=card-divider]').length,
  };
}"""


def run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS):
    def go(width=1440):
        page.set_viewport_size({'width': width, 'height': 900}); page.goto(BASE + '#/cards/card'); page.wait_for_load_state('networkidle'); page.wait_for_timeout(250)

    def css(sel, props):
        return page.locator(sel).first.evaluate("(e, p) => { const s = getComputedStyle(e); return p.map((k) => s[k]); }", props)

    go()
    # ---------- Foundation: radius/large, outlined tokens, not interactive
    v = css('[data-testid=card-full]', ['borderTopLeftRadius', 'borderTopWidth', 'borderTopColor', 'backgroundColor', 'boxShadow', 'tagName', 'cursor'])
    check('Card (outlined): radius/large 16px, 1px border/subtle, surface/default, no shadow',
          v[0] == '16px' and v[1] == '1px' and to_hex(v[2]) == EXP['vcube-light']['--vc-color-border-subtle'] and to_hex(v[3]) == EXP['vcube-light']['--vc-color-surface-default'] and v[4] == 'none', str(v))
    focusables = page.locator('[data-testid=card-full]').evaluate("(e) => [e.tabIndex, e.getAttribute('role'), e.onclick === null]")
    check('Card: the container itself is not focusable or clickable (only its actions are)', focusables[0] == -1 and focusables[2], str(focusables))

    # ---------- Structure: every region gap equals one density/card/padding, with or without dividers
    for tid, has_h, has_f, n_div in [('card-full', True, True, 1), ('card-header-body', True, False, 1), ('card-body-footer', False, True, 1), ('card-body-only', False, False, 0)]:
        g = page.get_by_test_id(tid).evaluate(GEOM)
        ok = g['top'] == 16 and g['left'] == 16 and g['bottom'] == 16 and g['dividers'] == n_div
        if has_h: ok = ok and g['headerToBody'] in (16, 33)  # 16 without divider; 16 + 1px line + 16 with it
        if has_f: ok = ok and g['bodyToFooter'] == 33       # footer divider is on by default: 16 + 1 + 16
        check(f'Card structure {tid}: outer padding 16, region gaps one card/padding (+1px line where a divider shows), {n_div} divider(s)', ok, str(g))
    g = page.get_by_test_id('card-header-body').evaluate(GEOM)
    check('Card: header divider adds exactly one line between two card/padding gaps (16 + 1 + 16)', g['headerToBody'] == 33, str(g))
    g = page.get_by_test_id('card-full').evaluate(GEOM)
    check('Card: without a header divider, header → body is exactly one card/padding (16)', g['headerToBody'] == 16, str(g))

    # ---------- Playground toggles: hiding a region leaves no spacing behind
    page.locator('label', has_text='Footer divider').click(); page.wait_for_timeout(100)
    g = page.get_by_test_id('card-demo').evaluate(GEOM)
    check('Card: footer without divider sits exactly one card/padding below the body', g['bodyToFooter'] == 16 and g['dividers'] == 0, str(g))
    page.locator('label', has_text='Show header').click(); page.locator('label', has_text='Show footer').click(); page.wait_for_timeout(100)
    g = page.get_by_test_id('card-demo').evaluate(GEOM)
    check('Card: with header and footer hidden, the body alone has 16px on all sides', g['top'] == 16 and g['bottom'] == 16 and g['left'] == 16, str(g))
    page.locator('label', has_text='Show header').click(); page.locator('label', has_text='Show footer').click(); page.locator('label', has_text='Footer divider').click(); page.wait_for_timeout(100)

    # ---------- Title sizes, heading level, landmark name, description
    t = css('[data-testid=card-demo] h3', ['fontSize', 'lineHeight', 'fontWeight'])
    check('Card title Default = Heading/Group 14/20/600, rendered as h3', t == ['14px', '20px', '600'], str(t))
    page.locator('label', has_text='Large').click(); page.wait_for_timeout(100)
    t = css('[data-testid=card-demo] h3', ['fontSize', 'lineHeight', 'fontWeight'])
    check('Card title Large = Heading/Section 18/24/600 (same heading level)', t == ['18px', '24px', '600'], str(t))
    page.locator('label', has_text='Default').first.click(); page.wait_for_timeout(100)
    nm = page.get_by_test_id('card-demo').evaluate("(e) => [e.tagName, document.getElementById(e.getAttribute('aria-labelledby'))?.textContent]")
    check('Card as="section": a region landmark named by its title', nm[0] == 'SECTION' and nm[1] == 'Excess inventory · SKU 40-118-M12', str(nm))
    d = css('[data-testid=card-demo] [data-vc-part=card-description]', ['fontSize', 'color'])
    check('Card description: Body/Compact in text/secondary', d[0] == '14px' and to_hex(d[1]) == EXP['vcube-light']['--vc-color-text-secondary'], str(d))
    al = page.get_by_test_id('card-demo').evaluate("(e) => { const t = e.querySelector('[data-vc-part=card-title]').getBoundingClientRect(); const a = e.querySelector('[data-vc-part=card-header-actions]').getBoundingClientRect(); return [Math.round(t.top), Math.round(a.top), Math.round(a.width)]; }")
    check('Card header actions are top-aligned with the title and keep their size', al[0] == al[1] and al[2] >= 40, str(al))

    # ---------- Appearance in four themes: elevated uses surface/raised, shadow, border/on-raised dividers
    for b, a in COMBOS:
        k = f'{b}-{a}'
        e = page.get_by_test_id(f'card-elevated-{b}-{a}')
        v = e.evaluate("(e) => { const s = getComputedStyle(e); const lines = [...e.querySelectorAll('[data-vc-part=card-divider] > span')].map((l) => getComputedStyle(l).backgroundColor); return [s.backgroundColor, s.boxShadow, s.borderTopColor, lines]; }")
        ok = to_hex(v[0]) == EXP[k]['--vc-color-surface-raised'] and v[1] != 'none' and all(to_hex(l) == EXP[k]['--vc-color-border-on-raised'] for l in v[3]) and len(v[3]) == 2
        check(f'Card elevated {k}: surface/raised, Elevation/Raised shadow, both dividers border/on-raised', ok, str(v))
        o = page.get_by_test_id(f'card-theme-{b}-{a}').locator('[data-vc-component=card][data-appearance=outlined]').first.evaluate("(e) => [getComputedStyle(e).backgroundColor, getComputedStyle(e).borderTopColor, getComputedStyle(e.querySelector('[data-vc-part=card-divider] > span')).backgroundColor]")
        check(f'Card outlined {k}: surface/default, border/subtle, divider border/subtle', to_hex(o[0]) == EXP[k]['--vc-color-surface-default'] and to_hex(o[1]) == EXP[k]['--vc-color-border-subtle'] and to_hex(o[2]) == EXP[k]['--vc-color-border-subtle'], str(o))
    dark = EXP['vcube-dark']
    check('Card: in Dark, border/subtle equals surface/raised (why elevated dividers use border/on-raised)', dark['--vc-color-border-subtle'] == dark['--vc-color-surface-raised'] and dark['--vc-color-border-on-raised'] != dark['--vc-color-surface-raised'])

    # ---------- Density: padding and gaps follow the scope
    for d, p in PAD.items():
        g = page.get_by_test_id(f'card-density-{d}').locator('[data-vc-component=card]').evaluate(GEOM)
        check(f'Card in {d}: outer padding {p}, header → body {p}, body → footer {2 * p + 1} (with divider)', g['top'] == p and g['left'] == p and g['bottom'] == p and g['headerToBody'] == p and g['bodyToFooter'] == 2 * p + 1, str(g))

    # ---------- Long content and narrow widths
    go(320)
    ov = page.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
    check('Card page: no horizontal overflow at 320px', ov <= 0, f'{ov}px')
    w = page.get_by_test_id('card-full').evaluate("(e) => { const f = e.querySelector('[data-vc-part=card-footer] > div'); const b = [...f.children].map((c) => c.getBoundingClientRect()); const title = e.querySelector('h3').getBoundingClientRect(); return [e.scrollWidth <= e.clientWidth, Math.round(title.height), b.length]; }")
    check('Card at 320px: nothing overflows the card, the long title wraps', w[0] and w[1] > 20, str(w))
    page.screenshot(path=str(SHOTS / 'card-320.png'), full_page=False)
    go(1440)
    page.get_by_test_id('card-structures').screenshot(path=str(SHOTS / 'card-structures.png'))
    set_theme(page, 'vcube', 'dark'); page.get_by_test_id('card-theme-vcube-dark').screenshot(path=str(SHOTS / 'card-vcube-dark.png')); set_theme(page, 'vcube', 'light')
