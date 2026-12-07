# Left Navigation · Phase 1 · Discovery, legacy audit and research

Status: **Phase 1 complete, waiting for Approval Gate 1.** Draft record, not committed to GitHub (needs approval).
Date: 6 Dec 2026. Scope: read-only. No Figma node, variable, token or code file was created or changed.

Evidence labels used below:
**[Observed]** seen directly in Figma or the repository · **[Measured]** calculated from Figma values ·
**[Source]** documented in a cited external source · **[Assumption]** a design judgment not yet validated by a source or by users.

---

## 0. Capabilities and limitations

| Capability | Status | Notes |
| --- | --- | --- |
| Read Figma: VCube Design System V2 (`1OLnZ429JTxcZNLf3Ch1U9`) | Available | Pages, components, variables, documentation framework read. |
| Read Figma: VCube (3 Tiers) (`LRmnFAzcPc08cMReeRguMf`) | Available | Node `2430:1922` "Left Nav" read. |
| Read Figma: POC / Demo Prototype (`8kRuNpGe0edHYc5r4LuRVF`) | Available | Master Flow screens read; this is where the legacy navigation is used in context. |
| Write Figma (`use_figma`) | Available, **not used** | Reserved for Phase 2 onward, in a dedicated exploration section. |
| Library search | Available | Found two other libraries with navigation components whose files I could not open (see open question Q2). |
| GitHub `aka-fukurou/vcube` | Read available; writes withheld | `main` is empty (LICENSE, README). All V2 work is in 5 open, stacked PRs (#1 → #2 → #4 → #5 → `claude/trusting-fermi-fz07u4`). My working branch `claude/funny-cannon-kkeh2w` is based on the empty `main`. |
| Documentation framework | Available | Figma "VCube Documentation Framework v1.0" (`382:11019`) and repo `docs/handoff.md` (decision and progress record). |
| Prior navigation research | **Not found** | Not in the repo, the Figma files or a Claude artifact I can list. Treated as the input hypothesis in the brief and re-validated below. |
| "Keep three distinct destinations" decision | **Not recorded** | Not found in `docs/handoff.md` or the audit. Preserved per the brief; needs to be written into the decision log. |
| Web research | Partial | NN/g, IBM Carbon, Microsoft Fluent 2, Atlassian, W3C (WCAG, APG) verified. SAP Fiori and Oracle Redwood side-navigation guidance could **not** be retrieved; they are not used as evidence. |
| Usability testing with participants | Not available | Everything here is expert review. No usability metrics are claimed. |

---

## 1. Legacy navigation audit

### 1.1 What the legacy navigation is

There is no left navigation in the V2 Figma library. `Components / Navigation` (`262:88`) holds only Tabs/Tab and Tabs. `Components / Menus` (`3:107`, the node in the project link) holds only the Action Menu.

The legacy navigation is defined in **VCube (3 Tiers)** "Left Nav" (`2430:1922`): Navigation Left `146:537`, Accordion Menu `489:1478` (Collapse / Expand / Single), Sub Menu `489:1352`, Navigation Button `146:388` (Default / Hover / Selected / Focus). It is used as the "Genova Nav" instance on every **POC Demo Prototype** screen.

`docs/handoff.md` names VCube (3 Tiers) as the **V1 reference and migration source**. The "inspiration reference" in the brief is therefore the legacy specification itself, not an external pattern (see open question Q1).

### 1.2 Legacy specification [Observed / Measured]

| Property | Value |
| --- | --- |
| Width | 300 px fixed (17.4% of a 1728 px frame; 20.8% at 1440; 23.4% at 1280) |
| Item | 56 px high, 16 px padding, 8 px icon gap, radius 8 (inner) / 10 (outer) |
| Label | Inter Bold 16/≈21, `#00255B` (old `color/blue/900`) for parents **and** children |
| Selected | Filled pill `#1574FE` with white text |
| Hover | `#E7F1FF` background |
| Focus | Thin `#1574FE` stroke on the `#E7F1FF` background |
| Expanded group | Same blue fill as Selected, plus a chevron |
| Current child | A "›" chevron before the label, with no other change |
| Branding | Customer logo (Genova raster) at the top; "Powered by vantagecube" placed part-way down the rail, not anchored to the bottom |
| Tokens | Old VCube library variables (`button/navigation/*`, `color/blue/*`); none exist in V2 |
| Modes | Light only; no dark theme, density, collapsed, tablet or mobile states |

### 1.3 Representative screens reviewed

| Screen (POC node) | Navigation state seen |
| --- | --- |
| Global Dashboard `2:3096` | "Global Dashboard" filled; Internal and External Exchange collapsed |
| Internal Exchange / IE Dashboard `474:10653` | "Internal Exchange" filled and expanded; "› IE Dashboard" current; Match, Transfer Orders, Reports |
| External Exchange / Orders `728:18340` | "External Exchange" filled and expanded; "› Orders" current; breadcrumb "External Exchange › Orders" |
| External Exchange / Matched List `744:20969`, Match and Order details | Detail pages; parent remains the only cue |
| Settings / Data Import `941:21462` | **The navigation is replaced** by a Settings-only tree: Data Import, Internal Exchange, External Exchange, My Account |
| Analytics, Reports | **No screens exist** in the POC; they are navigation entries only |

### 1.4 Analysis by dimension

| Dimension | Finding |
| --- | --- |
| Information architecture | Domains are clear (Global Dashboard, Internal Exchange, External Exchange, Analytics, Settings). Labels are inconsistent: "IE Dashboard" / "EE Dashboard", "Match" in the navigation and "Matched List" for the screen, "Transfer Orders" against "Orders". Settings reuses the labels "Internal Exchange" and "External Exchange" with a different meaning (configuration). |
| Hierarchy | Parents and children share the same size, weight and colour. Only indentation and the missing icon separate the levels. |
| Discoverability | Labels are always visible, which is good. Analytics and Reports lead nowhere yet. |
| Wayfinding | The current page is a "›" glyph that also reads as "expand". The filled parent marks the *group*, not the page. Breadcrumbs appear on some screens only. |
| Active and selected states | Selected and Expanded look identical (both filled blue). Selected white-on-blue text is 4.23:1, which **fails WCAG 1.4.3** for 16 px Bold (large text starts at 18.66 px Bold). |
| Visual hierarchy | A large saturated fill draws the eye away from the content and dominates the screen. Bold everywhere removes emphasis. |
| Cognitive load | Low for five domains; rises when two groups are open, because both look "selected". |
| Workspace | 300 px is fixed. Data tables (Orders: 9 columns) are already tight at 1728 px and lose 300 px with no way to recover it. |
| Cross-domain switching | Two clicks (expand the group, then choose the child). Going from Settings back to a domain has **no navigation path**: the domains are gone. |
| Nested navigation | Two levels, which suits the content. Detail pages (Order Details) have no navigation representation, so only the breadcrumb, where present, orients. |
| Scalability | Adding domains extends a fixed list; there are no section labels or overflow rules. |
| Role-based permissions | Not modelled. Every screen shows the same tree; the user's role (Supply Chain Planner) appears only in the header. |
| Accessibility | Contrast failure on Selected; focus is a thin 1 px-looking stroke, weaker than the V2 standard 2 px ring with 2 px offset; the current page has no non-colour or semantic cue other than an ambiguous glyph. Semantics are not specified. |
| Responsive | Desktop frames only (1728 px). No collapsed, tablet or mobile behaviour. |
| Density | None. 56 px items are larger than V2 Spacious menu items (48 px). |
| White-label branding | The customer logo is prominent, which works. Brand colour is hard-coded (`#1574FE`), so a customer brand cannot re-theme the navigation safely. |
| Design system consistency | Uses V1 tokens and a V1 type style (Text Button – M). None map one-to-one onto V2. |
| Future AI | No space or entry point is reserved; a right-hand AI panel would squeeze the content between it and a fixed 300 px navigation. |

### 1.5 Preserve / Improve / Remove

| Preserve | Improve | Remove |
| --- | --- | --- |
| Left vertical placement | Current-page indication (a semantic, non-colour cue) | Large saturated fill for Selected |
| Always-visible text labels | Separate Expanded from Selected | Identical Selected and Expanded styles |
| Three operational destinations (Global Dashboard, Internal Exchange, External Exchange) | Parent/child hierarchy (size, weight, indentation, icon) | "›" glyph as the current-page marker |
| Two-level depth | Label consistency (Overview, Matches, Orders…) | Settings replacing the whole navigation |
| Customer logo in the navigation | Collapsible width for data-heavy work | Hard-coded V1 colours and type |
| Icons on top-level items | Focus ring to the V2 standard | Bold for every label |
| Settings at the bottom of the list | Bottom-anchored "Powered by" and utilities | Mid-rail floating "Powered by" |

---

## 2. Pros and cons matrix (legacy)

| Pros | Cons |
| --- | --- |
| Labels are always visible, so domains are easy to find | 300 px fixed width with no collapse |
| Familiar accordion model | Selected fails text contrast (4.23:1) |
| Few top-level items, which is easy to scan | Selected and Expanded look the same |
| Customer branding is visible | The current child is a glyph only |
| Icons support recognition | Settings removes all other domains |
| Header is consistent across screens (search, notifications, profile) | Parents and children have no typographic hierarchy |
| | Inconsistent labels and breadcrumbs |
| | No theme, density or responsive support; V1 tokens |
| | Analytics and Reports have no designed destinations |

---

## 3. Inspiration reference analysis (`2430:1922`)

Important: this node is the V1 legacy specification (see 1.1), so it is analysed here as the pattern source, not as an outside benchmark.

| | |
| --- | --- |
| Works well | Clear state set (Default, Hover, Selected, Focus) on one reusable button; accordion with Collapse / Expand / Single variants; sub-category items without icons create indentation; logo above and "Powered by" below frame the navigation for white-label use. |
| Does not work | A saturated fill for both Selected and Expanded; one type weight for every level; current child unmarked except by a glyph; focus as a thin stroke; fixed width; no theme or density coverage. |
| Relevant patterns | Separating the item (destination) from the group (accordion); the "Single" variant for destinations without children; customer-logo and vendor-attribution placement. |
| Do not adopt | Filled-blue current state, Expanded = Selected styling, the chevron-as-current marker, Bold 16 px everywhere, the 56 px fixed height. |
| How VCube V2 can differentiate | A quieter V2 surface (`color/surface/selected` with a non-colour indicator), a clear destination/group distinction, collapse to a rail for data work, density- and theme-aware tokens, real semantics (`nav`, `aria-current`, `aria-expanded`), and space reserved for a future AI panel. |

---

## 4. Research validation and references

| # | Prior finding | Verdict | Evidence |
| --- | --- | --- | --- |
| R1 | Vertical navigation suits complex applications | **Supported** [Source] | NN/g: left-side vertical navigation scales to broad and growing IAs and is easy to scan.[^nng-vert] |
| R2 | Permanently expanded sidebars consume workspace | **Supported** [Source] + [Measured] | NN/g names horizontal space as the main drawback.[^nng-vert] For VCube, 300 px is 20.8% of a 1440 px viewport. |
| R3 | Collapsible navigation adds flexibility | **Supported as established practice**; no outcome data found | Fluent 2 Nav "can be minimized to free up space";[^fluent] Carbon offers a rail variant;[^carbon] Atlassian documents collapsed (56 px) and default (320 px) widths.[^atl] |
| R4 | Icon-only navigation reduces discoverability | **Supported** [Source] | NN/g: most icons need visible text labels; tooltips are a weaker fallback and are unavailable on touch.[^nng-icons] |
| R5 | Separating domains from contextual navigation improves hierarchy | **Partly supported** | Carbon puts global items in the header and secondary navigation in the left panel; it does not support three tiers and points to in-page tabs below a sub-menu.[^carbon] NN/g supports local navigation as an orientation aid.[^nng-local] |
| R6 | Role-based navigation reduces cognitive load | **Assumption** | Plausible, and consistent with showing only what a user can act on, but I found no source that measures it. |
| R7 | Global utilities stay accessible in any domain | **Supported** [Source] | Carbon UI shell header pattern.[^carbon-header] The legacy Settings screen violates this. |
| R8 | Leave room for contextual AI panels | **Assumption** | Not validated by a source I checked. This is a product requirement, not research evidence. |
| R9 | Two levels of nesting is the practical maximum | **Supported** [Source] (new) | Fluent 2 Nav supports one nesting level;[^fluent] Carbon does not support three tiers.[^carbon] |
| R10 | Groups are not links | **Supported** [Source] (new) | Fluent 2: "Nav categories act as accordions … they're not links."[^fluent] |
| R11 | Do not use ARIA menu roles for site navigation | **Supported** [Source] | WAI-ARIA APG disclosure navigation: no `menu` role; `aria-expanded` on disclosure buttons; `aria-current="page"` on the current link.[^apg] |
| — | SAP Fiori, Oracle Redwood | **Not verified** | Current side-navigation guidance could not be retrieved. They are not cited as evidence. |

Accessibility criteria that apply (WCAG 2.2 AA): 1.3.1, 1.4.1 Use of Color, 1.4.3 Contrast, 1.4.10 Reflow, 1.4.11 Non-text Contrast, 1.4.13 Content on Hover or Focus (tooltips in the rail), 2.1.1 Keyboard, 2.4.3 Focus Order, 2.4.7 Focus Visible, 2.4.11 Focus Not Obscured (Minimum), 2.5.8 Target Size (Minimum), 4.1.2 Name, Role, Value.[^wcag]

**Initial assessment of the hybrid hypothesis (header + rail + contextual navigation + future AI panel):** R1–R5, R7 and R9–R11 support its parts. Its main risk is **[Assumption]**: a rail *plus* a contextual navigation column can use as much width as the legacy sidebar (for example, 64 + 240 = 304 px) and adds a second place to look. Phase 2 must test where the contextual layer lives (in a second column, in the expanded sidebar, or in-page).

---

## 5. Existing component and token inventory (V2)

**Reusable components** (Figma V2 → `@vcube/ui`)

| Component | Use in navigation | Note |
| --- | --- | --- |
| Logo Container (`151:10097`), Header placement | Customer logo and home link | Already a home link; dark-surface wordmark still pending (audit 1 Dec) |
| Icon Button | Collapse/expand toggle; mobile menu button | 40 px fixed, not density-bound (known gap) |
| Tooltip | Labels for collapsed rail items | WCAG 1.4.13 behaviour verified in code |
| Badge (+ `formatBadgeCount`) | Counts ("Orders 12") | Attention uses `color/status/danger/emphasis` |
| Notification Button | Global header utility | Already specified |
| Action Menu | Profile or overflow menus in the header | Uses the menu pattern correctly for actions, not navigation |
| Tabs | **Not reusable for route navigation** | `role="tablist"`; the brief requires link semantics for separate routes |
| DSM shell (`apps/dsm/src/App.tsx`) | Code precedent | Sidebar ≥1024 px, Menu button and full-screen menu below, `aria-current="page"`, focus return, inert background |

**Tokens available:** `color/surface/default|subtle|selected` (selected = brand/50), `color/text/primary|secondary`, `color/action/ghost/background-hover|pressed`, `color/border/subtle`, `color/brand/accent|strong`, `color/focus/ring` (brand/500), `focus/ring-width` and `ring-offset` (2 px), `radius/control` (6), `radius/container` (8), `density/menu/item/min-height` (Compact 32, Comfortable 44, Spacious 48), `density/list/item/min-height`, `density/control/*`, `input/target/min-size` (24 pointer, 44 touch), breakpoints 768 and 1024, `responsive/container/max-width` 1440, effect styles Elevation/Overlay and Elevation/Modal.

**Gaps (no decision yet):** no navigation component tokens; no shell layout tokens (expanded/rail width, header height); no motion tokens; only two breakpoints (768 and 1024), so "large desktop / standard desktop / small laptop" cannot be told apart by token; the "Powered by" lock-up is not a V2 asset.

**Conventions to follow:** component names in title case with a slash for parts (`Tabs/Tab`, `Documentation module / …`); properties `Size`, `State`, `Selected`, `Show …`; Figma path → JSON path → `--vc-…` CSS variable; component tokens alias semantic tokens only (two approved allowances); documentation in Framework v1.0, where Navigation would be an **Advanced** layout (chaptered, like Data Table).

---

## 6. Prioritized usability issues (heuristic; not user-tested)

| # | Severity | Issue | Evidence |
| --- | --- | --- | --- |
| U1 | Critical | Settings replaces the whole navigation; users lose cross-domain access and context | `941:21462` |
| U2 | Critical | Selected label contrast 4.23:1 fails WCAG 1.4.3 | Measured |
| U3 | High | The current page is shown only by a "›" glyph that also means "expand"; there is no semantic current-page specification | `474:10653`, `728:18340` |
| U4 | High | Selected and Expanded look the same | Accordion `489:1479` |
| U5 | High | 300 px fixed width with no collapse, on table-heavy screens | All screens |
| U6 | High | No responsive, theme or density behaviour | Spec |
| U7 | Medium | No typographic hierarchy between parents and children | Spec |
| U8 | Medium | Inconsistent labels and inconsistent breadcrumbs | Screens |
| U9 | Medium | Settings reuses domain names with a different meaning | `941:21462` |
| U10 | Medium | Focus indicator is weaker than the V2 standard | Spec |
| U11 | Low | "Powered by" floats mid-rail; vertical space is not structured | Screens |
| U12 | Low | Analytics and Reports have no destinations yet | POC |

---

## 7. Design requirements (proposed for approval)

**Information architecture and behaviour**
- REQ-1 Keep Global Dashboard, Internal Exchange and External Exchange as distinct top-level destinations.
- REQ-2 At most two navigation levels (domain → page); detail pages are shown by the parent's current-page state plus breadcrumbs.
- REQ-3 Distinguish a **destination** (a link with `aria-current`) from a **group** (a disclosure button with `aria-expanded`). A group is never also a link.
- REQ-4 All top-level domains, and the ways back to them, stay available from every screen, including Settings.
- REQ-5 Global utilities (search, notifications, help, profile) live in the global header, independent of the domain.
- REQ-6 Navigation content comes from configuration (items, groups, icons, permissions); hidden items take no space.
- REQ-7 Collapsing is user-controlled and persists per user; deep links and back/forward restore the right current page and open its group.

**Visual and state**
- REQ-8 The current page is identifiable without colour (for example, an indicator shape and weight) and differs visibly from hover, focus and expanded.
- REQ-9 No large brand-colour surfaces for state; use semantic tokens so customer brands re-theme safely.
- REQ-10 Clear typographic hierarchy between levels; labels wrap or truncate with an accessible full name.

**Accessibility (WCAG 2.2 AA)**
- REQ-11 Text 4.5:1 and state indicators 3:1 in all four themes plus representative custom brands.
- REQ-12 Use the V2 focus ring; focus is never hidden behind the header, overlay or AI panel.
- REQ-13 Targets of at least 24 px on pointer devices and 44 px on touch in every density.
- REQ-14 `nav` landmark with a label; links and disclosure buttons; no ARIA `menu` or `tablist` for route navigation; a collapsed rail exposes visible labels (tooltip) and accessible names.
- REQ-15 Respect `prefers-reduced-motion`; reflow at 320 CSS px; work at 200% text.

**System**
- REQ-16 Build only from V2 tokens and components; any new navigation or shell tokens are proposed with aliases before creation.
- REQ-17 Density and collapse are independent settings; responsive mode never sets density.
- REQ-18 Reserve layout behaviour for a future right-hand AI panel (the navigation should be able to auto-collapse to a rail when the panel opens).
- REQ-19 White-label: customer logo slot, vendor attribution slot, customer brand tokens; no hard-coded colours.

---

## 8. Initial recommendations

1. Take the adaptive hybrid forward into Phase 2 as **one of three** options, not as a given; test where the contextual layer lives.
2. Fix U1 and U2 regardless of the option chosen.
3. Use the V2 quiet-selection language (`color/surface/selected` plus a non-colour indicator) rather than the legacy filled pill.
4. Use the DSM shell as the code precedent for responsive behaviour (sidebar ≥1024 px, overlay below); decide in Phase 2 whether the rail needs a breakpoint between 1024 and 1440 px.
5. Standardise labels: Overview, Matches, Orders or Transfer Orders, Reports.

---

## 9. Open questions and assumptions

| ID | Question | Why it matters |
| --- | --- | --- |
| Q1 | The "inspiration reference" (`2430:1922`) is the V1 legacy left menu, not an external pattern. Is there a different reference you meant, or should it be treated as the legacy source? | Changes the inspiration analysis |
| Q2 | Two other libraries contain navigation components I could not open: "Vantage Cube Design System V2" → Navigation Sidebar (component set, updated Jul 2026) and "VCube" → Navigation Left / Top / Button (Jun 2026). Are these relevant, and can you share the files? | They may be a more recent legacy navigation |
| Q3 | Should the decision "keep Global Dashboard, Internal Exchange and External Exchange distinct" be recorded in `docs/handoff.md` (when GitHub changes are approved)? | Traceability |
| Q4 | Where should the decision log and progress record live before GitHub approval: this draft file, a Figma "Review gate" frame, or both? | Documentation framework |
| Q5 | Phase 7 branch base: build on the stacked V2 branch (`claude/trusting-fermi-fz07u4`), since `main` is empty? | Code cannot be built on `main` |
| Q6 | Analytics and domain Reports have no designed screens. What does each contain? | Phase 2 decides whether both are needed |
| Q7 | Should Settings stay a single destination with in-page sub-navigation, or a group? | Fixes U1 either way |
| Q8 | Which roles see which domains (for example, does an Executive see Internal Exchange)? | Role-based configuration |
| Q9 | Is a new breakpoint between 1024 and 1440 acceptable for rail auto-collapse, or should collapse stay user-driven only? | Brief prefers existing breakpoints |
| A1 | Assumption: Supply Chain Planners work mainly on desktop at 1280–1728 px with data tables. | Not validated |
| A2 | Assumption: the AI panel will open on the right. | Not validated |

---

## 10. Decision log (Phase 1)

| Date | Decision | Status |
| --- | --- | --- |
| 6 Dec 2026 | Treat VCube (3 Tiers) `2430:1922` plus the POC "Genova Nav" as the legacy navigation | Proposed (Q1) |
| 6 Dec 2026 | Preserve three distinct operational destinations | Carried forward from the brief; not previously recorded |
| 6 Dec 2026 | No Figma, token or GitHub changes in Phase 1 | Done |

[^nng-vert]: NN/g, "Left-Side Vertical Navigation on Desktop," https://www.nngroup.com/articles/vertical-nav/
[^nng-icons]: NN/g, "Icon Usability," https://www.nngroup.com/articles/icon-usability/ ; "Tooltip Guidelines," https://www.nngroup.com/articles/tooltip-guidelines/
[^nng-local]: NN/g, "Local Navigation Is a Valuable Orientation and Wayfinding Aid," https://www.nngroup.com/articles/local-navigation/
[^carbon]: IBM Carbon, "UI shell left panel," https://carbondesignsystem.com/components/UI-shell-left-panel/usage/
[^carbon-header]: IBM Carbon, "UI shell header," https://carbondesignsystem.com/components/UI-shell-header/usage/
[^fluent]: Microsoft Fluent 2, "React Nav — usage," https://fluent2.microsoft.design/components/web/react/core/nav/usage
[^atl]: Atlassian Design, "Grid (beta)" and navigation system side nav, https://atlassian.design/foundations/grid-beta , https://atlassian.design/components/navigation-system/side-nav-items
[^apg]: W3C WAI-ARIA APG, "Example Disclosure Navigation Menu," https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/ ; WCAG technique ARIA26 (`aria-current`), https://www.w3.org/WAI/WCAG21/Techniques/aria/ARIA26
[^wcag]: W3C, "Web Content Accessibility Guidelines (WCAG) 2.2," https://www.w3.org/TR/WCAG22/
