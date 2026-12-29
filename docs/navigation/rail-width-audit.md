# Rail width audit (8 Dec 2026)

Question: the labeled Left Navigation rail was 80 px and the selected Dashboard label sat close to the curved left edge of its white tab. Is 88 px, 96 px or a Rail Item change the best fix?

Decision (Tony, after Phase 2): **96 px rail, width only**. Header actions in the Page Template may wrap onto a second line at 768 px.

## Measurements (Figma, Dashboard label clearance to the visible background, left / right, px)
| Option | Selected | Unselected | Content width at 768 | Page header at 768 |
| --- | --- | --- | --- | --- |
| 80 (before) | 5.1 / 9.2 | 5.7 / 5.7 | 624 | one line |
| 80, tab content centred | 7.1 / 7.2 | 5.7 / 5.7 (icon moves 2 px when selected) | 624 | one line |
| 80, selected tab spans full width | 9.1 / 9.2 | 5.7 / 5.7 | 624 | one line |
| 88 | 9.1 / 13.2 | 9.7 / 9.7 | 616 | wraps |
| 88, selected tab spans full width | 13.1 / 13.2 | 9.7 / 9.7 | 616 | wraps |
| **96 (chosen)** | **13.1 / 17.2** | **13.7 / 13.7** | **608** | **wraps** |

The 4 px right padding of the selected tab (it meets the panel edge) still makes the selected label 4 px closer to the left than to the right. It is much less visible at 96 px. **Follow-up, 29 Dec 2026 (Tony):** the selected tab now spans the full 96 px (item left padding 0, tab right padding 0, no token change). The selected label is centred: Figma 17.1 / 17.2 px, browser 16.3 / 16.4 px (text box). The icon and label sit on the rail centre (48 px) in every state. The selected tab's rounded left edge now meets the rail edge, while unselected and hover tabs stay 4 px in.

Why the header wraps: the title block has a 360 px minimum and the two actions take 244 px plus a 16 px gap, so one line needs 620 px of content. At 768 the content is 608 px with a 96 px rail.

## What changed
- Figma: Rail Item `743:10564` item 96, tab 88 (selected 92), inverse corners at x 84; Rail `749:10802` 96; Left Navigation `749:11114` Shown 332, Hidden and None 96; Page Template `889:1076` Desktop and Tablet re-pointed from the library copy to the local Left Navigation set (same component key); 12 documentation strings updated. No variables changed. The library is not published.
- Code: `RailItem` `w-24` (tab `w-22`; the current tab `w-24` with no item padding, after the 29 Dec follow-up), rail `w-24`, Show pages row `w-24`.
- Parity fix found while comparing with Figma: the 12 px gap to the workspace now applies only when the Pages panel is shown. Before, Hidden and None also had it, which Figma does not.
- DSM Left Navigation page: sizes and demo rail updated. Browser checks: sizes 96 / 88 / 92, plus a new check of the rail width at 768, 1023 and 1024 and of the gap (0 hidden, 12 shown).

## Page widths (Page Template, from Figma)
| Breakpoint | Rail | Workspace | Content |
| --- | --- | --- | --- |
| Desktop 1440 (panel shown) | 332 with panel and gap | 1092 | 1028 |
| Tablet 768 (panel hidden) | 96 | 656 | 608 |

## Not done / needs a person
- Library publish and consumer updates; screen reader and forced colours; the Page Template still says the Pages panel is shown from 1440 px while the Left Navigation decision and the code say 1024 px.
