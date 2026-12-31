# VCube V2 handoff

Status as of **30 Nov 2026**, written for whoever picks up implementation in Claude Code. Read `CLAUDE.md` first.

## Current milestone

**M1 — Foundations (Figma + code) — built, waiting for Tony's review.**

Nothing beyond foundations and one Button is approved to build. The next implementation step starts only after Tony signs off on the review items below.

### Left Navigation motion, 31 Dec 2026

The design owner approved option A ("Responsive") and Phases 1 to 4 of the motion refinement. The Pages panel, selection tab, mobile drawer and its page groups now move; reduced motion removes all movement. No API, token or visual-design change.

- **Specification, QA results and the motion token proposal (not applied):** `docs/navigation/motion.md`. The Left Navigation page has a Motion section and a slow-motion option.
- **Figma:** prototype interactions added to the Left Navigation sets; the library is not published.
- **Open:** large tables drop frames while the panel resizes; screen readers, Firefox, Apple Safari and real touch devices are not tested; motion tokens wait for a decision.

### Stepper and Tracker, 29 Dec 2026

`Stepper` and `Tracker` are built in `@vcube/ui` from Figma `Stepper` (`1445:8421`) and `Tracker` (`1445:8897`), documentation `1454:2303`. The design is approved and published in Figma; the build has not been reviewed.

- **API:** `Stepper` takes `steps` (`id`, `label`, `state`, `description`, `error`), `label`, `layout` and an optional `onStepSelect`. `Tracker` takes `milestones` (also `reason`, `timestamp`, `chip`, `details`), `label` and `layout`. Both take `text` for translation.
- **Different from Figma on purpose:** connectors, numbers, counts and segments are derived from the states, so there is nothing to update by hand. `layout="auto"` (default) follows the component's width: below 480 px Stepper is Summary and Tracker is Vertical; above that Horizontal if there is 90 px per item and six items or fewer, else Vertical.
- **Tokens:** 22 new `progress/*` component tokens, verified equal to Figma (474 / `0x2eec5dfd`).
- **DSM pages:** `#/indicators/stepper` and `#/indicators/tracker`. Browser checks: `tools/verify/progress_checks.py`. A unit test covers contrast in the four themes.
- **Not checked by a person:** screen readers, real forced colors, color-vision differences, 200% text size, real touch devices.
- **Open:** the transfer stage names; whether a failed order can resume and a cancelled one cannot (assumed); Vertical spacing borrows `density/layout/section-gap`; there is no built-in “Last updated” line.

### Token sync, 17 Dec 2026

One token value synced, Figma first and then code (the Figma value was already in place): `color/status/neutral/background`, Light `neutral/50` → `neutral/100`; Dark is unchanged (`neutral/950`). Parity: code is 452 / `0xce3da292`; Figma is 469 / `0x9206aab4` because of 17 variables that are not in code (listed on Figma sync status and in [figma-sync.md](figma-sync.md)). `npm test` 26/26 (contrast of the status pairings in all four themes), browser suite below. Needs the design owner's confirmation, like every provisional token value.

### Notifications section, 29 Dec 2026

Decided by the design owner: in the DSM sidebar, the Notification Center and the Snackbar are now in a **Notifications** section, which replaces Patterns. The Notification Button stays under Buttons. The page addresses (`#/patterns/notifications`, `#/patterns/snackbar`) are unchanged, so existing links work. In Figma both are on the page "Patterns / Notifications", which is also unchanged. Patterns can return when Page Template is built.

### Snackbar slide and margin, 29 Dec 2026

Decided by the design owner: the Snackbar slides in from the bottom of the viewport and sits 64 px above its bottom edge.

- **Motion:** 300 ms, ease-out, starting below the viewport. It leaves with the same move in reverse, and with reduced motion it appears and goes at once. The duration, the curve and the exit follow the Side panel; the design owner specified only the entry.
- **Margin:** `space/16` at every width, phones included. It moves up only when a sticky bar (`bottomOffset`) or the on-screen keyboard needs more room, and then stays 16 px above it.
- **Repeats that combine** change the text without sliding in again.
- **Checked** in Chromium by the browser suite, and by hand in WebKitGTK 2.52 (Safari's engine, on Linux).
- **Figma updated,** 29 Dec 2026, text only: the Snackbar documentation (`1418:52140`, sections 06 and 07) now gives the 64 px margin and the slide. The documentation frame had been rebuilt in Figma with a new ID (it was `1150:45`), so the link on the Snackbar page was changed. Every other Figma link on the site was checked and still works.

### Side panel slide, 28 Dec 2026

The design owner reported that the opening slide didn't look right. Figma: Move in, direction Left, ease out, 300 ms; closing is the same move in reverse.

- **Cause found:** Tailwind's `ease-out` is much steeper than the standard curve, so the panel covered about 44% of the distance in the first 60 ms and seemed to pop into place. The slide also depended on CSS `@starting-style`, which did not work here in Safari's engine: the panel was in its final position from the first frame.
- **Fixed:** `styles.css` sets `--ease-out` and `--ease-in` to the standard curves. The panel closes with ease-in, the true reverse. The start position no longer uses `@starting-style`.
- **Unchanged:** when the person prefers reduced motion, the panel appears at once.
- **Checked** in Chromium at fixed points of the animation, and by hand in WebKitGTK 2.52 (Safari's engine, on Linux): the old version did not slide in, the new one does. The browser suite runs in Chromium only. The design owner confirmed on 28 Dec 2026 that it works in Safari. Firefox was not tested.

### Snackbar component, 28 Dec 2026

`Snackbar`, `SnackbarProvider` and `useSnackbar` are built in `@vcube/ui` from Figma `Snackbar` (`1100:7694`, documentation `1418:52140`). The design is approved and published in Figma; the build has not been reviewed.

- **`Snackbar`** is the visual part: `message`, `tone`, `layout`, `width`, and `actionLabel` with `onAction` and `onClose`.
- **`SnackbarProvider`** applies the documented rules: 6 s without an action (paused on hover and focus, at least 3 s left afterwards), no timer with an action, one message at a time, a queue of one with a 5 s cut-off, combining repeats, `onCommit`, Escape, and placement. Props: `container` (the content area to center on from 768 px) and `bottomOffset` (the height of a sticky bar).
- **Different from Figma on purpose:** Close always comes with an action. Figma has a Show close property, but its documentation requires Close whenever there is an action.
- **The app must call `dismiss()` on route changes** if the provider stays mounted, so the pending action is committed when the user leaves the page.
- **No new tokens.** New icon files `info-round.svg`, `check-circle-round.svg`, `warning-round.svg` and `error-round.svg`, with paths taken from the Figma icons.
- **DSM page:** `#/patterns/snackbar`, with a working demo. Browser checks: `tools/verify/snackbar_checks.py` (timing runs on a fake clock). A unit test covers contrast in the four themes.
- **Not checked by a person:** screen readers, a real on-screen keyboard, real forced colors, 200% text size.
- **Open:** the keyboard shortcut that moves focus to the message is not chosen (`useSnackbar().focus()` is ready for it).

### Delta indicator component, 28 Dec 2026

`DeltaIndicator` is built in `@vcube/ui` from Figma `Delta indicator` (`1099:499`, documentation `1310:72871`). The design is approved and published in Figma; the build has not been reviewed.

- **API:** `value`, `change` (`increase`, `decrease`, `no-change`), `meaning` (`favorable`, `unfavorable`; `no-change` is always `neutral`), `comparison`, `showMeaning` (default false), `showIcon` (default true).
- **Different from Figma on purpose:** `change` and `meaning` have no default, because a wrong default would state something false about a metric. `comparison` has no default text; leaving it out hides it.
- **No new tokens.** Figma binds the arrow to `dataviz/favorable` and `dataviz/unfavorable`. The Data visualization collection is not in code, and the tier rules do not cover it yet. Those two alias `color/status/success/icon` and `color/status/danger/icon`, so code uses these. When the collection is synced, switch the arrow to it.
- **New icon files** `arrow-upward.svg`, `arrow-downward.svg` and `trending-flat.svg`, with paths taken from the icons in the Figma set.
- **DSM page:** `#/indicators/delta-indicator`. Browser checks: `tools/verify/delta_indicator_checks.py`. A unit test covers contrast on three surfaces in the four themes.
- **Not checked by a person:** screen readers (including how the minus sign is read), real forced colors, color-vision differences, 200% text size.
- **Open:** a rise or fall that is neither good nor bad has no variant in Figma.

### Icons in forced-colors mode, 28 Dec 2026

Icons disappeared in forced-colors mode (Windows contrast themes), because they were drawn as background colors and that mode replaces those. Found while building the Status chip.

- **Fixed in one place:** the new utility `paint-current` (`packages/ui/src/styles.css`), used by `Glyph`, the Action Menu dots, the Radio dot, the Checkbox "mixed" dash and the DSM's own icons. Shapes take the system color of the text around them, including link and disabled text. Outside forced colors nothing changes.
- **Checked** by `tools/verify/forced_colors_checks.py`: every shape on every DSM page, in a light and a dark palette, with Chromium's emulation.
- **Not checked by a person:** real Windows contrast themes, and Firefox. Fills that show a state (for example a selected or expanded item) are also removed in this mode and were not reviewed.
- **Seen, not fixed:** in this mode the Left Navigation rail does not show which item is current, and part of the "Powered by" logo is dark on a dark palette (it is an image). Both need a design decision.

### Status chip component, 28 Dec 2026

`StatusChip` is built in `@vcube/ui` from Figma `Status chip` (`1099:520`, documentation `1302:65487`). The design is approved and published in Figma; the build has not been reviewed.

- **API:** `label` (required), `tone` (`neutral` default, `info`, `success`, `warning`, `danger`), `appearance` (`filled` default, `minimal`), `showIcon` (default true). These mirror the Figma properties. The icon is fixed per tone and can't be swapped.
- **No new tokens.** It uses the existing `color/status/<tone>/background` and `/icon`, `color/text/primary`, `space/1`, `space/2` and `radius/large`.
- **New icon files** `info.svg`, `check-circle.svg` and `warning.svg`, with paths taken from the icons in the Figma set. `schedule.svg` and `error.svg` were already in the library and have the same shapes.
- **Two additions in code that Figma can't show:** Minimal lines up with plain text in a table cell, and the icon uses the system text color in forced-colors mode.
- **DSM page:** `#/indicators/status-chip`. Browser checks: `tools/verify/status_chip_checks.py`. A unit test covers contrast for every tone in the four themes.
- **Not checked by a person:** screen readers, real forced colors, color-vision differences, 200% text size.
- **Open:** in Dark, a Filled Neutral chip placed directly on the page background has no visible container (same color); Severity is still a Figma exploration; the Data Table Status cell (`317:638`) stays a separate Figma component and is not in code.

### Side panel component, 26 Dec 2026

The design owner asked for the Side panel to be built from Figma (component set `1102:125`, with Side panel / Title `1172:371` and Side panel / Body `1172:392`). It is in `@vcube/ui` as `SidePanel` (`packages/ui/src/components/SidePanel`), with `SidePanel.Title` and `SidePanel.Body`, and has a page at `#/side-panel/side-panel`. It follows Figma: Small 360, Medium 480 (default) and Large 640 px, full height, square corners, a 1 px left border, Elevation/Modal, no dimmed background; the header is fixed, only the content scrolls, the actions are pinned to the bottom, and Close is 40 × 40, 16 px from the top and right. It is a modal dialog named by its title: the page is inert, Tab stays inside, Escape and Close close it, and focus returns to the control that opened it. It slides in and out in 300 ms, or not at all with reduced motion. No new tokens; the three widths are plain sizes in Figma, not variables.

**Decisions the design owner has not made, taken in code and flagged on the page:** a click outside does not close it unless `closeOnOutsideClick` is set (Figma leaves it to the screen); the tab order is header, Close, content, actions; focus starts on the panel itself; below 768 px every size fills the screen (Figma asks for Small as the full-screen sheet). The Spacing & shape page listed the side panel under `shadow-overlay`; it now says `shadow-modal`, as in Figma. **Figma text (fixed on 27 Dec 2026, on request):** the component description and both copies of the documentation (section `1259:46536` and batch 16, `1178:35850`) described five legacy Content values that are no longer in the set, which only has Custom. The text now says so, the rows about the removed values are hidden (not deleted), the "Show AI label" row became "Show actions" (the property that exists), and the labels in `1259:46536` say Approved instead of Draft. No component, variable or layout change; the description changed, so the library may need a re-publish. **Not built:** AI recommendation item, on the same Figma page. **Verified:** `npm test` 26/26; browser suite 751 checks, 45 new. Not checked by a person: screen reader, forced colors, 200% text size.

### Breadcrumb link states, 25 Dec 2026

The design owner set the ancestor link states to match Text Button: **Default** primary color, no underline; **Hover** primary color, underlined; **Pressed** unchanged (underlined, `text-button/text/pressed`). This replaces "underlined at rest" and closes the open Hover question in the entry below. **Figma:** the 11 ancestor instances in the Breadcrumb set (`958:2726`) overrode the text style with Label/Control underline; the override was removed, so all states now come from Text Button. Three Focus visible specimens in the documentation were cleared too, and seven documentation texts and the component description were updated. The set changed, so the library may need a re-publish. **Code:** the same styles as `TextButton`; no token changes. At rest, links differ from the current record by weight as well as color.

### Breadcrumb component, 25 Dec 2026

The design owner asked for the Breadcrumb to be built from Figma (component set `958:2726`, documentation `1088:57125`), so the page added on 24 Dec 2026 now has a live example and the component is in `@vcube/ui` (`Breadcrumb`, `packages/ui/src/components/Breadcrumb`). It follows Figma: `<nav aria-label="Breadcrumb"><ol>`, ancestors as underlined Text Button links, the current record as `aria-current="page"` text that truncates, decorative chevron separators, row height 40 px, 4 px between items. Layout is Full or Compact; `auto` (the default) is Full from 768 px and Compact below it. Compact hides the current record and, with three or more ancestors, moves the middle ones into an overflow disclosure button ("Show more breadcrumbs"). Levels 2, 3 and 4 in Figma are 1, 2 and 3 ancestors plus the current record. No new tokens: it uses `text-button/*`, `color/text/secondary`, `space/1` and the button tokens that Figma binds. Two icon files were added from Figma (`ellipsis-horizontal.svg`; the chevron already existed). **Decisions the design owner has not made, taken in code and flagged on the page:** the overflow list is not drawn in Figma, so it borrows the Action Menu surface and link rows and sits under the trail; Hover is not styled because Figma draws it like Default; arrow keys in the overflow are not implemented; ancestor labels truncate when the row is narrower than Figma's 326 px Compact 4-level width (Figma does not say). The page is labelled "Approved, open items". The browser suite covers structure, layouts, the overflow keyboard behavior, sizes, colors in four themes, truncation and the 320 px case; a screen reader and forced colors are not covered. The component is no longer in the "In Figma, not in code" table.

### Avatar Button and Breadcrumb pages, 24 Dec 2026

The design owner reported both missing from the manual. Both are approved and published in Figma (18 Dec 2026), and now each has its own page. **Avatar Button** (`#/buttons/avatar-button`, group Buttons, as in Figma): a playground with the library `AvatarButton`, the account menu example, anatomy, variants and states, specifications, usage, contrast (6 pairs, all pass in the four themes), tokens, code and accessibility; the Avatar page keeps its section and links to it. It is 48 px high with the name and 44 × 44 avatar only, as in Figma. **Breadcrumb** (`#/navigation/breadcrumb`): documentation only, from the Figma component set `958:2726` and its documentation frame `1088:57125`, with no live example because there is no component in code yet; it stays in the "In Figma, not in code" table and is not in the library table. Its contrast table measures the proposed colors (5 pairs, all pass in the four themes). Seen by the browser suite (678 checks, 11 new); not seen by a person: screen reader and forced colors. On 25 Dec 2026 the two Figma review-gate banners (batch 19 and phase 4) were changed from pending review to approved (18 Dec 2026), and the Figma page that holds the Breadcrumbs documentation, which had been named "z", was renamed "Components / Navigation" (labels only; the Sheet, Tab and Left Navigation sections on it are untouched).

### DSM Contrast and Tokens sections, 18 Dec 2026

The sections the structure audit found missing: **Button** gets a Tokens table (all 20 `button.*` tokens). **Card** and **Data Table** get Contrast (measured live in the active theme: 4 and 5 pairs, all passing in the four themes) and Tokens; neither has component tokens of its own, so the tables list the semantic and density tokens they use, and each page says so. **Logo Container** already had a token table and a focus-ring measurement inside "Sizing and focus"; that section is now split into Contrast and Tokens (in that order). Borders, dividers and the Elevated shadow are stated as separation, not information, and are not measured: the design owner confirmed that reading on 24 Dec 2026: borders are separation only and need no contrast measurement. Text-only DSM change, no library code.

### DSM structure consistency, 18 Dec 2026

From an audit of the section names on every DSM page (report-only first, then applied on request): the live-example section is **Playground** on all component pages (it was "Try it" on 14 pages and "Playground" on three; "Try it: transfer orders" and "Try it: source facility" became "Playground: …"). Badge's last section is "Keyboard and accessibility" (was "Accessibility"). Section titles use US spelling like the token names: Color (Avatar) and Behavior (Left Navigation). `docs/dsm-authoring.md` and two browser checks follow the new name; no anchors or links used the old slugs. **Not done (needs content, not wording):** Contrast and Tokens sections on Card, Data Table and Logo Container; Tokens on Button; "Open design questions" is on five pages only; Logo Container keeps "Behavior and accessibility" because it mixes both topics.

### Left Navigation page feedback, 18 Dec 2026

From the design owner's review of the Left Navigation page: the demo control ("Current destination") moved into the section under its intro, and that section is now named "Playground" like the Data Table and Card pages (the other component pages still say "Try it"). The rail now keeps 40 px above the first item and 40 px below the last (it was 8 px and 4 px), because the current tab's 12 px join was clipped against the header line (Dashboard) and the workspace bottom (Settings); the "Show pages" row on tablet is unchanged. Browser suite 667/667 with two new geometry checks. **Figma, 23 Dec 2026:** the six Left Navigation/Rail variants (`749:10802`) had 32 px above and 4 px below (not 8 and 4 as first written here); both are now `space/10` (40 px). The Pages=Shown, Hidden and None variants and the 16 instances follow. With the panel hidden, the Show pages row sits 8 px from the top and the items start at 52 px: code uses `pt-2` there, and the Pages=Hidden Rail instance (`749:11045`) now overrides its top padding to `space/2` (23 Dec 2026), so Figma matches. The two `_Exploration` tablet frames still show 40 px there (explorations are left as drawn). The Rail component was changed, so the library may need a re-publish.

### Figma status sync, 18 Dec 2026

The design owner confirmed that AI recommendation item, Breadcrumb, Delta indicator, Page Template, Side panel, Snackbar and Status chip are approved and published, and that Sheet is not. Figma was updated to match, labels and text only (no component, variable or layout change):

- `_Documentation Framework` section names 15 (Breadcrumbs), 16 (Side panel), 17 (Status chip) and 18 (Delta indicator) now end in "(approved)".
- Side panel documentation (batch 16): header, four footers and banner now say Approved; Snackbar documentation: header and review gate now say Approved.
- "Exploration — not published." was removed from the Breadcrumb and Page Template descriptions. That marks both components as changed, so the library may need a re-publish.
- Not touched: Sheet; the `_Exploration` pages; example data inside the Status chip documentation.
- Follow-up, same day: the design owner confirmed Navigation drawer and Avatar Button as approved and published too. Figma: section 19 is now "19 · Avatar Button batch (approved)" (its banner already said approved); "Exploration — not published." was removed from the Navigation drawer description (another component marked as changed, so the library may need a re-publish). Both components are already in code; no code change.
- The DSM component index, the Figma sync status page and [figma-sync.md](figma-sync.md) say the same. Publication itself is the design owner's report: the Plugin API can't confirm it. No component code was added; the seven components are still not in code.

### Documentation sync, 17 Dec 2026

Phase 2 of the audit in [audit-2026-12-17.md](audit-2026-12-17.md), scope "fix existing docs only" (approved). No library code, token or Figma change.

- **Fixed:** nine outdated Figma links now point at current nodes: eight pointed at deleted nodes (Select, Multi-select, Checkbox, Radio, Action Menu, Logo Container, Density & Responsive, Snackbar) and Tabs at a single variant instead of the set. The component registry (`docs.ts`) held its own copies of seven of them, found in QA and fixed in a second commit; "Component / Buttons" and "Component / Forms" are named "Components / …" as in Figma.
- **Corrected:** the "In Figma, not in code" table on the component index now lists AI recommendation item, Breadcrumb, Delta indicator, Page Template, Sheet, Side panel, Snackbar and Status chip with what the Figma file records about each (Breadcrumb and Snackbar were wrongly called explorations). A second table, "In code, but Figma has more", lists Tabs, Logo Container and Data Table. Figma sync status no longer says the file and code are equal: it shows 469 / `0x9206aab4` against the code baseline 452 / `0x76e8e538`, with a named table of the differences (also in [figma-sync.md](figma-sync.md)).
- **Not done (outside "existing docs only"):** pages for the eight Figma-only components, a standalone Avatar Button page, the token differences, any component code. They need separate approval.
- **Still open:** raw hex in the new Figma `elevation/shadow/*` and `dataviz/*` variables; the Avatar Button accessible name (probable WCAG 2.5.3 failure, a code change); the Consumer file ("VCube Prototype") has not been audited.

### Documentation site, 11 Dec 2026

The DSM was extended into a browsable documentation site on `claude/youthful-ptolemy-kxx9o0`, built on the `integration/v2-design-system` merge (`e9136fd`: Notifications, Left Navigation and Avatar). Not merged, not published; Pages stays off. Authoring rules are in [dsm-authoring.md](dsm-authoring.md).

- **Added:** a page registry (`apps/dsm/src/lib/docs.ts`) with a review label, note and "At a glance" facts for every page; deep links to sections (`#/page/section`) with permalinks; an "On this page" rail (from 1280 px) and inline list; pages Getting started, Component index (with the Figma pages that have no component in code), Guidelines (which component for which job, Figma and code differences), Accessibility, Tokens (tiers, naming, modes, search); a rewritten Overview; a refreshed Figma sync status (452 / `0x76e8e538`, with Card, Data Table, Left Navigation and Avatar); Keyboard and accessibility sections on Card and Data Table.
- **Review labels** (Design approved, Approved with open items, Awaiting review) follow this file, not the author's judgment. Token values stay provisional on every page.
- **Fixed in passing:** Avatar group demos passed `id` and `role` through to the avatar element (duplicate ids on the page); scrolling tables and code samples are now keyboard-focusable named regions; a customer name and a personal name were removed from page copy.
- **Browser suite:** `docs_checks.py` added. Two existing checks were made layout-robust (the Action Menu opens below only if the trigger starts near the top of the viewport; Select options are "at least 32 px", since a narrower content column wraps more labels). Suite 651/651 on the production build (also served under a `/vcube/` subpath for the node-based checks).
- **Layout, 11 Dec 2026 (review feedback):** more space throughout (header 80 px, wider sidebar, 56 px page padding, content capped at 72rem, larger section and card spacing); the header's Brand, Appearance and Density toggles are now the library's Select (native popup, Small); the page-section list is a quiet "On this page" popover below 1536 px and a rail from 1536 px. Browser tests choose header options through `tools/verify/header_controls.py` and scope option/error locators to the page content, since the header now holds three native selects.
- **Layout, 11 Dec 2026 (second review round):** closer to the Fukurou docs' structure. The VantageCube logo (the approved Logo Container, header placement; no backing plate, in Dark too, at the design owner's request) tops the sidebar above a "Design System Manual" caption and a hairline; group labels are small uppercase; sidebar items are plain page names and never wrap. A slim sticky top bar from 1024 px carries Brand and Appearance (the library Select) and an "Open Figma file" link; below 1024 px a header carries the logo and the Menu button. The Density control was removed from the top bar: the manual runs at the stored preference (Comfortable by default) and Density & Responsive keeps its own preview controls. Review status chips left the sidebar (and the "Provisional: pending DSM review" chip is gone); each page shows its review label above the title with a "Review note" under the intro, and the Overview has a facts grid (System, Status, Themes, Token model, Accessibility, Source of truth). Sections are separated by a hairline rule; content is capped at 60rem. `header_controls.choose` sets density by storing the preference and reloading. Suite 654/654.
- **Layout, 11 Dec 2026 (third review round):** sidebar group titles are now 18 px semibold in the primary text color above 14 px regular page links in the secondary color (active link keeps the tinted fill); moving between sections of the page you are on glides (smooth scroll, instant for a new page, a reload, or `prefers-reduced-motion`); the Primitive ramps and Brand slot show four swatches per row, 4 + 4 + 3 (three per row on very narrow phones) with each hex value on one line; every demo "toggle group" (Segmented radios: size, type, placement, artwork, density preview, responsive, input, notification states...) is now the approved Select (native popup, Small) through `OptionSelect` in `apps/dsm/src/components.tsx`. On/off demo switches stay checkboxes. Tests choose options through `pick()` in `tools/verify/header_controls.py`. Suite 664/664.
- **Open (not changed):** the Figma side-panel and page-template pages have no component in code; the Avatar page's user-picker triggers fail axe `label-content-name-mismatch` (4 nodes), and the Card page's demo section-card duplicates a landmark name (both predate this work).

### Avatar, 7 Dec 2026

Seven-phase project (research → architecture → visual exploration → component engineering → validation → documentation → implementation), each phase approved by Tony; Gate 6 approved and Phase 7 started on 7 Dec 2026. Phase reports and the decision log are in [docs/avatar/](avatar/). Branch `claude/happy-allen-n3svgs`, stacked on `claude/funny-cannon-kkeh2w` (Left Navigation).

- **Figma:** `Components / Avatar` (`840:45`): Avatar `840:136` (40 variants), Avatar/Identity `841:81`, Avatar/Group `841:136`; Avatar Button `844:1691` (`Components / Buttons`); Data Table/Cell content/Person `845:79959`; additive "Show avatar" on Select/Option `95:734` and Multi-select/Option `455:56281`; "Show identity header" on Action Menu/Surface `168:1573`. Documentation `859:33530` (`_Documentation Framework`, section 14, with the decision log `824:32845`).
- **Tokens:** 8 semantic `color/identity/*` (teal, violet, magenta, forest; `background` and `text`; Light 100/800, Dark 800/100) and the text style `Label/Control Large`. Parity 452 / `0x76e8e538`, equal in Figma and code.
- **Code:** `Avatar`, `AvatarGroup`, `AvatarIdentity` (+ `AiLabel`), `AvatarButton`, `PersonCell`, `deriveInitials`, `identityHue`; options `avatar` on `Select` and `MultiSelect` (custom popup only), `identity` and a `trigger` render prop on `ActionMenu`. DSM page Avatar → Avatar.
- **Decided by Tony (Gates 1 to 6):** sizes 24 / 32 / 40 / 48 / 64; image → initials → icon; circle for people and AI; AI is icon-only with a mandatory "AI" label; Direction C (neutral for one person, tinted initials only where several people appear); hues teal, violet, magenta, forest; Avatar Button; groups of 4 slots including "+N"; the initials fit rule (one character when wider than 20 px at X-small, 26 px at Small); one character for CJK; no avatars in Notification Center items; neutral-disc contrast risk accepted.
- **Verified:** `npm test` 26/26 (3 new: identity tokens, contrast of every Avatar pairing in all four themes, Label/Control Large); browser suite 619/619, 39 of them new: sizes and density, type per size, fallback and image failure, initials derivation and the fit rule, tints in four themes, group slots, overflow caps, overlap and ring, user-info and person-cell layout, Avatar Button geometry, name, states, focus ring, hover, expanded, account menu keyboard (Enter, arrows, Home, End, Escape, focus return), responsive button layout at 1280 / 1024 / 1023 / 375 px, picker options, 375 and 768 px.
- **Not verified:** screen-reader output (VoiceOver, NVDA), forced-colors mode, right-to-left mirroring of the group, 200% text resize, reduced motion, Safari/Firefox, real touch devices (AV-053 stays open). Fonts without CJK glyphs fall back to the system font (AV-032).
- **Approved 17 Dec 2026 (AV-059):** `ActionMenu` has a `trigger` render prop so an Avatar Button can open the menu (the Figma design shows that pairing; the component previously owned its trigger). The default button is unchanged.
- **Known limits:** the neutral disc is 1.18:1 against its surface in Light (accepted at Gate 5; initials or icon carry identity); the legacy "VCube" library Avatar is not deprecated; the deprecation was deferred on 18 Dec 2026, no date set (AV-009); the library is not published; presence is reserved, not built.

### Left Navigation, 7 Dec 2026

Seven-phase project (discovery → IA → visual exploration → component engineering → validation → documentation → implementation), each phase approved by Tony; Phase 6 approved and Phase 7 started on 7 Dec 2026. Phase reports and the decision log are in [docs/navigation/](navigation/). Branch `claude/funny-cannon-kkeh2w`, stacked on `claude/trusting-fermi-fz07u4`.

- **Figma:** `Components / Navigation` (`262:88`), section Left Navigation `782:571`: Rail Item `743:10564`, Page Item `743:10617`, Rail `749:10802`, Pages Panel `749:10803`, Left Navigation `749:11114` (Pages = Shown / Hidden / None), Powered by `777:2815`, Drawer Row `781:15357`, Menu Button `781:15430`. Validation boards `766:12059`; documentation in `_Documentation Framework`, section `792:30792` (five horizontal chapters).
- **Tokens:** 23 `left-nav/*` component tokens, the semantic `color/surface/selected-hover` (brand/100 Light, brand/900 Dark) and two density tokens `density/table/cell/padding-x|-y` that were already in Figma. Text style **Label/Status strong** (Label/Status at 600). Parity 444 / `0xc489bc32`, equal in Figma and code. `Label/Control Large` exists in Figma from other work and is **not** synced.
- **Code:** `LeftNavigation` (rail + Pages panel + mobile drawer), `RailItem`, `PageItem`, `DrawerRow`, `MenuButton`, `NavigationDrawer`, `PoweredBy`. DSM page Navigation → Left Navigation.
- **Decided by Tony (Phases 2–6):**
  - B1 rail + contextual Pages panel; Direction 2A (the current rail tab joins the panel); panel heading Heading/Group 14/20
  - Global Dashboard, Internal Exchange and External Exchange stay separate destinations; route links only (no tab or menu roles)
  - desktop (1024 px and up) shows the panel by default; tablet (768–1023 px) docks it like desktop, hidden by default, never as an overlay; below 768 px a modal drawer from a Menu Button
  - the optional 3 px accent edge was tried and removed from the rail tab, the current page and the Drawer Row
  - Powered by uses the light wordmark in Dark mode; Powered by is shown at 70 %
- **Verified:** `npm test` 23/23 (contrast for every left-nav pairing in all four themes, Label/Status strong); browser suite 30 new checks: geometry, landmarks and `aria-current`, label weights, token fills and contrast tables in four themes, inset focus ring, Tab order, Hide/Show pages disclosure and focus, Pages = None, the 767/768/1023/1024 breakpoints, docked tablet panel, drawer modality (inert page, scroll lock, focus on the current page, Tab containment, Escape and focus return, link closes, resize closes), no overflow from 320 to 1440 px.
- **Not verified:** screen-reader output (VoiceOver, NVDA), forced-colors mode, Safari/Firefox, real touch devices.
- **Rail width, 8 Dec 2026:** the rail is **96 px** (was 80; Rail Item 96 × 64, tab 88, current tab 92; Shown composite 332). Chosen by Tony after the audit in [docs/navigation/rail-width-audit.md](navigation/rail-width-audit.md). Figma updated and approved (Phase 3); code and DSM synced (Phase 4, waiting for final approval). From 29 Dec 2026 the selected tab spans the full 96 px so its label is centred. Figma library not published yet.
- **Known limits:** the current rail tab is 1.08:1 against the rail (accepted at Gate 4: weight, icon color and the join carry the state); the unused `left-nav/*/item/indicator` tokens stay (Gate 6 left open, default no action); the library is not published.

### Notification Button and Notification Center, 2 Dec 2026

Figma first (Phase 1, approved by Tony on 2 Dec 2026 after two revision rounds), then code. Branch `claude/trusting-fermi-fz07u4`, stacked on `claude/practical-feynman-vi4cei` (PR #5).

- **Figma:** pages `Components / Indicators` (`260:45`: Badge `260:68`, Tooltip `260:70`), `Components / Navigation` (`262:88`: Tabs/Tab `262:138`, Tabs `262:139`), Notification Button `263:344` on `Components / Buttons`, and `Patterns / Notifications` (`267:459`: Task item `267:733`, Update item `267:815`, Notification Center `268:1142`, prototype, examples board `275:1986`, documentation board `277:3643`).
- **Tokens:** 25 component tokens (badge, tooltip, tab, notification-button, notification-center, notification-item) and the approved semantic token `color/status/danger/emphasis` (red/700 Light, red/300 Dark: the Attention badge measured 4.48:1 on red/600). Parity 418 / `0xbd67f886`, equal in Figma and code.
- **Code:** `Badge` (+ `formatBadgeCount`), `Tooltip`, `Tabs` (`Tabs.List`, `Tabs.Tab`, `Tabs.Panel`), `NotificationButton` (+ `notificationButtonName`), `NotificationCenter` (+ `defaultNotificationTab`), `NotificationTaskItem`, `NotificationUpdateItem`. DSM pages: Buttons → Notification Button; Indicators → Badge, Tooltip; Navigation → Tabs; Patterns → Notification Center.
- **Decided by Tony (1–2 Dec 2026):**
  - the bell number is the total of **unread** notifications; the My tasks tab keeps a persistent count of **open** tasks; reading or "Mark all as read" never resolves a task
  - badge on the button's top-right corner (covers a small arc of the focus ring; accepted); ringing bell when something is unread
  - panel kept simple: no settings icon (deferred), no summary line, context hidden by default, "Mark all as read" in the header
  - count unavailable → the dot (never a zero), name "Notifications, unread count unavailable"
  - announce new Critical tasks while the panel is open (polite live region)
  - Icon Button focus ring stays flush (no change); `color/status/danger/emphasis` approved
  - Critical/High stay in the Notification Center; an in-context Banner for Critical items is **deferred**
- **Verified:** `npm test` 22/22 (new contrast pairings for every new component in all four themes); browser suite (see Verification below) with 64 new checks: badge sizes and tokens, tooltip 1.4.13 behavior, tab keyboard model, button geometry and names, panel semantics, focus order and return, mark all as read, live announcements, error/loading/unavailable states, 375px modal sheet (inert background, focus containment).
- **Not verified:** screen-reader output (VoiceOver, NVDA), forced-colors mode, Safari/Firefox, real touch devices.
- **Known limits:** the Notification Button stays 40 × 40 on touch like Icon Button (no 44px floor); the Figma list max height (440) is capped further by the viewport in code; the DSM demo data is fictional.

### Card and Data Table, 1 Dec 2026

Requested by Tony after the density pilot.

- **Card:** already designed in Figma (`Components / Cards`, by another author). Built in code to that spec: `Card` with `appearance`, `Card.Header` (divider), `Card.Title` (size md | lg, heading level, description), `Card.HeaderActions`, `Card.Body`, `Card.Footer` (divider on by default). Synced its foundations: `radius/16`, `radius/large`, `color/border/on-raised`, Elevation/Raised.
- **Data Table:** designed in Figma first (`Components / Tables`: Header cell, Cell, Actions cell, Header row, Row, Data Table, Stacked item, usage and review frames), then built: semantic table with caption, labelled scroll region, sortable headers with aria-sort, row header column, row actions, density row heights (exactly 32/48/64 with the divider inside the row), stacked items below 640px of container width, empty state. Not built: selection, pagination, inline editing, sticky columns.
- **Foundations / Density & Responsive:** the Card and Data Table drafts are replaced by live instances.
- **Verified:** `npm test` 22/22; browser suite 483/483 (30 Card, 23 Data Table checks new). Parity 392 / `0xf698e1c6` (see figma-sync.md for the in-progress tokens left out).
- **Open:** the 1 Dec rollout list below still applies. (The Badge, Tooltip, Tab and Notification tokens that appeared during this work were synced on 2 Dec with their components.)

### Density & Responsive pilot, 1 Dec 2026

Approved by Tony on 1 Dec 2026 "as recommended" (decisions D1–D7 in [density-responsive-proposal.md](density-responsive-proposal.md)). Branch `claude/practical-feynman-vi4cei`, stacked on PR #4. Values are provisional.

- **Figma:** `size/*` primitives; collections Density, Responsive, Input; 9 component size tokens re-pointed to density; Button, Text Field, Select (+ options) and Action Menu bound to density; field heights changed from fixed to min height; Select options and Action Menu items set to Hug so their min height works; Text Field long values now clip. New section `Foundations / Density & Responsive` (`193:45`): 3 × 3 matrix from instances, inheritance and override, touch, and **drafts** of Card and Data Table (frames, not components). Parity 389 / `0xe69089c7`. Rollback record: [figma-snapshots/2026-12-01-pre-density.md](figma-snapshots/2026-12-01-pre-density.md).
- **Code:** token sets and pipeline, `DensityScope` / `applyDensity` / `resolveDensity`, `portalScopeAttributes`, touch floor and min heights in Button, Text Button, Text Field, Select and Action Menu; DSM page Foundations → Density & Responsive and a header Density control.
- **Verified:** `npm test` 22/22 (8 new); browser suite 432/432 (58 new density checks: nine combinations, 24px pointer and 44px touch floors in every density including a real touch-emulated context, nested scopes, portals, focus ring, 200% text, text-spacing overrides, 320px reflow). Comfortable is unchanged: the 374 earlier checks pass untouched.
- **Not verified:** screen readers, forced colors, Safari/Firefox, real touch hardware.
- **Open:** build Card and Data Table as components (after review of the drafts); roll density out to Icon Button (fixed 40px, unbound in Figma), Checkbox, Radio, Multi-select options (code fixed at 48px vs Figma's density-bound row); Text Field clear button is 24×28 (meets 24px, not the 44px touch preference); Select truncates long values on Mobile (pre-existing).

### Figma sync and components, 1 Dec 2026

Figma was re-read (read-only) and the code synced to it. Full findings, with Figma node links and repo paths, are in [audit-2026-12-01.md](audit-2026-12-01.md); nodes and the new baseline are in [figma-sync.md](figma-sync.md#last-sync).

- **Foundations:** Figma is now 357 variables (`0x79cc39f7`), code identical. The 230 variables from 30 Nov are unchanged; added 4 semantic and 123 component tokens, plus the text style `Label/Control underline`. The approved page titles match Figma exactly (Title/Page Bold 36/47, Title/Page Compact Semi Bold 24/32).
- **Components in code:**
  - **Button** synced to Figma: Primary, Secondary, Ghost × Small, Medium, Large, leading and trailing icons. API additive; default height 36 → 40px (migration note on the DSM Button page).
  - **Action Menu** (Figma `Components / Menus`): trigger, surface, items; roving focus, Escape/Tab behavior, portal with flip and viewport containment, per the written Figma handoff.
  - **Logo Container** (Figma `Components / Branding`): header (home link) and card (static) with swappable artwork.
- **Also built, after Tony's go-ahead on 1 Dec 2026:** Icon Button, Text Button, Text Field (Clear, icons, trailing action, helper and error), Select (native default; custom select-only combobox), Multi-select (clear, search, summary), Checkbox (incl. indeterminate) and Radio + Radio Group. Every component in the Figma file is now in code, each with a DSM page, measured contrast and browser checks.
- **DSM navigation** mirrors the Figma pages: Buttons, Forms (status only), Menus, Branding, plus a "Figma sync status" page.
- **Decided:** the two component-tier allowances (raw px sizes; `logo-container/backing/background → color/white`) were approved on 1 Dec 2026 and are now written into `CLAUDE.md`.
- **Decided on 1 Dec 2026:** build the remaining components; the Figma Focus/Ring gap should bind to `color/surface/default` (a Figma change; the code is unaffected); keep the white backing plate until a dark-surface wordmark exists; the compact mark and dark wordmark are deferred to the next iteration.
- **Waiting for Tony:** the Action Menu details Figma leaves open (recommendation in the audit), and the open design questions on each new DSM page.
- **Assets:** the VantageCube logo layers and menu icons were downloaded from Figma through an allowed host (`www.figma.com`, added to this environment's network allowlist). The Genova customer raster is not reproduced; the DSM uses neutral placeholders.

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
| Figma ↔ JSON parity | Matched at 357 variables, `0x79cc39f7`, after the 1 Dec sync (230 / `0x7701c773` on 30 Nov) | `npm run figma:checksum` + snippet in figma-sync.md |
| Unit tests | 14/14 | `npm test`: tier rules, brand anchors, button trace ×4, bypass rejection, meaning hues not from brand, mapping rules, WCAG contrast of 37 pairings ×4 |
| Browser suite | 374/374 on the production build and also served under a `/vcube/` subpath (1 Dec). 129/129 on 30 Nov | `npm run verify`: all 183 color tokens ×4 combos, Button states, keyboard, focus ring, nested scopes, 375/768/1440 px, console |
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
2. Merge PR #1, then #2, then #4 (each retargets automatically); the first merge to `main` that contains `.github/workflows/dsm.yml` deploys the DSM. Set **Settings → Pages → Source: GitHub Actions** first ([deploy.md](deploy.md)).
3. Decide the items in [audit-2026-12-01.md](audit-2026-12-01.md#decisions-needed).
4. Review the new components in the DSM and settle the open questions at the end of each page.
5. Then **M3:** a readiness check of the library against the dashboard flow, and **M4:** redesign the **internal exchange flow** in VantageCube Dashboard V2.

Earlier chat proposals for the component order (status label, quantity input, data table row, key-value list, side panel, inline message, dialog, toast) are **not** in the Figma file and are not evidence of what exists; check Figma before building any of them.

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
