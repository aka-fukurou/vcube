# Avatar accessibility test plan (AV-053)

Status: **plan only, nothing here has been run.** It covers what automation cannot: real assistive technology, forced colors, right-to-left, text resize, reduced motion and real touch devices. Results are written into the table at the end and into the decision log (AV-053).

Scope: Avatar, Avatar Group, Avatar with user info (Avatar/Identity), Avatar Button with the account menu, the person cell in the Data Table, and the avatar in Select and Multi-select options. The page under test is the DSM page **Avatar** (`#/avatar/avatar`).

## What automation already covers

`tools/verify/avatar_checks.py` (39 checks, run by `npm run verify`) already asserts: roles, names and `aria-*` attributes in the DOM; sizes and the 44 × 44 target; focus ring computed style; Enter, Escape, arrow keys, Home and End in the account menu; layout at 375, 768 and 1440 px; no horizontal scroll; contrast pairings in all four themes. These tests read the DOM. They do not prove what a screen reader says, how a browser draws in forced colors, or how a real finger or a real font behaves. Do not repeat them by hand except where a case below says so.

## Setup

| Item | Do this |
| --- | --- |
| Build under test | Latest `main`. Locally: `npm ci`, `npm run build`, `npm run preview`, then open `http://localhost:4173/#/avatar/avatar`. Or the published DSM (see `docs/deploy.md`) at `#/avatar/avatar`. Write the commit hash in the results. |
| Themes | Run the visual cases (C, D, E, F) in all four: VCube Light, VCube Dark, Custom Light, Custom Dark (theme control in the DSM header). Screen-reader cases need one theme. |
| People | Test the cases marked P1 first. A P1 failure blocks closing AV-053. |
| Recording | Write Pass, Fail or Blocked and a one-line note in the results table. For every Fail: screenshot or recording, browser and version, assistive technology and version. |

### Environments (minimum)

| ID | Platform | Browser | Assistive technology |
| --- | --- | --- | --- |
| E1 | macOS | Safari | VoiceOver |
| E2 | Windows | Firefox | NVDA |
| E3 | Windows | Chrome or Edge | NVDA (cross-check) |
| E4 | iPhone or iPad | Safari | VoiceOver |
| E5 | Android | Chrome | TalkBack |
| E6 | Windows | Edge | Contrast themes (forced colors) |
| E7 | macOS | Safari and Firefox | none (visual and keyboard) |

JAWS is optional; add it if the customer base requires it.

## A. Screen reader (P1 on E1 and E2; P2 elsewhere)

Expected values come from the code. Wording differs by screen reader; what must hold is the **content and the role**, not the exact phrasing.

| ID | Case | Steps | Expected |
| --- | --- | --- | --- |
| A1 | Standalone avatar | Section "Content and fallback": move through the page by reading order and by graphics or images rotor. | Each avatar is announced once as an image or graphic named by the person (for example "Priya Raman"). No "User" unless the avatar has no name. Initials are not spelled out as letters. |
| A2 | Avatar beside a name | Sections "Avatar with user info" and "Person cell in a table". | The name is announced once. The avatar adds nothing (decorative, hidden). |
| A3 | AI agent | The AI example in "Avatar with user info" and the AI row in the table. | The agent is identified by the **text "AI"** next to the name. The sparkle icon is not announced. Meaning does not depend on colour or the icon. |
| A4 | Avatar Group | Section "Avatar Group". Use the group, list and rotor navigation. | One announcement per group with its label (for example "5 participants") and the group role. The "+N" chip is not read as a separate item. No member is a tab stop. |
| A5 | Avatar Button, closed | Tab to the button in the header example. | "Account menu, Priya Raman", button, menu popup, collapsed. Same name with the name visible (1440 px) and Avatar only (below 1024 px or window narrowed). |
| A6 | Avatar Button, open | Press Enter, Space or Down Arrow. | Announced as expanded. Focus moves into the menu on the first item. The reader says menu and item count. |
| A7 | Identity header | Read the open account menu with arrow keys and with virtual cursor. | Arrow keys stop on items only; the header is never a menu item. The item count excludes the header. Reading the header text with the virtual cursor is acceptable. |
| A8 | Close and return | Press Escape. | Menu closes, focus returns to the Avatar Button, announced as collapsed. |
| A9 | Select and Multi-select with avatars | "User pickers": open each and move through options. | Each option is announced by its label only, with selected state. No "image", no initials, no duplicated name. |
| A10 | Table person cell | Read a row, including the "unassigned" row. | Name read once; "AI" read for the agent; unassigned reads "—" without an avatar. Row and column headers still announced. |
| A11 | Mobile gestures (E4, E5) | Swipe through the Avatar page; double-tap the Avatar Button and a menu item. | Same names as A1 to A10. Swipe order follows the visual order. Activating the button opens the menu and moves focus into it. |

## B. Keyboard in real browsers (P1)

Run in Safari, Firefox and Chrome. No screen reader.

| ID | Case | Expected |
| --- | --- | --- |
| B1 | Tab order through the Avatar page | Only the Avatar Button, the menu items when open, the Select and Multi-select controls, and the table's own controls take focus. No avatar, group or identity block takes focus. |
| B2 | Focus ring on the Avatar Button | Visible in every state and theme, not clipped by its container, on a filled and on a plain background. |
| B3 | Account menu keys | Enter, Space and Down Arrow open. Arrow keys, Home and End move between items. Escape closes and returns focus. Tab does not trap focus. (Automated in Chromium; confirm in Safari and Firefox.) |
| B4 | Opening with the pointer, then the keyboard | Click to open, then use arrows and Escape; focus handling is the same as B3. |

## C. Forced colors (P1 on E6; P2 in Firefox)

Turn on a Windows contrast theme (for example Aquatic, Desert, Dusk, Night sky) and reload. Browser devtools can emulate `forced-colors: active` for a first look, but the Windows themes are the test.

| ID | Case | Expected |
| --- | --- | --- |
| C1 | Avatar discs | Each disc has a visible border; initials or the person icon are legible. Tints are gone, which is acceptable because they carry no meaning. |
| C2 | AI avatar and label | The text "AI" and its border are visible. The AI avatar is still recognisable as the AI one by the label. |
| C3 | Avatar Group | Members are separable (border plus the surface ring). "+N" chip is legible. |
| C4 | Avatar Button states | Focus ring visible in every state. **Expanded and Hover fills are not drawn in forced colors**: check that Expanded is still perceivable (chevron, or another cue). If not, record a Fail; the fix is a design decision. |
| C5 | Account menu | Surface edge, items, focused item and the divider under the identity header are visible. |
| C6 | Contrast themes with light backgrounds | Repeat C1 to C5 on a light contrast theme and a dark one. |

## D. Right to left (P1)

Set `dir="rtl"` on `<html>` (devtools) or use an Arabic or Hebrew language setting, then reload the Avatar page.

| ID | Case | Expected |
| --- | --- | --- |
| D1 | Avatar Group overlap and overflow chip | Members overlap consistently by 2, 4 or 6 px and the first member is on the right. The chip reads "+4" and "99+" as written, not flipped. **Found by reading the code and confirmed in Chromium, then fixed** (logical margin `-ms-*`, `dir="ltr"` on the chip; two browser checks added). Re-confirm in Safari and Firefox. |
| D2 | Avatar and name, user info, person cell | Avatar on the right, text aligned to the start (right), chevron on the left in the Avatar Button. |
| D3 | Account menu | Opens next to the button and stays on screen; item text aligned to the start; the focus order and arrow keys unchanged. |
| D4 | Mixed-direction names | A Latin name inside an RTL page and an Arabic name inside an LTR page: initials come from the first and last word and are not reversed or split. |

## E. Text size and zoom (P1)

| ID | Case | Steps | Expected |
| --- | --- | --- | --- |
| E1 | Text-only resize 200% | Browser setting: default font size 200% (Firefox "Text only" zoom, or Chrome font size "Very large" plus 200% minimum). | Names, roles, labels, the AI label and the menu remain readable; text wraps; nothing is clipped or overlaps. Initials stay inside the disc (the disc is a fixed size; record if initials are cut). |
| E2 | Browser zoom 200% and 400% at 1280 px wide | Zoom the page. | At 400% (about 320 CSS px) the page reflows without horizontal scroll, except the Data Table where its own stacked layout applies. The header example switches to Avatar only below 1024 px and the button stays at least 44 × 44 CSS px. |
| E3 | Large names | Use a 40-character name in the playground. | The user-info name wraps; the person cell wraps; the Avatar Button name does not push the chevron out of the button. |
| E4 | Spacing override | Apply the WCAG 1.4.12 text-spacing bookmarklet. | No loss of content in user info, person cell or menu. |

## F. Reduced motion (P2)

Turn on "Reduce motion" (macOS, iOS, Windows) or emulate `prefers-reduced-motion: reduce`.

| ID | Case | Expected |
| --- | --- | --- |
| F1 | Avatar Button | The only motion in this family is a 100 ms colour transition on hover, press and expanded (`transition-colors`). Confirm no movement, scale or slide; if the reduced-motion setting does not remove the transition, record it as a low-severity finding (colour change only). |
| F2 | Image loading | Switching from the initials to the image does not fade, slide or flash. |
| F3 | Account menu | Opening and closing does not slide or scale. |

## G. Touch and pointer (P1 on one phone and one tablet)

| ID | Case | Expected |
| --- | --- | --- |
| G1 | Avatar Button target | With a coarse pointer the target is at least 44 × 44 CSS px at both layouts and does not overlap the Notification Button's target. |
| G2 | Tap behaviour | One tap opens the menu; tapping outside closes it; no stuck hover or focus ring after the tap. |
| G3 | Menu items | Items meet the touch floor (`input/target/min-size`, 44 px when any pointer is coarse) and the menu stays reachable if the viewport is short. |
| G4 | Pinch zoom | Page zoom is not blocked. |

## H. Colour and contrast, by eye (P2)

Automation measures the contrast pairs. These cases check the human side.

| ID | Case | Expected |
| --- | --- | --- |
| H1 | Dark and Custom appearances | Initials, the AI label and the focus ring are comfortably legible on a real screen in a bright room and in a dark room. |
| H2 | Colour-vision simulation | With protanopia and deuteranopia emulation, the group is still readable. Meaning is never carried by tint, so any confusion between tints is not a failure; confusion of the AI label or Expanded is. |
| H3 | Neutral disc | The neutral disc is 1.18:1 against its surface in Light (accepted at Gate 5, because initials or the icon carry identity). Tester notes whether a real user could miss the avatar's edge. If yes, record it for design review; do not change it here. |

## Exit criteria

AV-053 can close when:

1. Every P1 case passes in E1 (VoiceOver and Safari), E2 (NVDA and Firefox) and E6 (Windows contrast themes), and on one phone and one tablet for the touch cases.
2. Every Fail is logged with severity and either fixed or explicitly accepted by Tony in the decision log.
3. The results table below is filled in and linked from the decision log.

Findings that need a design change (for example the Expanded cue in forced colors, or the neutral disc edge) go to Tony as a decision. Findings that are code bugs (for example the group overlap in RTL) go on a feature branch with a pull request like any other change.

## Severity

| Level | Meaning |
| --- | --- |
| Blocker | A task cannot be done with the assistive technology (for example the menu cannot be opened or left). |
| Major | The task can be done, but information is wrong, missing or repeated (for example a name read twice, a missing state). |
| Minor | A cosmetic or low-impact difference (for example a transition that ignores reduced motion). |

## Results

Build tested (commit): _____  Date: _____  Tester: _____

| ID | Environment | Pass, Fail or Blocked | Severity | Note and evidence |
| --- | --- | --- | --- | --- |
| A1 |  |  |  |  |
| A2 |  |  |  |  |
| A3 |  |  |  |  |
| A4 |  |  |  |  |
| A5 |  |  |  |  |
| A6 |  |  |  |  |
| A7 |  |  |  |  |
| A8 |  |  |  |  |
| A9 |  |  |  |  |
| A10 |  |  |  |  |
| A11 |  |  |  |  |
| B1 to B4 |  |  |  |  |
| C1 to C6 |  |  |  |  |
| D1 to D4 |  |  |  |  |
| E1 to E4 |  |  |  |  |
| F1 to F3 |  |  |  |  |
| G1 to G4 |  |  |  |  |
| H1 to H3 |  |  |  |  |
