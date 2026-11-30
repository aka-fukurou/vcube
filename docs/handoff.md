# VCube V2 handoff

Status as of **30 Nov 2026**, written for whoever picks up implementation in Claude Code. Read `CLAUDE.md` first.

## Current milestone

**M1 — Foundations (Figma + code) — built, waiting for Tony's review.**

Nothing beyond foundations and one Button is approved to build. The next implementation step starts only after Tony signs off on the review items below.

### DSM publishing and responsive layout, 30 Nov 2026

- The DSM now has a responsive layout (left sidebar from 1024px; below that a compact header, a Menu button that opens a full-screen section menu, and Brand/Appearance always in the header) and a GitHub Actions workflow that builds, tests and browser-verifies it on every PR and deploys it to GitHub Pages from `main`. See [deploy.md](deploy.md).
- **Not live yet.** The workflow only exists on this branch, so the first deployment happens when it reaches `main` (merge #1, #2, then this PR, in that order), and only after **Settings → Pages → Source: GitHub Actions** is set. Whether the private repository can publish Pages depends on the plan; the fallback is a public `aka-fukurou/vcube-dsm` repository holding only the built site, which needs Tony's approval.
- The "Provisional" badge now reads "pending DSM review": the ramps and page titles were approved in Figma on 30 Nov, and what remains is Tony's review of the synced themes in the DSM.

### Synced to code, 30 Nov 2026

The approved 30 Nov Figma revision is now in the token JSON, the generated CSS/Tailwind, the DSM and the verification suite. Figma was re-read first, read-only, and matched the spec exactly. Nodes and baseline are in [figma-sync.md](figma-sync.md#last-sync).

- **Typography:**
  - `Title/Page`: Inter Bold 700, 36/47. `Title/Page Compact`: Inter Semi Bold 600, 24/32 (the old `Title/Page` 24/32, renamed). The old 20/28 `Title/Page compact` is gone.
  - New primitives `font.size.36`, `font.line-height.47`, `font.weight.700`.
  - Choosing between the titles is a layout/density decision, not a breakpoint. The DSM page header uses `Title/Page`; the in-context specimen shows `Title/Page` in a 1200px frame and `Title/Page Compact` in a 360px frame.
  - All other text styles in Figma equal the code scale (checked for size, line height, weight, family). No other typography differences.
- **Palette:** 52 of the 55 ramp values changed in code (three were already equal). Anchors verified in Figma and code: neutral 500 `#7189A7`, blue 600 `#0258D5` (500 `#1574FE` and 900 `#00255B` kept), green 400 `#0D813E`, amber 400 `#FBC02D`, red 700 `#BE230F`.
- **Semantic:** only Dark mode `color/status/success/border` and `color/feedback/success/border` changed, from `green/400` to `green/300`. They still meet 3:1 (5.75:1 on surface, 6.98:1 on their background) in VCube Dark and Custom Dark; Light is unchanged.
- **Checks:** `npm run figma:checksum` gives 230 / `0x7701c773`, equal to Figma. The VCube Dark primary button background is now `#9BC2FF` (blue/300) in the trace test.
- **Still pending design review (unchanged from before):** green and red are dark at their anchors, so Light success text uses `green/800` and icons `green/600`. A possible refinement is to use `green/600` for text and `green/400` for borders and icons in Light. Not done and not approved.
- **Review specimens** on the `_Foundations QA` page:
  - [Primitive ramps](https://www.figma.com/design/1OLnZ429JTxcZNLf3Ch1U9/VCube-Design-System?node-id=23-45) (`23:45`)
  - [Page titles](https://www.figma.com/design/1OLnZ429JTxcZNLf3Ch1U9/VCube-Design-System?node-id=24-45) (`24:45`)

## What was actually completed

### Figma: [VCube Design System V2](https://www.figma.com/design/1OLnZ429JTxcZNLf3Ch1U9/VCube-Design-System?node-id=3-107)

- **Variables (230):** Primitives 138, Brand 11 (modes VCube and Custom), Semantic 76 (modes Light and Dark), Component 5. Each has scopes and `var(--vc-…)` web code syntax. Primitives and Brand are hidden from publishing.
- **Styles:** 12 text styles and 3 effect styles (Elevation/Overlay, Elevation/Modal, Focus/Ring).
- **Foundations page sections:** Token architecture (with the primary-button trace through all four combinations), Color, Typography, Spacing & shape.
- **Foundations QA page:** specimens in all four brand × appearance combinations, plus a verification-results section.
- **Custom test brand switched from magenta to forest green** at Tony's request. The magenta ramp stays in Primitives, unused.
- **Not done in Figma:** no components, the library isn't published. Tabular figures are on in the three `Data/*` text styles (set by Tony on 30 Nov, verified through the API: `TNUM` is on for all layers using them).

Node IDs and collection IDs are in [figma-sync.md](figma-sync.md).

### GitHub: `aka-fukurou/vcube`

- **[PR #1](https://github.com/aka-fukurou/vcube/pull/1) `feat/foundations-tokens-dsm`** contains:
  - the npm workspace
  - `@vcube/ui`: DTCG token JSON, `build-tokens.mjs` (validation, CSS, Tailwind v4 utilities, manifest), `ThemeScope`/`applyTheme`, and `Button` (primary only)
  - the DSM at `apps/dsm`, with pages Overview, Colors, Typography, Spacing & shape, Themes, and Button
- **License fix on PR #1:** after main's LICENSE became proprietary, the package files were changed from MIT to `UNLICENSED`.
- **This branch, `docs/claude-code-handoff`, stacked on PR #1:**
  - `CLAUDE.md` and these docs
  - provisional status labels in every token file
  - `npm run figma:checksum`, a contrast test, and the browser suite moved from scratch into `tools/verify/`

### Verification at handoff

| Check | Result | How |
| --- | --- | --- |
| Figma ↔ JSON parity | Matched at 230 variables, `0x7701c773`, after the 30 Nov sync | `npm run figma:checksum` + snippet in figma-sync.md |
| Unit tests | 7/7 | `npm test`: tier rules, brand anchors, button trace ×4, bypass rejection, meaning hues not from brand, mapping rules, WCAG contrast of 37 pairings ×4 |
| Browser suite | 129/129 on the production build, also served under a `/vcube/` subpath (30 Nov) | `npm run verify`: all 183 color tokens ×4 combos, Button states, keyboard, focus ring, nested scopes, 375/768/1440 px, console |
| Visual review | Screenshots reviewed by Claude | Not a substitute for Tony's review |
| **Not verified** | — | Screen reader output, Windows forced-colors mode, Safari/Firefox, real dashboard data density |

## Approved by Tony

- Rebuild VCube V2 **first**, then redesign the flows in a separate Figma file, **VantageCube Dashboard V2**. The V1 files stay untouched as the baseline. VCube (3 Tiers) is the reference and migration source.
- `aka-fukurou/vcube` is the V2 code repository. Fukurou is separate.
- Stack: React + TypeScript, Tailwind CSS, Vite. The DSM is a static HTML site rendering the shipped components.
- Scaffold on a feature branch with values labeled provisional. Keep the preview local for this milestone.
- The custom test brand is forest green. Keep the magenta ramp for now.
- Keep license and visibility as they are. Tony has since changed LICENSE on main to proprietary himself, and the repo is private.
- **30 Nov 2026:** all V2 font sizes are approved, with the page titles changed to `Title/Page` Bold 36/47 and `Title/Page Compact` Semi Bold 24/32. The palette revision, the green-400 anchor and the page-title specimen were approved the same day.

## Waiting for Tony's review

1. **Figma foundations:** the revised ramps and page titles were approved on 30 Nov and are now synced. The four themes still need Tony's review in the DSM (including the new Page titles comparison), so token values stay provisional until then.
2. **PR #1:** the DSM and the primary Button, the first interactive component.
3. **Dark-mode primary button:** a light fill (brand/300) with dark text, rather than a saturated fill with white text. This was chosen to meet contrast; it needs a design call.
4. **Info status color:** it uses the blue primitive ramp, the same hue family as the VCube brand, although it doesn't alias the brand slot. Decide whether it needs a distinct hue so it isn't confused with actions.
5. **Radius:** 6px controls and 8px containers.
6. **Shortfall token:** whether to add an inventory token for demand at risk, separate from plain demand.
7. **License and ownership** of the design system with the founder (copyright holder named in LICENSE: Aka-fukurou).

## Open product rules (they affect components, not tokens)

These came out of the audit and remain unanswered. They decide component states and copy, so raise them before building the related component.

- Transfers that exceed need or availability. Can a transfer be partial or split?
- Who approves an exchange, and whether an internal transfer needs approval.
- The data freshness threshold at which a recommendation is marked stale.
- What the AI match "confidence" actually measures.
- Unit-of-measure mismatches between facilities.
- Reasons for "not a match", and snooze durations.
- Whether to confirm in the side panel or in a dialog.
- What "Contingent" means.
- Whether the external-exchange frames in the POC are rules or demo content.
- **On hand vs available for exchange:** these are different numbers and must never be shown as one.

## Next implementation step (after approval)

1. Apply Tony's review changes **in Figma first**. Then update the token JSON, run `npm run tokens`, `npm test`, and `npm run figma:checksum`, and compare with Figma. Update the baseline hash in figma-sync.md.
2. Merge PR #1, then retarget this branch to `main`.
3. Build **library 0.1** in Figma and code together, one component per PR, each with a DSM page and browser checks. Proposed order, driven by the first dashboard flow:
   1. Status label + Inventory tag (meaning tokens, word + icon)
   2. Quantity input (units, on hand vs available)
   3. Data table row and cells (tabular data styles)
   4. Key-value list
   5. Side panel
   6. Inline message
   7. Select
   8. Dialog
   9. Toast
4. Then **M3:** a readiness check of the library against the dashboard flow. Then **M4:** redesign the **internal exchange flow** in VantageCube Dashboard V2.

The proposed dashboard structure (one overview plus two work queues, excess and demand) is a **hypothesis**, not an approved decision.

## Reference material

These are claude.ai artifacts and may not open from Claude Code. Their key decisions are summarized above.

- **Audit:** <https://claude.ai/artifact/CmRwcXM2xAcQ5Mgnt7yD9t>. A read-only audit of the V1 dashboard and VCube (3 Tiers). Its open product questions are listed above. Correction: the internal exchange flow **does exist** on the Demo Prototype page. The audit's first version wrongly called it missing.
- **Redesign plan:** <https://claude.ai/artifact/BFq5CzhgKUAXbMsRLwKdLn>. It sets the sequence used here: M1 foundations, then library 0.1 components, then the M3 readiness check, then the M4 internal exchange flow. Check the plan itself for anything later.
- **POC / Demo Prototype (V1, approved POC screens):** Figma file `8kRuNpGe0edHYc5r4LuRVF`. Internal flow frames: `474-10653`, `579-29201`, `1267-45305`, `495-12834`, `788-23726`, `502-14975`, `730-21366`.
- **VCube (3 Tiers), V1 reference:** Figma file `LRmnFAzcPc08cMReeRguMf`.

## Superseded scratch work

The Figma build used a few one-time scripts that weren't committed: variable creation, a records-to-DTCG conversion, and a palette selection script. Their output is the committed token JSON and the Figma file. The two reusable parts are now in the repo:

- the contrast rules, as a test in `packages/ui/scripts/build-tokens.test.mjs`
- the browser suite, in `tools/verify/`

Don't recreate the scratch scripts. Change values in Figma and mirror them in the JSON.
