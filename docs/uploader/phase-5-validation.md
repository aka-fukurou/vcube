# File uploader, Phase 5: validation

29 Dec 2026. **Approved 29 Dec 2026**, with UP-018 and UP-019. The 720 px cap was applied to the Wide variants afterwards, so the 768, 1024 and 1440 test frames now stop at 720. Checked in Figma only. There is no code yet, so keyboard, screen reader and drag behavior are **not** verified. This is not a WCAG conformance claim.

Test frames: page `_Exploration / File uploader`, section "Phase 5 · Validation" (`1505:61508`), in file `1OLnZ429JTxcZNLf3Ch1U9`.

## Found and fixed

| Problem | Fix |
| --- | --- |
| A long label ran 39 px past the component at 280 px | Label wraps (max 264 px in Narrow, 480 px in Wide) |
| German summary text broke mid-word beside "Retry all" | Narrow summary stacks the button under the text |
| "Add files" stayed 32 px on touch, under the 44 px floor | Narrow buttons bind `input/target/min-size` |

Only the new, unpublished components changed.

## Widths and stress tests

| Test | Result |
| --- | --- |
| 280, 320, 375, 430 (Narrow); 768, 1024, 1440 (Wide) | No overflow after the fixes |
| Long and unbroken names | Stay inside; break at any letter |
| Duplicate names | Warning line with icon |
| 14 files, collapsed; limit reached | Summary, failed rows, "Show 12 uploaded files" |
| Large file (1.9 GB), three at once, unknown duration | Percentage in text, indeterminate bar |
| Connection lost, all failed; mixed results | Retry on each row, "Retry all" |
| Long error messages | Wrap under the name |
| German | Passes after the fixes; long names are very narrow at 280 px |
| Compact, Dark, Custom brand | Pass |

## Contrast

Lowest ratio measured on rendered layers. Text needs 4.5:1, icons and boundaries 3:1.

| | Light VCube | Dark VCube | Light Custom | Dark Custom |
| --- | --- | --- | --- | --- |
| Text | 5.21 | 8.00 | 5.00 | 8.37 |
| Icons | 3.93 | 5.75 | 3.93 | 5.75 |
| Drop zone and list borders | 3.60 | 4.04 | 3.60 | 4.04 |
| Progress fill against track | 5.30 | 6.17 | 4.57 | 6.49 |
| Disabled text (exempt) | 2.46 | 2.59 | 2.46 | 2.59 |

The progress track is 1.18–1.30:1 against the surface. That is acceptable only because the percentage is always written. Disabled restrictions are hard to read, so don't disable the uploader when people still need them.

## Target size

Every button is at least 24 × 24 px (WCAG 2.5.8). On touch, icon buttons and filled buttons reach 44 px. "Retry all" and "Show more" are text buttons and stay 32 px **in Figma only**: a Figma variable can't take the larger of two values. Code must apply the 44 px floor to them.

## WCAG 2.2 AA

| Criterion | Status |
| --- | --- |
| 1.4.1 Use of color | Pass in Figma: icon shape and words on every state |
| 1.4.3, 1.4.11 Contrast | Pass in Figma (table above) |
| 1.4.10 Reflow | Pass in Figma to 280 px; confirm in browser |
| 2.5.7 Dragging | Pass by design: Browse or Add files does everything drag does |
| 2.5.8 Target size | Pass in Figma |
| 3.3.1, 3.3.2, 3.3.3 Errors and instructions | Pass by design: restrictions before choosing, errors say what to do |
| 1.3.1, 4.1.2 Structure and names | Browser and screen reader |
| 1.4.4, 1.4.12 Zoom and text spacing | Browser |
| 2.1.1, 2.1.2, 2.4.3 Keyboard and focus order | Browser |
| 2.4.7, 2.4.11 Focus visible and not hidden | Browser |
| 4.1.3 Status messages | Screen reader |

## Requirements for code

- Browse or Add files is a real button backed by a file input. The drop zone is not a second tab stop.
- The list is a list; each row's action names include the file name.
- Failed rows prefix "Failed:" for screen readers (UP-019).
- One polite live region announces the summary. Do not announce every percentage.
- After Remove or Cancel, focus moves to the next row's action, else the previous, else the add button.
- After Retry, focus stays on the row.
- Progress bar is `role="progressbar"`, named by the file; no `aria-valuenow` when indeterminate. Stop the animation for reduced motion.
- Errors from choosing files are linked to the add button with `aria-describedby`.
- Forced colors: borders and the progress fill must stay visible.
- Dropping outside the zone must not make the browser open the file.

## To test once built

Keyboard only; NVDA with Chrome and VoiceOver on iOS and macOS; 200% and 400% zoom; text spacing override; forced colors; real drag and drop, including a wrong type; the 480 px switch; iOS and Android file pickers; slow and dropped connections.
