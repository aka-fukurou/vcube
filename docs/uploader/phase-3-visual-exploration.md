# File uploader, Phase 3: visual exploration

29 Dec 2026. **Proposed, waiting for the design owner's approval.** Exploration only: no component, token, style or library change, and no code change.

## Figma

File `1OLnZ429JTxcZNLf3Ch1U9`, page `_Exploration / File uploader` (`1480:107`). Plain frames built from V2 instances, variables and text styles, so nothing on the page can be published.

| Section | Node |
| --- | --- |
| Read me | `1487:3780` |
| Direction A · Standard enterprise drop zone | `1480:616` |
| Direction B · Compact inline uploader | `1480:948` |
| Direction C · Adaptive uploader | `1480:1416` |
| Direction D · Combined (recommended) | `1484:1401` |
| Uploader states | `1484:1840` |
| File item states | `1484:2130` |
| Errors and recovery | `1484:2592` |
| Real-world examples | `1487:1857` |
| Critical workflow, desktop | `1487:3523` |
| Critical workflow, mobile | `1487:3525` |
| Responsive matrix, scoring, state mapping | `1487:3773` |

A, B and C all show the same five files at 640 px, 320 px and mobile 375 px, plus Dark. D adds the Custom brand and Compact and Spacious density.

## Recommendation: D, Combined

- **Empty:** the drop zone from A. It is the clearest first view and suits import pages.
- **Small spaces and touch:** the button from B.
- **With files:** the joined list and summary line from C. The drop zone shrinks to one line, so the files get the space.

These are two appearances of one component, Drop zone and Button. C is behavior both share, not a third appearance.

Scores (design judgment, not user testing): A 29, B 31, C 31, D 36 out of 40. D scores lowest, with C, on ease of building: it has more layout rules than A or B.

## Contrast

Calculated from the token values. Lowest result across Light and Dark, VCube and Custom.

| Pair | Lowest | Needed |
| --- | --- | --- |
| Secondary text on hover or drag-over fill | 5.22 | 4.5 |
| Error text on surface | 9.34 | 4.5 |
| Action text on the summary line (Retry all) | 4.57 | 4.5 |
| Progress fill against its track | 4.57 | 3 |
| Drop zone border on surface | 3.60 | 3 |
| Error border and error icon on surface | 4.48 | 3 |
| Warning icon on surface | 3.93 | 3 |

The progress track is faint against the surface (1.18). The percentage is always written next to it, so the bar is not the only cue. Disabled text is exempt from the contrast rule.

## For Phase 4

- **Icon Button is a fixed 40 px in Figma** and does not follow `input/target/icon-button`. The touch mock-ups were resized to 44 px by hand. In Compact density it also stops rows getting shorter than about 48 px.
- **Progress bar** needs its own component tokens: height, track, fill. They can alias existing semantic tokens.
- Icons to add to the package: `file_upload`, `description`, `image`, `table_chart`, `delete_outline`.
- Figma breaks long names at any letter. In code, allow a line break after `_` and `-`.

## Limits

- File types, sizes and counts are examples. Photo previews are placeholders.
- Not user tested. Drag, focus order, screen readers and the 480 px limit need a browser.
- The brief lists the too-large file after the uploads finish. The mock-ups flag it at step 1, because size is known before uploading.
