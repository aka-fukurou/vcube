# Density & Responsive: audit and architecture proposal

**Status:** approved as recommended on 1 Dec 2026 (D1–D7 below); the pilot is implemented (see [handoff.md](handoff.md#density--responsive-pilot-1-dec-2026)). Values remain provisional. D6 resolved: the file accepted edits from this account. Sections 1–3 are the original audit and proposal, kept as written.

Scope: the V2 Figma file ([VCube Design System](https://www.figma.com/design/1OLnZ429JTxcZNLf3Ch1U9/VCube-Design-System), read-only through the Plugin API on 1 Dec 2026) and the code on `claude/eloquent-wright-smezam` (PR #4, tip `8b59ee3`), which this branch is stacked on.

---

## 1. Audit findings

### 1.1 Where the work lives

| Item | Finding |
| --- | --- |
| `main` | Only `README.md` and `LICENSE`. All V2 work is in the unmerged stack PR #1 → #2 → #4 (and #3 for subagents). |
| This branch | Stacked on PR #4, with `main` merged in (LICENSE only). It does not touch any file the stack owns, apart from this new doc. |
| DSM hosting | GitHub Pages workflow `.github/workflows/dsm.yml` exists on PR #4 only. **Not deployed**: nothing reaches `main` yet. I left hosting untouched. |
| Subagents | PR #3 defines `vcube-foundations`, `vcube-components-dsm`, `vcube-accessibility-parity`. Not on this branch's base. Section 6 maps the roles in this request to them. |

### 1.2 Figma (read 1 Dec 2026)

| Area | Finding |
| --- | --- |
| Parity | 357 variables, checksum `0x79cc39f7`. **Equal to the committed JSON** (the 1 Dec baseline). No drift. |
| Collections | `Primitives` (Value, 138), `Brand` (VCube, Custom; 11, hidden), `Semantic` (Light, Dark; 80), `Component` (Value, 128). **No density, responsive or input collection.** |
| Modes and plan | Brand and Semantic already use 2 modes, so the file is on a paid plan. Your account has a **Full seat only on "Fukurou Team" (Pro)** and View seats on both VantageCube teams. If the file belongs to a VantageCube team, I can't write to it. This needs checking (decision D6). Pro allows up to 10 modes per collection, enough for what follows. |
| Spacing scale | `space/0,1,2,3,4,5,6,8,10,12,16` = 0–64 px on a 4 px grid, scope `GAP`, code syntax `var(--vc-space-*)`. No 28, 44 or 56 px step. |
| Sizing | No primitive size scale. Heights live as **raw px component tokens** (approved allowance): `button/size/{small,medium,large}/min-height` 32/40/48, `text-field/size/{small,medium}/height` 40/48, `select/size/*` 40/48, `select-option/min-height` 44, `checkbox|radio/size/target` 32, `action-menu/trigger/size` 40, `logo-container/link/min-size` 44. |
| Bindings: Button (45 variants) | Every padding, gap and min-height is bound. **But padding and gap bind directly to primitives** (`space/3,4,5` horizontal, `space/1,2,3` vertical, gap `space/1`). Density can't change a primitive, so these must be rebound. |
| Bindings: Forms | Text Field, Select, Multi-select, Checkbox, Radio, Radio Group: all bound, same pattern (primitive `space/*` for padding and gap; component token for height). Field heights are bound to **`height`, not `minHeight`**, so a wrapped value or 200% text clips. |
| Bindings: Icon Button (10 variants) | **Nothing bound.** 40 px is hardcoded. |
| Bindings: Text Button | `minWidth = 44` hardcoded (15 variants). |
| Grids and breakpoints | **No layout grid styles. No frame uses a layout grid.** No breakpoint variables. |
| Card, Data Table | **Neither exists in Figma**, nor in code. (V1 `VCube (3 Tiers)` has 4 single-mode collections and no density modes either.) |
| Known open Figma issue | The Focus/Ring white gap fails 3:1 in both dark themes. Decided 1 Dec: bind the gap to `color/surface/default`. Not yet applied. It doesn't block density, because the focus ring is density-invariant. |

### 1.3 Code

| Area | Finding |
| --- | --- |
| Token pipeline | `build-tokens.mjs`: DTCG JSON → validated tiers → `tokens.css`, Tailwind v4 utilities, manifest. Modes are brand × appearance only (4 combinations). |
| Scoping | Attributes `data-vc-brand` and `data-vc-appearance`. The component tier is **re-declared on every scope selector** (`:where(:root), [data-vc-brand], [data-vc-appearance]`) so that aliases re-resolve inside nested scopes. Density needs exactly the same treatment, so the pattern can be reused as is. |
| Portals | Action Menu, Select and Multi-select copy `data-vc-brand` and `data-vc-appearance` from the nearest scope onto the portaled surface. **They would lose density**, so the code that copies the scope must carry the density attribute too. |
| Component spacing | Components use Tailwind space utilities that map to primitives (`px-3`, `py-2`, `gap-1`, `p-6`), plus `min-h-11` (44) on menu items. These are hardcoded relative to density. |
| Field height | Text Field uses fixed `h-[var(--vc-text-field-size-*-height)]`, not a minimum height. Same clipping risk as Figma. |
| Breakpoints | Only in the DSM shell: Tailwind defaults, `lg` = 1024 (sidebar), `sm` = 640 (padding). Page titles switch at 768. No grid tokens, no container queries in the library. |
| Preferences | Theme is kept by the DSM's `useTheme`. There is no app-level settings system. The dashboard isn't built yet. |
| Tests | `npm test` (tier rules, contrast ×4 themes), Python Playwright suite `tools/verify` (DSM, components, 375/768/1440 px). These can be extended, so no new test infrastructure is needed. |

### 1.4 Gap analysis

| # | Existing | Problem / opportunity | Recommended change | Affected | Risk | A11y impact | Migration |
| --- | --- | --- | --- | --- | --- | --- | --- |
| G1 | Padding and gap bound to primitive `space/*` | Density can't vary a primitive | New `Density` collection; rebind component padding and gap to density or component tokens | Button, Text Button, Text Field, Select, Multi-select, Checkbox, Radio, Radio Group, Action Menu | Medium (many bindings, 200+ variants) | Neutral | Comfortable values equal today's, so rebinding causes no visual change |
| G2 | Heights are raw px component tokens | Can't change per density | Component height tokens alias density tokens instead (`dimension` alias of semantic is allowed by the tier rule) | `button/size/*`, `text-field/size/*`, `select/size/*`, `select-option/min-height`, `action-menu/trigger/size` | Low | Positive (central touch floor) | Same values at Comfortable |
| G3 | Field height bound as fixed `height` | Clips wrapped and resized text (WCAG 1.4.4, 1.4.12) | Bind `minHeight`; code uses `min-h-` | Text Field, Select, Multi-select | Low | **Fixes a risk** | Visual change only on overflow |
| G4 | Icon Button unbound, Text Button `minWidth 44` raw | Not tokenized | Bind to component tokens | Icon Button, Text Button | Low | Neutral | None |
| G5 | No grid, breakpoint or margin tokens | Responsive can't be expressed or synced | New `Responsive` collection plus Figma layout grids bound to it; code breakpoints at 768 and 1024 | App shell, DSM, future layouts | Low | Reflow support | DSM already uses 1024; replace its 640 `sm:` padding with a token |
| G6 | No touch-target safeguard token | Compact on touch could drop below 44 | `target/min-size` (24 pointer, 44 touch) with `max()` floor in code | All interactive controls | Medium (see D2) | **Required** | None at Comfortable on desktop |
| G7 | Portals copy only brand and appearance | Menus would render at the wrong density | Copy `data-vc-density` too, through one shared helper | Action Menu, Select, Multi-select | Low | Neutral | None |
| G8 | Handoff says page-title choice is "a layout/density decision" | Conflicts with "density doesn't change typography" | Make it a **responsive** rule: `Title/Page Compact` in Mobile, `Title/Page` from Tablet | Page header | Low | Neutral | DSM already switches at 768 |
| G9 | Card and Data Table don't exist | The pilot asks for them | New components, Figma first (D1) | — | **High** (new design) | — | New, so nothing to migrate |
| G10 | Size names disagree across families: Text Field "medium" is 48, Button "medium" is 40 | Density ladders must map consistently | Keep public names; map each family's sizes onto one shared control ladder (§3.2) | Text Field, Select, Multi-select | Low | Neutral | None (names unchanged) |

---

## 2. Architecture

### 2.1 Dimensions and how each is set

| Dimension | Modes | Figma | Code | Set by |
| --- | --- | --- | --- | --- |
| Brand (existing) | VCube, Custom | `Brand` collection | `data-vc-brand` | Customer |
| Appearance (existing) | Light, Dark | `Semantic` collection | `data-vc-appearance` | User or system |
| **Density** (new) | Compact, **Comfortable** (default), Spacious | new `Density` collection | `data-vc-density` | User, then org default, then Comfortable |
| **Responsive** (new) | Mobile, Tablet, Desktop | new `Responsive` collection (set **manually** on frames) | media queries at 768 and 1024, container queries for components | Viewport or container width, never the user |
| **Input** (new, small) | Pointer, Touch | new `Input` collection (1 variable) | `@media (any-pointer: coarse)` | Device |

Modes are independent; there are no combined modes. Responsive never sets density. Input is separate from Responsive because desktops can be touch devices and tablets can have keyboards.

### 2.2 Tier placement

```
Primitives  space/*, + new size/* (24, 28, 32, 40, 44, 48, 56, 64)
   │
   ├─ Brand / Semantic (unchanged)
   ├─ Density   (semantic tier; aliases space/* and size/* only)
   ├─ Responsive (semantic tier; aliases space/* and size/*; plus FLOAT column counts)
   └─ Input     (semantic tier; target/min-size → size/24 | size/44)
        │
Component   button/size/medium/min-height → {density.control.height.md} …
```

* **New primitives `size/*`** are additive (8 values). Semantic tokens must alias primitives (a standing rule), and 28, 44 and 56 aren't on the space scale. The alternative, raw px in semantic tokens, would break the tier rule.
* The tier validator gains `density`, `responsive` and `input` as semantic sources. No rule change for components: they already may alias semantic tokens.
* **Code output:** one block per mode, using the same pattern as the theme blocks:
  ```css
  :where(:root), [data-vc-density="comfortable"] { --vc-density-control-height-md: 2.5rem; … }
  [data-vc-density="compact"]  { … }
  [data-vc-density="spacious"] { … }
  /* the component tier is re-declared on [data-vc-density] as well, so aliases re-resolve in nested scopes */
  ```
  Values are generated from JSON, never hand-written. Rem conversion follows the existing `REM` rule.
* **Figma checksum:** the new collections are hashed automatically in Figma. `figma-checksum.mjs` must read the new JSON files too.

### 2.3 Naming (existing convention, dot = slash)

`density/control/height/{sm,md,lg}`, `density/control/padding-x/{sm,md,lg}`, `density/control/padding-y/{sm,md,lg}`, `density/table/row/min-height`, `density/menu/item/min-height`, `density/list/item/min-height`, `density/card/padding`, `density/card/gap`, `density/form/gap`, `density/form/label-gap`, `density/layout/component-gap`, `density/layout/section-gap`.
`responsive/grid/columns`, `responsive/grid/margin`, `responsive/grid/gutter`, `responsive/container/max-width`. `input/target/min-size`.

The request's `height/default` and `height/large` become `md` and `lg`, because Size needs three steps (see 3.2).

---

## 3. Token values (proposed)

Principle: **Comfortable = today's values**, so rebinding is a no-op for everything already approved. Deviations from the requested starting table are marked ★.

### 3.1 Density

| Token | Compact | Comfortable | Spacious | Notes |
| --- | ---: | ---: | ---: | --- |
| control/height/sm ★ | 28 | 32 | 40 | added third step for Size Small |
| control/height/md | 32 | 40 | 48 | = request "default" |
| control/height/lg | 40 | 48 | 56 | = request "large" |
| control/padding-x/sm ★ | 8 | 12 | 16 | today: Button S 12 |
| control/padding-x/md | 12 | 16 | 20 | today: Button M 16 |
| control/padding-x/lg ★ | 16 | 20 | 24 | today: Button L 20 |
| control/padding-y/{sm,md,lg} ★ | 4/4/8 | 4/8/12 | 8/12/16 | min-height governs single-line; padding governs wrapped text |
| table/row/min-height | 32 | 48 | 64 | |
| menu/item/min-height ★ | 32 | **44** | 48 | today Action Menu and select options are 44; 40 would be a regression |
| list/item/min-height | 32 | 48 | 64 | |
| card/padding | 12 | 16 | 24 | |
| card/gap | 8 | 12 | 16 | |
| form/gap | 8 | 16 | 24 | |
| form/label-gap ★ | 4 | **4** | 8 | Figma Text Field label gap appears to be `space/1` (4); I'll confirm per frame before binding |
| layout/component-gap | 8 | 12 | 16 | |
| layout/section-gap | 16 | 24 | 32 | |

All of these map to existing `space/*` primitives except heights 28, 44 and 56, which need the new `size/*` primitives.

### 3.2 Size × density (precedence)

Size is intent; density is context. Each family maps its public sizes onto the shared ladder:

| Family | Size → ladder step |
| --- | --- |
| Button, Text Button | small → sm, medium → md, large → lg |
| Text Field, Select, Multi-select | small → md, medium → lg (names unchanged; documented) |
| Icon Button, Action Menu trigger | → md |

So a Large button in Compact (40) is still larger than a Small one (28). **Precedence**, highest first:

1. **Accessibility floor** (`input/target/min-size`, never overridable)
2. Explicit component Size (relative step)
3. Density (sets the ladder)
4. Responsive (layout only; never changes control size)

**Density-invariant:** typography, icons (20 px), border widths, radii, focus ring, checkbox and radio box (18) and target (32), status labels, the Logo Container (header 64, link ≥ 44, artwork limits; never compressed), avatars and decorative elements, overlay widths (`action-menu/surface/width`, list max-heights).

### 3.3 Responsive

| Mode | Viewport | Columns | Margin | Gutter | Container max |
| --- | --- | ---: | ---: | ---: | ---: |
| Mobile | < 768 | 4 | 16 | 16 | fluid |
| Tablet | 768–1023 | 8 | 24 | 24 | fluid |
| Desktop | ≥ 1024 | 12 | 32 | 24 | 1440 (proposed) |

The breakpoints equal Tailwind's `md` and `lg` defaults and the DSM's existing 1024 switch, so no new breakpoint system is needed. In code they are emitted to `@theme` as `--breakpoint-*`, so they come from tokens; CSS can't use `var()` inside a media query. Components use **container queries** (table → stacked list, toolbar overflow), so they adapt to their container rather than the viewport. In Figma, designers set the mode on a frame by hand; layout grids bind `count`, `gutterSize` and `offset` to the variables. This is documented as **manual**, not as viewport detection.

### 3.4 Touch floor

`input/target/min-size`: Pointer 24, Touch 44. Code: `min-height: max(var(--vc-button-size-md-min-height), var(--vc-input-target-min-size))`, switched by `@media (any-pointer: coarse)` (hybrid devices count as touch). So Compact on a touch device gets 44 px controls while keeping Compact gaps and padding. Primary touch actions may use Size Large (48 or more).

**Figma limitation:** variables have no `max()`. So in Touch mode a Compact control can't grow by itself in Figma; see D2.

---

## 4. Implementation plan

**Prerequisites:** a named Figma version (`figma.saveVersionHistoryAsync`) before any write; work on this branch; no deletions; existing variants, properties and instances kept.

1. **Tokens (Figma, then JSON):** `size/*` primitives; the `Density`, `Responsive` and `Input` collections with scopes and `var(--vc-…)` code syntax; re-point the existing component height tokens to aliases. Checksum both sides.
2. **Pipeline:** density, responsive and input blocks in `build-tokens.mjs`; validator; checksum script; `@theme` breakpoints; tests (Comfortable equals the 1 Dec values, so there is zero diff in resolved Comfortable CSS).
3. **Scope API:** `DensityScope` and `applyDensity()`, mirroring `ThemeScope` and `applyTheme`; a shared `copyScope()` used by the three portals. Preference order: explicit user preference (stored in `localStorage` in the DSM; the dashboard should store it in its settings, which don't exist yet) → org default (an attribute on the app root) → Comfortable.
4. **Pilot:** Button, Text Field, Card, Data Table in Figma (rebinding, plus new components for Card and Table, per D1), then code, then a DSM page. Validate 3 densities × 3 responsive modes × 4 themes × pointer/touch.
5. **Rollout** to the remaining components (priority order from the brief; components that don't exist yet are created only with approval).
6. **Figma `Foundations / Density & Responsive` section** with the 9-combination matrix, dashboard, table, form, card and menu demos, all built from instances.
7. **DSM `Density & Responsive` page**, migration notes, changelog. Hosting unchanged.

**Verification:** existing `npm test` plus Playwright suite, extended with: resolved token values per density; computed min-height ≥ 24, and ≥ 44 under `hasTouch`/coarse emulation; nested scope and portal inheritance; 320 px reflow; 200% zoom; the WCAG text-spacing bookmarklet; no clipped focus rings. **Needs a person:** screen readers, forced colors, Safari and Firefox, real touch hardware.

**Risks:** the Figma write seat (D6); rebinding 200+ variants by script (mitigated by the version snapshot and per-component batches); Card and Table design time; the stacked unmerged PRs (#1, #2, #4), since this work stacks on them and must be merged after.

**References:** Fiori (cozy/compact with touch as the deciding factor), Carbon (row heights 24 to 64 px, 48 default; the 2x grid), Material (48 dp targets), WCAG 2.2 (2.5.8 Target Size Minimum: 24 px; 1.4.4, 1.4.10, 1.4.12; 2.4.11 Focus Not Obscured). I used these from prior knowledge; I didn't re-fetch the pages in this session.

---

## 5. Decisions needed

| # | Question | Recommendation |
| --- | --- | --- |
| D1 | Card and Data Table don't exist in Figma or code. Should I design them in Figma (as drafts for your review) as part of the pilot, or pilot with Button, Text Field, Select and Action Menu first and add Card and Table after? | Pilot the existing four first; draft Card and Table in Figma in parallel for your review |
| D2 | Touch floor in Figma: (a) code-only `max()` floor, with Figma Touch frames using Comfortable or Spacious and an annotated exception; or (b) add Compact-touch values as extra Density modes in Figma (combined modes, exact parity) | (a) |
| D3 | Comfortable menu item height: 44 (today) or 40 (the brief)? | 44 |
| D4 | Third ladder step for Size Small (Compact 28 / Comfortable 32 / Spacious 40) and new `size/*` primitives | Yes |
| D5 | Desktop container max-width 1440, or fluid? | 1440 |
| D6 | Which team owns the Figma file? I have a View seat on both VantageCube teams, so writes may fail. | Please confirm Edit access or move the file |
| D7 | Fixed `height` → `minHeight` on fields (G3): a small visual change on overflow only | Yes |
