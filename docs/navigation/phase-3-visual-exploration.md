# Left Navigation · Phase 3 · Visual exploration

Status: **Phase 3 complete, waiting for Approval Gate 3.** Draft record, not committed to GitHub.
Date: 6 Dec 2026. Input: B1 (rail + contextual pages panel) approved at Gate 2.

## Figma

File `1OLnZ429JTxcZNLf3Ch1U9`, page `_Exploration / Left Navigation` (`701:45`), section `713:2131`. Production pages, components, variables and styles untouched.

| Board | Node |
| --- | --- |
| Direction 1 · Quiet surface | `714:2434` |
| Direction 2 · Canvas frame | `715:3984` |
| Direction 3 · Contrast rail | `717:5456` |
| Comparison · legacy vs three directions | `719:6094` |

Each direction board holds: rationale, token list, state specimens (rail: default/hover/focus/current; panel: same plus count), collapsed discoverability with tooltip, and four 1440x900 screens (Orders with panel, Orders panel hidden, Global Dashboard rail only, Internal Matches with panel). Everything is bound to existing V2 variables and text styles; real instances for Logo Container, Text Field, Notification Button, Badge, Tooltip, Card, Powered-by; Data Table clones.

## Measured (Light mode, default brand)

| | D1 | D2 | D3 |
| --- | --- | --- | --- |
| Workspace 1440 (panel / hidden) | 1134 / 1358 | 1134 / 1358 | 1134 / 1358 |
| Default label contrast | 5.62 | 5.22 | 14.83 |
| Current icon contrast | 13.79 | 14.83 | 14.83 |
| Current fill vs neighbour | 1.08 | 1.08 (border 1.33) | 14.83 |
Legacy selected state: white on #1574FE = 4.23:1.

## Recommendation

Direction 1 (no large brand surface, no new tokens, safest for white-label). Direction 3 is the alternative if domain/page confusion is observed; needs Dark and custom-brand checks. Direction 2 is not recommended as drawn (current cue 1.33:1).

## Limits

Heuristic review only, no user testing; no WCAG conformance claim; Light mode only; Orders table is placeholder content from the shared transfer-orders example.

## Revision 1 · Direction 2 treatments (requested 6 Dec 2026)

User feedback: prefers Direction 2; asked for three treatments of it, one following a reference image (rail on canvas, current domain as a white tab joining a white pages card, separate white workspace card).

Figma section `732:6094` (below `713:2131`).

| Option | Node | Treatment | Workspace at 1440 (panel / hidden) | Key measured contrast (Light) |
| --- | --- | --- | --- | --- |
| 2A Connected tab (reference) | `732:6929` | Current domain = white tab with inverse corners flowing into the pages card (or the workspace card when no panel) | 1106 / 1342 | Tab vs canvas 1.08 (shape cue only); icon on tab 14.83 |
| 2B Unified sheet | `734:8399` | Panel + workspace on one white sheet with a divider; current = bordered white pill + accent bar | 1118 / 1342 | Pill border 3.34; accent bar 3.93; icon 14.83 |
| 2C Floating cards, solid current | `734:11365` | Separate cards as 2A; current = solid brand/strong pill, white icon | 1106 / 1342 | Pill vs canvas 13.78; icon on pill 14.83 |

All options: existing tokens only, no borders or shadows on structural containers (except the 2B divider), pages keep tint + accent bar (3.94) + heavier label.

Recommendation: 2A with a second, non-fill cue on the current tab (accent-coloured icon is already there at 14.83; add the heavier label as in 2C), so the state does not depend on a 1.08:1 fill. 2C is the low-risk fallback. 2B if width is the priority.
