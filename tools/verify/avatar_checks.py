"""Browser checks for the Avatar family (Figma Components / Avatar: Avatar 840:136, Avatar/Identity 841:81, Avatar/Group 841:136;
Avatar Button 844:1691; Data Table/Cell content/Person 845:79959; Select and Multi-select option avatar; Action Menu identity header).

Called from verify_dsm.py; also runnable on its own through run_avatar.py. Screen-reader output and forced-colors mode are NOT covered.
"""

from header_controls import choose

ROUTE = 'avatar/avatar'
SIZES = {'xs': 24, 'sm': 32, 'md': 40, 'lg': 48, 'xl': 64}


def run(page, BASE, EXP, COMBOS, check, set_theme, to_hex, SHOTS, browser=None):
    def go(width=1440, height=900):
        page.set_viewport_size({'width': width, 'height': height})
        page.goto('about:blank')
        page.goto(BASE + '#/' + ROUTE); page.wait_for_load_state('networkidle'); page.wait_for_timeout(300)

    def geom(sel):
        return page.locator(sel).evaluate_all("(l) => l.map((e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return [Math.round(r.width), Math.round(r.height), s.borderTopLeftRadius, e.getAttribute('data-size')]; })")

    go()
    # ------------------------------------------------------------------ Sizes and shape
    g = geom('[data-testid=avatar-sizes] [data-vc-component=avatar]')
    check('Avatar: sizes 24, 32, 40, 48 and 64 px; every disc is a circle (full radius)',
          [x[0] for x in g] == [24, 32, 40, 48, 64] and all(x[0] == x[1] for x in g) and all(float(x[2].replace('px', '')) >= x[0] / 2 for x in g), str(g))
    sizes = {}
    for d in ('compact', 'comfortable', 'spacious'):
        choose(page, d.capitalize()); page.wait_for_timeout(150)
        sizes[d] = [x[0] for x in geom('[data-testid=avatar-sizes] [data-vc-component=avatar]')]
    choose(page, 'Comfortable')
    check('Avatar: density never changes the size (Compact, Comfortable and Spacious are identical)', sizes['compact'] == sizes['comfortable'] == sizes['spacious'] == [24, 32, 40, 48, 64], str(sizes))

    # ------------------------------------------------------------------ Type per size
    ty = page.evaluate("""() => [...document.querySelectorAll('[data-testid=avatar-sizes] [data-vc-component=avatar] > span')].map((t) => { const s = getComputedStyle(t); return [s.fontSize, s.lineHeight, s.fontWeight]; })""")
    check('Avatar initials type: Label/Status 12/16, Label/Control 14/20, Heading/Group 14/20, Label/Control Large 18/24 (500), Title/Page Compact 24/32',
          [x[:2] for x in ty] == [['12px', '16px'], ['14px', '20px'], ['14px', '20px'], ['18px', '24px'], ['24px', '32px']] and ty[3][2] == '500', str(ty))

    # ------------------------------------------------------------------ Content and fallback
    cont = page.evaluate("""() => [...document.querySelectorAll('[data-testid=avatar-content] [data-vc-component=avatar]')].map((a) => [a.dataset.content, a.dataset.identity, a.textContent, a.getAttribute('role'), a.getAttribute('aria-label')])""")
    check('Fallback order: image, a failed image falls back to initials, initials, no name falls back to the person icon, AI is icon-only',
          [c[0] for c in cont] == ['image', 'initials', 'initials', 'icon', 'icon'] and cont[1][2] == 'PR' and cont[4][1] == 'ai' and cont[4][2] == '', str(cont))
    check('Avatar standalone: role="img" named by the person; AI named by its name', [c[3] for c in cont] == ['img'] * 5 and cont[0][4] == 'Priya Raman' and cont[4][4] == 'Inventory Planning AI', str(cont))
    ai = page.evaluate("""() => { const a = document.querySelector('[data-testid=avatar-content] [data-identity=ai]'); const s = getComputedStyle(a); return [s.backgroundColor, s.borderTopWidth, s.borderTopColor, a.querySelector('span').className]; }""")
    check('AI avatar: info tint fill and border, icon in the info icon color (never a face, photo or initials)', ai[1] == '1px' and 'icon-status-info' in ai[3] and to_hex(ai[0]) == EXP['vcube-light']['--vc-color-status-info-background'], str(ai))

    # ------------------------------------------------------------------ Initials rules
    ini = page.evaluate("""() => [...document.querySelectorAll('[data-testid=avatar-initials] [data-vc-component=avatar]')].map((a) => [a.dataset.size, a.textContent, a.dataset.content])""")
    want = [['xs', 'PR', 'initials'], ['xs', 'W', 'initials'], ['xs', 'W', 'initials'], ['xs', 'M', 'initials'], ['sm', 'W', 'initials'], ['md', 'WW', 'initials'],
            ['md', '陈', 'initials'], ['md', '山', 'initials'], ['md', '김', 'initials'], ['md', 'ÉZ', 'initials'], ['md', 'AC', 'initials'], ['md', '', 'icon']]
    check('Initials: first and last word; one character for Han, Kana and Hangul; accents kept; no letters gives the icon', ini == want, str(ini))
    fit = page.evaluate("""() => [...document.querySelectorAll('[data-testid=avatar-initials] [data-vc-component=avatar]')].slice(0, 5).map((a) => { const t = a.querySelector('span'); return [a.dataset.size, t.textContent, Math.round(t.getBoundingClientRect().width)]; })""")
    check('Fit rule: shortened initials fit (xs at most 20 px, sm at most 26 px); full "PR" at xs is kept',
          all(f[2] <= (20 if f[0] == 'xs' else 26) for f in fit) and fit[0][1] == 'PR', str(fit))

    # ------------------------------------------------------------------ Tints in all four themes
    for b, a in COMBOS:
        set_theme(page, b, a)
        e = EXP[f'{b}-{a}']
        tn = page.evaluate("""() => [...document.querySelectorAll('[data-testid=avatar-tints] [data-vc-component=avatar]')].map((x) => { const s = getComputedStyle(x); return [x.dataset.color, s.backgroundColor, getComputedStyle(x.querySelector('span')).color]; })""")
        ok = True; bad = []
        for hue, bgc, fg in tn:
            if hue == 'neutral':
                exp = (e['--vc-color-surface-subtle'], e['--vc-color-text-secondary'])
            else:
                exp = (e[f'--vc-color-identity-{hue}-background'], e[f'--vc-color-identity-{hue}-text'])
            if (to_hex(bgc), to_hex(fg)) != exp: ok = False; bad.append((hue, to_hex(bgc), to_hex(fg), exp))
        check(f'Avatar {b}-{a}: Neutral and the four tints use their color tokens; the same hue key gives the same tint', ok and len({t[0] for t in tn}) >= 4, str(bad))
        rows = page.get_by_test_id('avatar-contrast').locator('tbody tr').evaluate_all("(l) => l.map((r) => r.textContent.includes('✓'))")
        check(f'Avatar {b}-{a}: every contrast pairing on the page passes', all(rows) and len(rows) == 9, str(rows))
        page.locator('[data-testid=avatar-groups]').screenshot(path=str(SHOTS / f'shot-avatar-groups-{b}-{a}.png'))
    set_theme(page, 'vcube', 'light')
    t1 = page.evaluate("""() => [...document.querySelectorAll('[data-testid=avatar-tints] [data-vc-component=avatar]')].map((x) => x.dataset.color).join()""")
    set_theme(page, 'custom', 'dark')
    t2 = page.evaluate("""() => [...document.querySelectorAll('[data-testid=avatar-tints] [data-vc-component=avatar]')].map((x) => x.dataset.color).join()""")
    set_theme(page, 'vcube', 'light')
    check('Tint is stable across brand and appearance (chosen from the key, not the theme)', t1 == t2, f'{t1} vs {t2}')

    # ------------------------------------------------------------------ Group
    gr = page.evaluate("""() => { const out = {}; for (const s of ['xs', 'sm', 'md']) for (const n of [3, 4, 7, 120]) { const g = document.querySelector(`[data-testid=avatar-group-${s}-${n}]`);
        const kids = [...g.children]; const r = kids.map((k) => k.getBoundingClientRect());
        out[s + n] = { role: g.getAttribute('role'), name: g.getAttribute('aria-label'), n: kids.length, last: kids[kids.length - 1].textContent, hidden: kids.every((k) => k.getAttribute('aria-hidden') === 'true'),
          overlap: Math.round(r[0].right - r[1].left), ring: getComputedStyle(kids[0]).boxShadow.includes('2px'), h: Math.round(g.getBoundingClientRect().height) }; } return out; }""")
    slots = all(gr[f'{s}{n}']['n'] == (3 if n == 3 else 4) for s in SIZES if s in ('xs', 'sm', 'md') for n in (3, 4, 7, 120))
    check('Avatar Group: at most 4 slots including the overflow chip (3 and 4 people show all; 7 and 120 show 3 + "+N")', slots, str({k: v['n'] for k, v in gr.items()}))
    check('Avatar Group: chip reads "+4" for 7 people; above the cap it reads "9+" at X-small and "99+" at Small and Medium',
          gr['sm7']['last'] == '+4' and gr['xs7']['last'] == '+4' and gr['xs120']['last'] == '9+' and gr['sm120']['last'] == '99+' and gr['md120']['last'] == '99+', str({k: gr[k]['last'] for k in ('xs7', 'sm7', 'xs120', 'sm120', 'md120')}))
    check('Avatar Group: overlap 2 / 4 / 6 px, 2 px surface ring on every member, one accessible name, members hidden from assistive technology',
          [gr['xs4']['overlap'], gr['sm4']['overlap'], gr['md4']['overlap']] == [2, 4, 6] and all(v['ring'] and v['hidden'] and v['role'] == 'group' and v['name'] for v in gr.values()), str({k: [v['overlap'], v['ring'], v['hidden']] for k, v in gr.items()}))
    check('Avatar Group: heights 24 / 32 / 40', [gr['xs4']['h'], gr['sm4']['h'], gr['md4']['h']] == [24, 32, 40], str([gr['xs4']['h'], gr['sm4']['h'], gr['md4']['h']]))

    # Right to left: the overlap is a logical margin, so every neighbouring pair overlaps by the same amount and the first member is on the right.
    page.evaluate("document.documentElement.dir = 'rtl'"); page.wait_for_timeout(150)
    rtl = page.evaluate("""() => { const out = {}; for (const s of ['xs', 'sm', 'md']) { const g = document.querySelector(`[data-testid=avatar-group-${s}-4]`);
        const r = [...g.children].map((k) => k.getBoundingClientRect());
        out[s] = { overlaps: r.slice(1).map((b, i) => Math.round(b.right - r[i].left)), firstOnRight: r.every((b) => b.right <= r[0].right + 0.5) }; }
        const chip = document.querySelector('[data-testid=avatar-group-sm-7] [data-vc-component=avatar-overflow]'); const cap = document.querySelector('[data-testid=avatar-group-sm-120] [data-vc-component=avatar-overflow]');
        out.chip = [chip.textContent, getComputedStyle(chip).direction, cap.textContent, getComputedStyle(cap).direction]; return out; }""")
    page.evaluate("document.documentElement.dir = 'ltr'")
    check('Avatar Group in right-to-left: every neighbouring pair overlaps by 2 / 4 / 6 px and the first member is on the right',
          all(rtl[s]['overlaps'] == [want] * 3 and rtl[s]['firstOnRight'] for s, want in (('xs', 2), ('sm', 4), ('md', 6))), str(rtl))
    check('Avatar Group in right-to-left: the overflow chip keeps its written order ("+4" and "99+" are not flipped)', rtl['chip'] == ['+4', 'ltr', '99+', 'ltr'], str(rtl['chip']))

    # ------------------------------------------------------------------ Avatar with user info
    idn = page.evaluate("""() => [...document.querySelectorAll('[data-testid=avatar-identity] [data-vc-component=avatar-identity]')].map((c) => { const a = c.querySelector('[data-vc-component=avatar]'); const sp = c.querySelectorAll(':scope > span > span'); const r = a.getBoundingClientRect(); const name = c.querySelector(':scope > span > span > span');
        return [c.dataset.size, Math.round(r.width), a.getAttribute('aria-hidden'), getComputedStyle(name).fontSize + '/' + getComputedStyle(name).fontWeight, !!c.querySelector('[data-vc-component=ai-label]'), c.querySelector('[data-vc-component=ai-label]') && c.querySelector('[data-vc-component=ai-label]').textContent, getComputedStyle(c).columnGap, c.textContent]; })""")
    check('Avatar/Identity: avatar 24 / 32 / 40; avatar hidden (the name is visible); gap 8 / 8 / 12; the AI agent carries the text label "AI"',
          [i[1] for i in idn] == [24, 32, 40, 32] and all(i[2] == 'true' for i in idn) and [i[6] for i in idn][:3] == ['8px', '8px', '12px'] and idn[3][4] and idn[3][5] == 'AI' and not any(i[4] for i in idn[:3]), str(idn))
    check('Avatar/Identity: the secondary line is not drawn at Small', 'Inventory' not in idn[0][7] and 'Inventory' in idn[1][7], str([idn[0][7], idn[1][7]]))

    # ------------------------------------------------------------------ Person cell
    pc = page.evaluate("""() => { const t = document.querySelector('[data-testid=avatar-table]'); const cells = [...t.querySelectorAll('[data-vc-component=person-cell]')].filter((c) => c.getBoundingClientRect().width > 0);
        return { n: cells.length, ai: !!cells[1].querySelector('[data-vc-component=ai-label]'), av: cells.map((c) => c.querySelector('[data-vc-component=avatar]').getBoundingClientRect().width), dash: [...t.querySelectorAll('td')].some((d) => d.textContent.trim() === '—'),
          overflow: cells.map((c) => c.scrollWidth <= c.parentElement.clientWidth + 1), long: cells[2].getBoundingClientRect().height, nameType: getComputedStyle(cells[0].querySelector('span > span > span')).fontSize }; }""")
    check('Person cell: X-small avatars, AI label for the agent, "—" for unassigned (no avatar), nothing overflows the cell',
          pc['n'] == 3 and pc['ai'] and all(w == 24 for w in pc['av']) and pc['dash'] and all(pc['overflow']), str(pc))
    go(375, 812)
    nr = page.evaluate("""() => { const cells = [...document.querySelectorAll('[data-testid=avatar-table] [data-vc-component=person-cell]')].filter((c) => c.getBoundingClientRect().width > 0);
        const long = cells[cells.length - 1]; const name = long.querySelector('span > span > span');
        return { n: cells.length, fit: cells.every((c) => c.scrollWidth <= c.getBoundingClientRect().width + 1), lines: Math.round(name.getBoundingClientRect().height / 20), inView: cells.every((c) => c.getBoundingClientRect().right <= window.innerWidth) }; }""")
    check('Person cell at 375 px (stacked table): a very long name wraps to several lines, never overflows or leaves the screen', nr['n'] == 3 and nr['fit'] and nr['lines'] >= 2 and nr['inView'], str(nr))
    go()

    # ------------------------------------------------------------------ Avatar Button
    ab = page.evaluate("""() => [...document.querySelectorAll('[data-testid=avatar-button-layouts] [data-vc-component=avatar-button]')].map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), b.getAttribute('aria-label'), b.getAttribute('aria-haspopup'), b.getAttribute('aria-expanded'), b.dataset.layout]; })""")
    check('Avatar Button: 44 × 44 avatar only; 48 high with name; name "Account menu, Priya Raman"; aria-haspopup="menu"; aria-expanded follows the state',
          ab[0][:2] == [44, 44] and ab[1][1] == 48 and ab[2][1] == 48 and ab[0][2] == 'Account menu, Priya Raman' and ab[0][3] == 'menu' and [a[4] for a in ab] == ['false', 'false', 'true'], str(ab))
    btn = page.get_by_test_id('avatar-button-demo')
    btn.focus(); page.keyboard.press('Shift+Tab'); page.keyboard.press('Tab'); page.wait_for_timeout(150)
    ring = btn.evaluate("(a) => { const s = getComputedStyle(a); return [s.outlineStyle, s.outlineWidth, s.outlineOffset, s.outlineColor]; }")
    check('Avatar Button: keyboard focus draws the 2 px focus ring (2 px offset)', ring[:3] == ['solid', '2px', '2px'] and to_hex(ring[3]) == EXP['vcube-light']['--vc-color-focus-ring'], str(ring))
    btn.hover(); page.wait_for_timeout(200)
    hv = to_hex(btn.evaluate("(a) => getComputedStyle(a).backgroundColor"))
    check('Avatar Button: hover fill is color/surface/subtle', hv == EXP['vcube-light']['--vc-color-surface-subtle'], hv)
    page.mouse.move(5, 5)
    btn.focus(); page.keyboard.press('Enter'); page.wait_for_timeout(250)
    mn = page.evaluate("""() => { const m = document.querySelector('[data-vc-component=action-menu-surface]'); const b = document.querySelector('[data-testid=avatar-button-demo]');
        const items = [...m.querySelectorAll('[role=menuitem]')]; const hd = m.querySelector('[data-vc-component=action-menu-identity]');
        return { role: m.getAttribute('role'), label: m.getAttribute('aria-labelledby') === b.id, expanded: b.getAttribute('aria-expanded'), items: items.map((i) => i.textContent), head: hd ? hd.textContent : null, focus: document.activeElement.textContent, headFocusable: hd ? !!hd.querySelector('[tabindex]') : null, bg: getComputedStyle(b).backgroundColor }; }""")
    check('Account menu: Enter opens the Action Menu surface with the identity header above three items; focus on the first item; the button is expanded and tinted',
          mn['role'] == 'menu' and mn['label'] and mn['expanded'] == 'true' and mn['items'] == ['Profile', 'Preferences', 'Sign out'] and mn['head'] and 'Priya Raman' in mn['head'] and 'Supply Chain Planner' in mn['head'] and mn['focus'] == 'Profile' and not mn['headFocusable'] and to_hex(mn['bg']) == EXP['vcube-light']['--vc-notification-button-background-expanded'], str(mn))
    page.keyboard.press('ArrowUp'); page.wait_for_timeout(100)
    up = page.evaluate("document.activeElement.textContent")
    page.keyboard.press('ArrowDown'); page.wait_for_timeout(100)
    dn = page.evaluate("document.activeElement.textContent")
    page.keyboard.press('End'); page.wait_for_timeout(100)
    end = page.evaluate("document.activeElement.textContent")
    page.keyboard.press('Home'); page.wait_for_timeout(100)
    home = page.evaluate("document.activeElement.textContent")
    check('Account menu: arrow keys, Home and End move between the items only; Up from the first item stays on it (never onto the identity header)', [up, dn, end, home] == ['Profile', 'Preferences', 'Sign out', 'Profile'], str([up, dn, end, home]))
    page.locator('[data-vc-component=action-menu-surface]').screenshot(path=str(SHOTS / 'shot-avatar-account-menu.png'))
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    back = page.evaluate("[document.activeElement.getAttribute('data-testid'), document.querySelectorAll('[data-vc-component=action-menu-surface]').length, document.querySelector('[data-testid=avatar-button-demo]').getAttribute('aria-expanded')]")
    check('Account menu: Escape closes it and returns focus to the Avatar Button', back == ['avatar-button-demo', 0, 'false'], str(back))
    btn.click(); page.wait_for_timeout(200)
    page.get_by_role('menuitem', name='Sign out').click(); page.wait_for_timeout(200)
    check('Account menu: choosing an item runs it and closes the menu', page.get_by_test_id('avatar-menu-status').text_content() == 'Signed out' and page.locator('[data-vc-component=action-menu-surface]').count() == 0)

    # ------------------------------------------------------------------ Responsive layout of the button
    res = {}
    for w in (1280, 1024, 1023, 375):
        go(w, 812)
        res[w] = page.evaluate("""() => { const b = document.querySelector('[data-testid=avatar-button-demo]'); const r = b.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }""")
    check('Avatar Button auto layout: avatar and name from 1024 px (48 high); avatar only below (44 × 44), including 375 px',
          res[1280][1] == 48 and res[1024][1] == 48 and res[1023] == [44, 44] and res[375] == [44, 44], str(res))

    # ------------------------------------------------------------------ Pickers
    go()
    page.get_by_role('combobox', name='Assign to').click(); page.wait_for_timeout(250)
    sel = page.evaluate("""() => { const l = document.querySelector('[data-vc-component=select-list]'); const o = [...l.querySelectorAll('[role=option]')]; return { n: o.length, av: o.map((x) => { const a = x.querySelector('[data-vc-component=avatar]'); return a ? [Math.round(a.getBoundingClientRect().width), a.getAttribute('aria-hidden'), a.textContent] : null; }), gap: getComputedStyle(o[0]).columnGap }; }""")
    check('Select (custom popup): every option shows an X-small avatar (24 px, decorative) with the person’s initials before the name, gap 8 px',
          sel['n'] == 7 and all(a and a[0] == 24 and a[1] == 'true' for a in sel['av']) and sel['av'][0][2] == 'PR' and sel['av'][4][2] == 'MC' and sel['gap'] == '8px', str(sel))
    page.keyboard.press('Escape'); page.wait_for_timeout(150)
    page.get_by_role('button', name='Participants').click(); page.wait_for_timeout(250)
    mu = page.evaluate("""() => { const o = [...document.querySelectorAll('[role=listbox] [role=option]')]; return { n: o.length, av: o.map((x) => { const a = x.querySelector('[data-vc-component=avatar]'); return a ? Math.round(a.getBoundingClientRect().width) : null; }), order: o[0].querySelector('[data-vc-component=avatar]') && [...o[0].children].map((c) => c.querySelector('[data-vc-component=avatar]') ? 'avatar' : (c.textContent ? 'label' : 'box')) }; }""")
    check('Multi-select: every option shows an X-small avatar between the checkbox and the label', mu['n'] == 7 and all(a == 24 for a in mu['av']) and mu['order'] == ['box', 'avatar', 'label'], str(mu))
    page.keyboard.press('Escape'); page.wait_for_timeout(150)

    # ------------------------------------------------------------------ Image loading
    ld = page.evaluate("""async () => { const a = document.querySelector('[data-testid=avatar-content] [data-vc-component=avatar][data-content=image]'); const img = a.querySelector('img'); return [img.complete, img.naturalWidth > 0, getComputedStyle(img).objectFit, img.getAttribute('alt'), getComputedStyle(a).borderTopWidth]; }""")
    check('Image avatar: the image fills the disc (cover), alt is empty (the name is on the avatar), a 1 px hairline surrounds it', ld == [True, True, 'cover', '', '1px'], str(ld))

    # ------------------------------------------------------------------ Narrow screen and overflow
    for w in (375, 768):
        go(w, 812)
        ov = page.evaluate("[document.documentElement.scrollWidth, document.documentElement.clientWidth]")
        check(f'Avatar page at {w} px: no horizontal page scroll', ov[0] <= ov[1], str(ov))
    page.screenshot(path=str(SHOTS / 'shot-avatar-375.png'), full_page=False)
    go()
