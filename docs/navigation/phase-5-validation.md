# Phase 5 - Validation (Direction 2A)

Status: **Approved at Gate 5 (7 Dec 2026)**. Everything is a heuristic design-team review. It is not user testing and not a WCAG conformance claim.

Figma: page `_Exploration / Left Navigation` (`701:45`), section `766:12059`. Nothing on production pages.

| Board | Node | Covers |
| --- | --- | --- |
| Validation 1 | `766:12060` | Light/Dark x VCube/Custom brand matrix, measured contrast captions |
| Validation 2 | `769:13640` | Comfortable/Compact/Spacious, Pointer/Touch |
| Validation 3 | `770:14695` | Tablet 768 docked (hidden default / shown), mobile 375 header + drawer |
| Validation 4 | `773:15316` | Landmarks, keyboard map, focus management, targets, motion, findings |

## Findings
| ID | Severity | Finding | Recommendation |
| --- | --- | --- | --- |
| M1 | Medium | White rail tab vs canvas is 1.08:1 (Light), 1.23:1 (Dark). State carried by shape, icon colour, label weight | Optional 3 px accent edge on the tab (decision at Gate 5) |
| M2 | Medium | Powered-by wordmark nearly invisible in Dark | White plate (Logo Container precedent) or light variant |
| M3 | Medium | Touch asks 44 px; Compact page item is 32 px, Icon Button is 40 px | Code: `max(density height, input target)`; add 44 px Touch Icon Button |
| L1 | Low | Drawer motion and reduced-motion not specified | Specify <= 200 ms, none under prefers-reduced-motion |
| L2 | Low | Landscape phones (< 480 px high) need the drawer to scroll | Scrollable drawer body, Settings pinned only when height allows |
| L3 | Low | Drawer rows and Menu button are exploration shapes, not components | Promote after Gate 5 |

Fixes made during Phase 5: Dark hover/pressed tokens, Page Item HUG sizing, scrim opacity on overlay frames.

Custom brand (#4e9420 accent): indicator vs current bg 3.53:1, focus ring vs canvas 3.50:1 (both >= 3:1).

## Revision 1 (tablet)
Per Tony, the pages panel docks at 768-1023 exactly like desktop (no overlay, scrim or Esc handling). Default hidden below 1024, shown at 1024+; state persists across routes. Docked-shown workspace is 442 px (768 - 80 - 224 - 12), so wide tables scroll inside their container (verify in code). Only the mobile drawer is modal.

## Not assessed
Screen readers, real devices, real users, forced-colours rendering. Needs code and testing in Phase 7.

## Open from Phase 1
Q1, Q2, Q4-Q9 remain unanswered.

## Gate 5 decisions and what was done
| Decision | Result |
| --- | --- |
| Phase 5 | Approved |
| M1 accent edge | 3 px edge added to the 4 Current=True Rail Item variants (clipped to the tab radius). New token `left-nav/rail/item/indicator` aliases the same semantic as the page indicator |
| M2 Powered-by in Dark | New `Left Navigation/Powered by` (`777:2815`), cloned from Branding / Powered by `151:8073` (untouched). Wordmark follows `left-nav/panel/powered-by/wordmark` (`color/brand/strong`) and `left-nav/panel/powered-by/wordmark-secondary` (`color/text/secondary`): navy in Light, light in Dark. Cube artwork unchanged. Pages Panel and drawer now use it |
| Promotion | Moved (IDs preserved) to `Components / Navigation` (`262:88`), section `Left Navigation` (`782:571`): Rail Item `743:10564`, Page Item `743:10617`, Rail `749:10802`, Pages Panel `749:10803`, Left Navigation `749:11114`, Powered by `777:2815`, plus new Drawer Row `781:15357` (8 variants, 48 px) and Menu Button `781:15430` (4 states, 44 px, swappable icon so it also serves as the drawer Close) |

Not yet done: Validation 3 frames still show exploration shapes for the Menu/Close buttons and drawer destination rows; Touch variants of Icon Button (M3) and drawer motion (L1) remain open. The library has not been published and nothing is committed to GitHub.

## Revision 2 (accent edge removed)
Per Tony, the 3 px accent edge was removed from the Rail Item current tab and from the selected Page Item (and the matching Drawer Row, which was cloned from Page Item). Current state is now: rail = white tab + dark icon + heavier label; page/drawer row = tint + heavier label. M1 is an accepted risk. The page current tint is subtle against the white panel, so check it in user or assistive testing. Tokens `left-nav/rail/item/indicator` and `left-nav/panel/item/indicator` are now unused and are kept until you say to delete them.
