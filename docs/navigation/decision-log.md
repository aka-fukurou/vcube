# Left Navigation · Decision log and progress

Local draft (not committed). Moves into the project documentation framework (`docs/handoff.md` and a Figma review gate) once GitHub changes are approved.

| Date | Phase | Decision / event | Status |
| --- | --- | --- | --- |
| 6 Dec 2026 | 1 | Discovery, legacy audit and requirements REQ-1–REQ-19 | **Approved** by Tony |
| 6 Dec 2026 | 1 | Legacy navigation = VCube (3 Tiers) `2430:1922` + POC “Genova Nav” | Assumed (Q1 open) |
| 6 Dec 2026 | 1 | Global Dashboard, Internal Exchange, External Exchange stay distinct | Carried forward from the brief |
| 6 Dec 2026 | 2 | Exploration page `_Exploration / Left Navigation` (`701:45`) created; no production changes | Done |
| 6 Dec 2026 | 2 | D1–D9 (see phase-2-ia-interaction.md), recommendation Concept A | Waiting for Gate 2 |
| 6 Dec 2026 | 2 | Gate 2: user chose **B1 (rail + contextual pages panel)** over recommended Concept A | **Approved** by Tony |
| 6 Dec 2026 | 3 | Three visual directions + comparison built in `713:2131` (see phase-3-visual-exploration.md); recommendation Direction 1 | Waiting for Gate 3 |
| 6 Dec 2026 | 3 | Gate 3 feedback: user prefers Direction 2; Revision 1 adds treatments 2A (connected tab, from user reference), 2B, 2C in `732:6094` | Waiting for Gate 3 |
| 6 Dec 2026 | 3 | Gate 3: **Direction 2A approved**; panel heading = Heading/Group 14/20 | **Approved** by Tony |
| 6 Dec 2026 | 4 | 20 `left-nav/*` Component tokens + `Label/Status strong` text style added; Rail Item, Page Item, Rail, Pages Panel, Left Navigation built in review section `743:10507`; production pages untouched | Waiting for Gate 4 |
| 7 Dec 2026 | 4 | Tweaks: page-item accent bar touches top and bottom; Powered-by lock-up scaled to 70% | Done |
| 7 Dec 2026 | 4 | Gate 4: structure and tokens approved, proceed to Phase 5 | **Approved** by Tony |
| 7 Dec 2026 | 5 | Own nav hover/pressed tokens re-pointed to `surface/subtle` and `surface/selected-hover` (Dark mode flip of ghost tokens); existing tokens untouched | Done, in review |
| 7 Dec 2026 | 5 | Page Item vertical sizing changed from FIXED to HUG so density token applies (Phase 4 claim was only partly true) | Done, in review |
| 7 Dec 2026 | 5 | Validation boards 1-4 built in `766:12059`; heuristic findings M1-M3, L1-L3 (phase-5-validation.md) | Waiting for Gate 5 |
| 7 Dec 2026 | 5 | Revision 1: pages panel docks at tablet (768-1023) like desktop, hidden by default; overlay pattern dropped. Validation 3/4 updated | **Approved** by Tony |
| 7 Dec 2026 | 5 | Gate 5: Phase 5 approved; 3 px rail accent edge added; Powered-by gets a theme-adaptive light-in-Dark component; components + Drawer Row + Menu Button promoted to Components / Navigation (IDs preserved, not published) | **Approved** by Tony |
| 7 Dec 2026 | 5 | New tokens: left-nav/rail/item/indicator, left-nav/panel/powered-by/wordmark, left-nav/panel/powered-by/wordmark-secondary. Branding / Powered by unchanged | Done |
| 7 Dec 2026 | 5 | Accent edge removed from Rail Item, Page Item and Drawer Row; M1 accepted risk | **Approved** by Tony |
| 7 Dec 2026 | 6 | Gate 5 closed. Documentation built as Extended doc `792:30793` in `_Documentation Framework` (section `792:30792`); masters stay on Components / Navigation until cleanup | Waiting for Gate 6 |
| 7 Dec 2026 | 6 | Left Navigation doc re-laid out as five horizontal chapter columns (was one long page), per Tony | Done |
| 8 Dec 2026 | Rail width | Rail width audit (rail-width-audit.md): Tony chose the **96 px rail** and accepted that Page header actions wrap below the title at 768 px. Selected-tab centring rule not adopted (width only) | **Approved** by Tony (Phase 2, Phase 3) |
| 8 Dec 2026 | Rail width | Figma: Rail Item 96 (tab 88 / 92, corners at x 84), Rail 96, Left Navigation Shown 332 / Hidden 96 / None 96; Page Template Desktop and Tablet re-pointed to the local Left Navigation set; 12 doc strings updated. Library not published | **Approved** by Tony (Phase 3) |
| 8 Dec 2026 | Rail width | Code: rail items w-24 (tab w-22, current w-23); the 12 px gap after the rail now applies only with the Pages panel shown (Figma has none for Hidden / None). Checks 582/582 | Waiting for Phase 4 approval |
| 29 Dec 2026 | Rail width | Selected Rail Item tab spans the full rail width (Figma: item paddingLeft 0, tab 96, paddingRight 0; code: `w-24`, no `pl-1` / `pr-1`). Label centred, no token change. Checks 877/877 | Done, waiting for PR review |
