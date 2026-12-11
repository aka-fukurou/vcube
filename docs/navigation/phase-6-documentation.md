# Phase 6 - Documentation (Left Navigation)

Status: waiting for Gate 6. Design specification only; not a conformance claim, no user testing.

## Figma deliverable
Page `_Documentation Framework` (`382:9047`), section `13 · Left Navigation batch (pending review)` (`792:30792`), frame `Documentation / Extended / Left Navigation` (laid out horizontally as five 1440 px chapter columns, like the Notification Center doc: 01 Overview and anatomy, 02 Configurations, 03 Appearances, 04 Specifications, 05 Behaviour, accessibility and master). Built on the Framework v1.0 Extended layout with live component instances. Modules: header, 01 Overview + 02 Anatomy, 03 Configurations + 04 Appearances (states, Pages Shown/Hidden/None, Light/Dark x VCube/Custom, density), 05 Properties and specifications (8 components, dimensions, 23 `left-nav/*` tokens with aliases), 06 Behaviour and usage, 07 Accessibility, 08 Notes and gaps, 09 Master Component (placeholder, see below).

Masters stay on `Components / Navigation` (section `782:571`) until cleanup, as for the other batches. At cleanup they move into the Master Component drop area.

## Behaviour by breakpoint (existing breakpoints 768 / 1024)
- >= 1024: rail 96 px (80 px before the 8 Dec 2026 rail-width change, see rail-width-audit.md) + docked pages panel (shown by default, hideable).
- 768-1023: same docked behaviour; panel hidden by default; docked panel leaves a 436 px workspace (768 - 96 - 224 - 12; 442 px at the old 80 px rail) (tables scroll inside their container). No overlay, scrim or Esc handling.
- < 768: rail replaced by Menu Button; modal drawer (320 px) with every destination, current domain expanded.

## Accessibility specification
Landmarks `<nav aria-label="Primary">` and `<nav aria-label="Pages">`; links with `aria-current`; disclosure and toggle buttons with `aria-expanded`/`aria-controls`; no menu or tab roles. Tab order rail > panel > workspace. Drawer: `role="dialog" aria-modal="true"`, focus trap, focus returns to Menu Button, focus moves to h1 after navigation. Focus ring 2 px inset. Role-hidden destinations are removed, not disabled.

## Known limits (carried from Phase 5)
White rail tab vs canvas 1.08:1 Light / 1.23:1 Dark (accent edge removed, accepted risk); subtle page tint; Icon Button 40 px and Compact page item 32 px vs 44 px Touch (code: max(density, 44)); drawer motion and reduced-motion not designed; landscape drawer scroll; screen readers, real devices, forced colours and users not assessed; Phase 1 open questions Q1, Q2, Q4-Q9 unanswered.

## Not done (needs approval)
Cleanup (moving masters into the doc), publishing the library, anything on GitHub (Phase 7).
