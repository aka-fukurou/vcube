# DSM browser verification

`verify_dsm.py` checks the built DSM in a real browser against the token source (483 checks as of 1 Dec 2026, after Card and Data Table):

- every color token in all four brand × appearance combinations resolves to the JSON value
- displayed swatches match
- the library Button's background, label, hover and pressed colors match in every combination, on the same element with the same classes
- text inside nested theme scopes inherits that scope's text color
- keyboard: Tab, focus ring (2px outline, 2px offset), Enter and Space, no ring after a mouse click
- disabled state
- no horizontal overflow at 320, 375, 390, 768, 1024 and 1440px on any page
- responsive navigation at 320, 390 and 768px: Menu opens by keyboard, Escape closes and returns focus, choosing a section navigates, a refresh keeps the section, Brand and Appearance work without the menu, the sidebar shows at 1440px
- the first library component (Button) is interactive from the phone menu
- navigation mirrors the Figma pages; Button types and sizes (32/40/48px, secondary border drawn inside, disabled tokens)
- Action Menu: ARIA, roving focus, Enter/Space/Arrow/Home/End/Escape/Tab behavior, focus return, disabled items, outside click, portal theme scope in all four themes, trailing alignment, flip above, containment at 390/360/280px
- Icon Button, Text Button, Checkbox, Radio and Radio Group, Text Field, Select (native and custom), Multi-select: Figma sizes, ARIA state, keyboard behavior (Tab/Space/Enter/arrows/Home/End/Escape/type-ahead), focus return, error and live-region behavior, token-driven colors in all four themes, and 320px containment. They live in `component_checks.py` (each component is its own isolated section).
- Logo Container: one named home link, 44px hit area, 32/40px artwork at its ratio, logo composition, 1:1 mark, static card, backing plate, keyboard ring
- both page-title styles: computed size, line height and weight (36/47/700 and 24/32/600)
- density, responsive and touch targets (`density_checks.py`, runs last and resets to Comfortable): the stored preference (set through `header_controls.choose`, which stores it and reloads; there is no Density control in the top bar; applied to `<html>`, persisted, invalid values ignored); all nine density × responsive combinations measured in the browser (control heights, label gap, padding, grid columns, margin, gutter); every interactive element ≥ 24px under a pointer; ≥ 44px under Touch in every density (forced with `data-vc-input` and with a real touch-emulated context, `any-pointer: coarse`) while Compact spacing is kept; nested DensityScope overrides; portaled Action Menu and Select surfaces carry the density; focus ring unchanged in every density; 200% text and WCAG 1.4.12 text-spacing overrides without clipping; no horizontal overflow at 320px in every density on the pages with pilot components
- Left Navigation (`navigation_checks.py`, or `run_navigation.py` on its own): rail and panel geometry, landmarks and `aria-current`, label weights, token fills and contrast in four themes, inset focus ring, Tab order, Hide/Show pages disclosure and focus, Pages = None, the 767/768/1023/1024 px breakpoints, the docked tablet panel, and the mobile drawer (modal, inert page, focus on the current page, Tab containment, Escape and focus return, closing on a link or on resize)
- Card (`card_checks.py`): region spacing in every structure and density, dividers, outlined and elevated tokens in four themes, title styles, heading level and landmark name, 320px
- Data Table (`table_checks.py`): table and region names, header and row-header scopes, tokens in four themes, sorting by mouse and keyboard with aria-sort and an announcement, numeric order, row actions, exact row heights per density, wrapping without clipping, stacked items in a narrow container, empty state, 320px
- Documentation framework (`docs_checks.py`, or `run_docs.py` on its own): every page has one h1 and unique ids; review labels and the At a glance panel; `#/page/section` deep links (scroll, focus, reload, unknown section and page); the On this page rail (1440 px) and inline list (below 1280 px); skip link and focus on page change; token search; Brand, Appearance and Density controls and persistence; focusable named scroll regions; mobile menu; no horizontal overflow at 320 and 390 px
- no console errors

It also saves screenshots to `$SHOTS_DIR` (default `/tmp`).

```bash
pip install playwright && python3 -m playwright install chromium   # once
npm run build && npm run preview          # terminal 1
npm run verify                            # terminal 2 (python3 tools/verify/verify_dsm.py http://localhost:4173/)
```

To use an installed Chrome instead of Playwright's Chromium, set `CHROME=/path/to/chrome`. On macOS that's `CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"`.

To run only the density checks: `python3 tools/verify/run_density.py http://localhost:4173/`.

To run only the component checks while developing: `python3 tools/verify/run_components.py http://localhost:4173/ [Section ...]` (for example `Select "Multi-select"`).
