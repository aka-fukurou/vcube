# DSM browser verification

`verify_dsm.py` checks the built DSM in a real browser against the token source (80 checks as of the 30 Nov 2026 sync):

- every color token in all four brand × appearance combinations resolves to the JSON value
- displayed swatches match
- the library Button's background, label, hover and pressed colors match in every combination, on the same element with the same classes
- text inside nested theme scopes inherits that scope's text color
- keyboard: Tab, focus ring (2px outline, 2px offset), Enter and Space, no ring after a mouse click
- disabled state
- no horizontal overflow at 375, 768 and 1440px on any page
- both page-title styles: computed size, line height and weight (36/47/700 and 24/32/600)
- no console errors

It also saves screenshots to `$SHOTS_DIR` (default `/tmp`).

```bash
pip install playwright && python3 -m playwright install chromium   # once
npm run build && npm run preview          # terminal 1
npm run verify                            # terminal 2 (python3 tools/verify/verify_dsm.py http://localhost:4173/)
```

To use an installed Chrome instead of Playwright's Chromium, set `CHROME=/path/to/chrome`. On macOS that's `CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"`.
