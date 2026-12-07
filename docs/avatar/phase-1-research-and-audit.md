# VCube Avatar — Phase 1: Research, discovery and existing design audit

Status: **Awaiting Approval Gate 1** · Date: 2026-12-07 · Scope: research and audit only. Nothing was created or changed in Figma or GitHub.

Evidence labels used throughout:

- **[VERIFIED-FIGMA]**: measured in the VCube Design System Figma file with read-only Plugin API scripts.
- **[DOCUMENTED]**: stated by an external design system or W3C source (see the caveat in §1.1).
- **[RECOMMENDATION]**: my design judgement. It needs your approval.

---

## 0. What was inspected

| Resource | What was inspected | Result |
|---|---|---|
| Figma: VCube Design System (`1OLnZ429JTxcZNLf3Ch1U9`) | All 15 pages. Components on Branding, Buttons, Forms, Cards, Tables, Menus, Indicators, Navigation, Notifications, Data Table. Variable collections, text/effect/paint styles, Documentation Framework v1.0, Left Navigation exploration | Fully inventoried (names, IDs, token values, bindings) |
| Figma: separate published library **"VCube"** | `Avatar` component set and `Profile` component (found via library search) | Loaded for inspection only; no instance placed |
| GitHub `aka-fukurou/vcube` | Full tree and history | Contains only `README.md` and `LICENSE` (2 commits). **No React, Tailwind, token, or test code exists yet.** |
| External design systems | Atlassian, Primer, Fluent 2, SAP Fiori, Spectrum, Salesforce SLDS, Carbon for IBM Products, Ant Design, Material, W3C/WAI | Web search only. See tool limitations in §7 |

---

## 1. Research summary

### 1.1 Source caveat (read first)

This environment's network policy blocked direct page fetches to every design-system host. That covers atlassian.design, primer.style, fluent2.microsoft.design, spectrum.adobe.com, sap.com, developer.salesforce.com, ant.design, m3.material.io, w3.org and cdn.jsdelivr.net. The findings below come from web-search excerpts of those official pages. They are not full-page reads. Exact pixel scales for several systems could not be confirmed and are marked "not confirmed". Allowing those hosts would let me verify them in Phase 2.

### 1.2 Documented best practices by research area

| Area | Documented finding | Source |
|---|---|---|
| Purpose | An avatar is "a thumbnail representation of an entity, such as a user or an organization" | [Spectrum Design Data](https://opensource.adobe.com/spectrum-design-data/components/avatar) |
| Purpose | Avatars are generally unnecessary when identity doesn't matter to the interaction | [ServiceNow Horizon](https://horizon.servicenow.com/components/now-avatar) (supplementary, not on the requested list) |
| Shape | Circle for people; square for products, business objects or organizations | [SAP Fiori web](https://www.sap.com/design-system/fiori-design-web/v1-154/ui-elements/avatar/usage), [SAP Fiori Android](https://www.sap.com/design-system/fiori-design-android/v26-1/components/avatars/usage), [Primer](https://primer.style/components/avatar) |
| Shape | Square = "non-human entities, such as bots, teams, or organizations" | [Primer (Rails docs)](https://primer.style/components/avatar/rails/beta) |
| Shape | Circle and square (rounded corners) both supported | [Fluent UI v9 Avatar spec](https://github.com/microsoft/fluentui/blob/master/packages/react-components/react-avatar/library/docs/SPEC.md), [SLDS lightning-avatar](https://developer.salesforce.com/docs/component-library/bundle/lightning-avatar/documentation) |
| Fallback | Image → initials → icon. Default placeholder is a gender-neutral person icon | [SAP Fiori](https://www.sap.com/design-system/fiori-design-web/v1-154/ui-elements/avatar/usage) |
| Fallback | `src`, `initials` and `fallback-icon-name` are separate inputs. A standard icon is used when no initials or label exist | [SLDS lightning-avatar](https://developer.salesforce.com/docs/component-library/bundle/lightning-avatar/documentation) |
| Fallback | Use generic avatars when the image is undefined | [Spectrum](https://spectrum.adobe.com/page/avatar) |
| Fallback | Initials render if the image fails or loads slowly | [Shopify Polaris](https://shopify.dev/docs/api/admin-extensions/2025-10/web-components/media-and-visuals/avatar) (supplementary) |
| Colour | Initials/icon support colour variants, with a "colorful" option that picks from predefined colours. The selection algorithm was not confirmed | [Fluent UI v9 spec](https://github.com/microsoft/fluentui/blob/master/packages/react-components/react-avatar/library/docs/SPEC.md) |
| Colour | Predetermined accent/text pairs that guarantee ≥ 3:1 contrast | [Genesys Spark](https://spark.genesys.com/latest/components/data-display/avatar/avatar-structure/usage-xLUSybzs) (supplementary) |
| Presence | Presence types: busy, focus, offline, online | [@atlaskit/avatar API report](https://cdn.jsdelivr.net/npm/@atlaskit/avatar@25.11.7/report.api.md) |
| Presence | Presence icons on avatars ≤ 32 px may be hard to perceive. Pair them with a text equivalent, such as a tooltip | [Fluent 2 Avatar (web)](https://fluent2.microsoft.design/components/web/react/avatar/usage) |
| Presence | Avoid badges on avatars smaller than size S | [SAP Fiori (older web version)](https://www.sap.com/design-system/fiori-design-web/v1-84/ui-elements/avatar/usage) |
| Groups | Stacked groups are capped at 5 avatars, using medium or small sizes. Beyond that, 5 are shown plus a "+N" avatar | [Atlassian Avatar group](https://atlassian.design/components/avatar-group/usage) |
| Groups | AvatarStack shows a minimum of 2 and a maximum of 4. Shape is circle or square. Avatars expand on hover (can be disabled) | [Primer AvatarStack](https://primer.style/product/components/avatar-stack/) |
| Groups | Layouts are spread (default), stack (overlapping) and pie (2–3 in one circle; can't show presence). Overflow goes to a popover list | [Fluent 2 AvatarGroup](https://fluent2.microsoft.design/components/web/react/core/avatargroup/usage) |
| Groups | Limit stacks to at most 6 | [SAP Fiori iOS](https://www.sap.com/design-system/fiori-design-ios/v26-1/components/avatars/usage) |
| Groups | `maxCount` is deprecated in favour of `max={{count}}`, and the overflow opens a popover | [Ant Design](https://ant.design/components/avatar/) |
| Interactive | Interactive avatars can carry an action badge (zoom, edit). iOS guidance: don't use an avatar for interactive icons; use a button instead | [SAP Fiori web](https://www.sap.com/design-system/fiori-design-web/v1-154/ui-elements/avatar/usage), [SAP Fiori iOS](https://www.sap.com/design-system/fiori-design-ios/v26-1/components/avatars/usage) |
| Interactive | Keyboard focus adds a ring to the avatar | [Spectrum](https://spectrum.adobe.com/page/avatar) |
| A11y | The avatar presents as a single `role="img"` element whatever it shows | [Fluent UI v9 spec](https://github.com/microsoft/fluentui/blob/master/packages/react-components/react-avatar/library/docs/SPEC.md) |
| A11y | Decorative presence/status images are hidden from assistive technology. Standalone Presence/Status get an accessible name | [Atlaskit changelog](https://atlaskit.atlassian.com/packages/design-system/avatar/changelog) |
| A11y | An avatar next to matching text is decorative (`alt=""`). Otherwise give it descriptive alt text | [Atlassian AUI (legacy)](https://aui.atlassian.com/aui/9.5/docs/avatars.html) |
| A11y | Decorative images take `alt=""`. Omitting `alt` makes some screen readers read the file name. Functional images describe the action, not the picture | [W3C WAI Images tutorial](https://www.w3.org/WAI/tutorials/images/), [Decorative images](https://www.w3.org/WAI/EO/Drafts/tutorials/images/decorative) |
| A11y | SC 2.5.8 (AA): pointer targets of at least 24 × 24 CSS px, or enough spacing. 44 × 44 is AAA (2.5.5) | [W3C Understanding 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum) |
| i18n | RTL mirrors the badge position | [SAP Fiori](https://www.sap.com/design-system/fiori-design-web/v1-154/ui-elements/avatar/usage) |
| Performance | Load a smaller image source based on the rendered size | [Primer GitHubAvatar](https://primer.style/product/internal-components/github-avatar/) |
| Sizes | Five predefined sizes (XS–XL) | [SAP Fiori](https://www.sap.com/design-system/fiori-design-web/v1-154/ui-elements/avatar/usage) |
| Sizes | x-small to large | [SLDS](https://spring-20.lightningdesignsystem.com/components/avatar) |
| Sizes | 16 px and 20 px sizes were removed in design review | [Carbon IBM Products issue #2233](https://github.com/carbon-design-system/ibm-products/issues/2233) |
| Sizes | AvatarGroup spans 16–128, default 32 | [Fluent UI](https://fluentuipr.z22.web.core.windows.net/pull/36784/docs/react/components/avatar-group) |
| Sizes | A 20 px size was added as UNSAFE_xsmall | [Atlaskit changelog](https://atlaskit.atlassian.com/packages/design-system/avatar/changelog) |
| Sizes | Exact Atlassian and Primer React pixel scales: **not confirmed** | — |
| Sizes | 40 px leading avatar in list items | [Material Web list](https://material-web.dev/components/list) (M3 avatar page not confirmed) |
| AI identity | Agents need clear visual, linguistic and functional AI markers. Use symbolic icons, not faces or human names | [Microsoft Design — responsible agent design](https://microsoft.design/articles/principles-for-responsible-agent-design/) |
| AI identity | Use a disclosure badge where AI might be mistaken for a person | [Shape of AI — Avatar](https://www.shapeof.ai/patterns/avatar) |
| AI identity | Name agents by function ("renewals"), not human job titles | [Salesforce — AI agent design](https://www.salesforce.com/blog/ai-agent-design/) |
| AI identity | Distinct avatars helped users attribute contributions in multi-agent work | [ACM study](https://dl.acm.org/doi/full/10.1145/3800645.3812981) |
| Carbon | Carbon core has no Avatar. Carbon for IBM Products has UserAvatar (renamed from UserProfileImage). Tooltips can make it interactive, which raised an accessibility issue | [Issue #4021](https://github.com/carbon-design-system/ibm-products/issues/4021), [Issue #4297](https://github.com/carbon-design-system/ibm-products/issues/4297), [Issue #6786](https://github.com/carbon-design-system/ibm-products/issues/6786) |

### 1.3 Topics with no strong documented consensus (handled in Phase 2)

Deterministic colour algorithms, non-Latin initials, duplicate initials, deleted/inactive users, privacy, and density behaviour. None were documented in the excerpts I could access. I'll treat these as design decisions and label them **[RECOMMENDATION]** when I propose them.

---

## 2. Competitive comparison matrix

"—" = not found in accessible sources. "?" = not confirmed.

| System | Shapes | Fallback | Colour for initials | Presence/status | Group + overflow | Notable accessibility rule |
|---|---|---|---|---|---|---|
| Atlassian | Circle; square for projects/containers | ? | ? | Yes: online, busy, focus, offline | Stack max 5, then "+N"; grid 11 + "+N" | Decorative presence hidden from assistive technology; standalone presence named |
| Primer (GitHub) | Circle for people; square for orgs, bots, teams | — | — | — | AvatarStack 2–4, expands on hover | — |
| Fluent 2 | Circle + rounded square | Image → initials → icon | Predefined "colorful" palette | Presence badge; active ring | Spread / stack / pie; popover overflow | Single `role="img"`; text equivalent for presence at ≤ 32 px |
| SAP Fiori | Circle (people), square (objects) | Image → initials → neutral person icon | ? | Action badge on interactive avatars; none below S | iOS: stack ≤ 6 | Alt text required; RTL mirrors badge |
| Spectrum | ? | Generic avatar | — | — | Avatar group exists | Focus ring when interactive |
| Salesforce SLDS | Square (default), circle | `src` → `initials` → `fallback-icon-name` | ? | — | Group image modifier | `alternative-text` attribute |
| Carbon (IBM Products) | Circle | Icon (user/group); initials proposed as default | Pattern doc (internal) | — | — | Interactive-with-tooltip issue |
| Ant Design | Circle, square | Image → text → icon | — | Via Badge | `max={{count}}` + popover | — |
| Material | No dedicated M3 avatar component confirmed; 40 px list leading avatar | — | — | — | — | — |

**Patterns most systems agree on:**

1. Fallback order is image → initials → generic icon.
2. Shape carries meaning: circle for a person, square for a non-person.
3. Presence is an optional add-on on top of the avatar, and should not be the only signal.
4. Groups cap visible avatars at about 4–6 and show "+N" with an accessible list of the rest.
5. An avatar beside a visible name is decorative.

---

## 3. Existing VCube audit

### 3.1 Inventory of avatar-like elements [VERIFIED-FIGMA]

| # | Location | What exists | Size / tokens | Notes |
|---|---|---|---|---|
| A1 | Patterns / Notifications › Prototype · Desktop › App header (9 frames A1–B4) | `ELLIPSE "Avatar (placeholder)"` | 32 × 32; fill `color/surface/subtle`, stroke `color/border/subtle` 1 px | Header 64 px, gap 16. No initials, image or name. Accessible name and interaction not specified |
| A2 | Components / Branding › Logo Container review › Desktop header 1280 (4) | `ELLIPSE "Avatar (placeholder)"` | 32 × 32; fill bound to a variable that resolves to **#7189A7**, a different colour from A1 | Inconsistent with A1 and A3 |
| A3 | _Exploration / Left Navigation, Phases 2–5 (28; not production) | `ELLIPSE "Avatar"` inside `FRAME "Profile"` (24 desktop) | Avatar 32 × 32 (same tokens as A1); Profile 161 × 36, horizontal, gap `space/2` (8). Name "Paul Smith" = `Heading/Group` (Inter Semi Bold 14) + `color/text/primary`; role "Supply Chain Planner" = `Meta/Default` (12) + `color/text/secondary` | Global header here is **56 px** vs **64 px** in A1/Logo Container. Tablet 768 / Mobile 375 show the avatar only, with no name. Exploration notes: "Profile menu → My Account, Sign out" |
| A4 | Patterns / Data Table › Example C "Assigned to" column; "Approver" role | `Data Table/Cell content/Primary and secondary`: name + role, **text only** | — | Unassigned shows "—" (Empty preset). Example A has an "Assign" bulk action. The Data Table component description cites "user + role" as a use of this cell |
| A5 | Notification Center / Task item, Update item | `Icon` instance-swap shows the *item type* (e.g. `inventory_2`). No sender avatar | 16 px icons from **Material Design Icons (Community)**, Outlined | AI items carry an **`AI icon` (`auto_awesome`)** and a **"Needs your approval"** tag on `color/status/info/background`. This is an existing AI-identity precedent, and it uses icon + text rather than an avatar |
| A6 | Cards | "Row · Account manager" | Text row | No avatar |
| A7 | Indicators / Badge | `Type=Dot` documented as "presence only, 8 px"; `Show cutout` 2 px ring in `badge/cutout` → `color/surface/default` | `badge/size/dot` = 8 | The Dot exists, but **nothing consumes presence** today. The rule "a badge never carries meaning alone" is already documented |
| A8 | Indicators / Tooltip | Hover + focus tooltip, max 240 px, WCAG 1.4.13 spec | `tooltip/*` | Reusable for group overflow and avatar-only names |
| A9 | Branding / Logo Container | Header (home link, 44 px hit area) and Card (static) placements for **app/customer brand** logos | `logo-container/*` | Covers the *tenant brand* only. Trading-partner identities in lists are a different job |
| A10 | Separate library **"VCube"** › `Avatar` | Component set `Type = Photo / Initial`, **48 px only** | Fills `#E7F1FF` / `#F8FBFF`, radius 9999; token binding not verified | No description, one size, no icon fallback. Appears to be a legacy or product-file asset |
| A11 | Separate library **"VCube"** › `Profile` | Avatar 48 + "Full Name" (16 Bold) + "Title" (14 Regular), `#273241` | 133 × 48 | Conflicts with the newer A3 pattern (32 px; Heading/Group + Meta/Default) |

There is **no Avatar component** in the VCube Design System file itself.

### 3.2 Reusable foundations [VERIFIED-FIGMA]

| Need | Existing asset |
|---|---|
| Size scale | Primitives `size/24, 28, 32, 40, 44, 48, 56, 64`. **There is no `size/20`.** |
| Shape | `radius/full` (9999) → semantic `radius/pill`. Square option: `radius/small` (4), `radius/control` (6) |
| Neutral surfaces | `color/surface/subtle` (neutral/100 · dark neutral/800), `color/border/subtle`, `color/text/primary` / `secondary` |
| Colour ramps for identity palettes | Primitives blue, neutral, magenta, green, amber, red, teal, violet, forest (50–950). New *semantic/component aliases* would be needed; **no new primitives** |
| Brand / white-label | `Brand` collection, modes VCube (blue) and Custom (forest) |
| Typography | `Label/Status` (Medium 12), `Label/Status strong` (Semi Bold 12), `Label/Control` (Medium 14), `Heading/Group` (Semi Bold 14), `Label/Control Large` (Medium 18), `Meta/Default` (12). **Smallest font size is 12**, so initials cannot go smaller without a new token |
| Interaction | `Focus/Ring` effect, `color/focus/ring`, `focus/ring-width` / `ring-offset` (2/2), `input/target/min-size` (Pointer 24 · Touch 44), Icon Button, Action Menu |
| Density | `density/table/row/min-height` (48 / 32 / 64), `density/list/item/min-height` (48 / 32 / 64), `density/menu/item/min-height` (44 / 32 / 48) |
| Status | `color/status/{neutral, info, success, warning, danger}/{background, text, border, icon}`, Badge Dot |
| Icons | Material Design Icons (Community): `account_circle`, `perm_identity` (person fallback), `auto_awesome` (already used as the AI icon) |
| Documentation | Documentation Framework v1.0: Standard / Extended / Advanced layouts, numbered batch sections, and evidence labels (VERIFIED / SPECIFIED / NEEDS A PERSON) |

### 3.3 Evaluation of the current implementation

| Criterion | Rating | Finding |
|---|---|---|
| Visual consistency | ✗ | Three different treatments: A1/A3 subtle grey with a border, A2 slate #7189A7, A10 light blue |
| Size consistency | △ | The DS consistently uses 32 px in the header. The legacy library is 48 px only |
| Alignment | △ | Header heights differ (56 vs 64 px). The profile block is vertically centred and well spaced |
| Information hierarchy | ✓ | The A3 name + role block uses the correct existing styles |
| Image treatment | ✗ | No image, crop or fallback behaviour is defined anywhere |
| Accessibility | ✗ | The header avatar is the visual trigger for the profile menu, but has no accessible name, focus state or 24 px target defined. The A1 boundary (neutral/100 fill + neutral/200 stroke on white) is very low contrast; this needs checking against 1.4.11 once it is a control |
| Theme compatibility | △ | A1/A3 are token-bound, so they theme correctly. A10/A11 token binding is unverified |
| Token usage | △ | A1/A3 good; A2 uses a different variable; A10/A11 unknown |
| Component reuse | ✗ | Placeholders are raw ellipses, so nothing propagates |
| Scalability / maintainability | ✗ | Two competing "Profile" definitions in two libraries |

**Strengths to keep:**

- 32 px in the header.
- Name + role styles (`Heading/Group` + `Meta/Default`, gap `space/2`).
- Neutral, token-bound surfaces.
- Avatar-only treatment on tablet and mobile.
- The text-first assignee cell in tables.
- The existing AI marker (`auto_awesome` + "Needs your approval").
- The Badge cutout pattern.

---

## 4. Prioritised design opportunities [RECOMMENDATION]

1. **P1: Foundational Avatar.** It replaces all placeholder ellipses with one token-bound component: image → initials → icon. The highest-traffic placement is the app header.
2. **P1: Profile trigger in the header.** Compose Avatar (+ optional name/role) inside an accessible button that opens the existing Action Menu pattern (My Account, Sign out). This reconciles A1, A3 and A11.
3. **P1: Human vs AI identity.** Extend the existing `auto_awesome` precedent into an AI identity treatment. Never use a face or initials, always pair it with a text label, and give it a distinct shape. This aligns with Microsoft and Shape of AI guidance and avoids AI being indistinguishable from people.
4. **P2: Avatar + user info pattern.** Use it in tables, lists, activity history and user selection. It extends the existing "Primary and secondary" cell; it does not replace it.
5. **P2: Resolve the legacy "VCube" library Avatar and Profile.** Deprecate them or map them to the new component, so there is one source of truth.
6. **P3, conditional: Avatar Group.** Only if a confirmed collaboration surface exists.
7. **P3, conditional: Presence.** Only with a confirmed real-time presence source. The Badge Dot already exists for it.
8. **P3, conditional: Organization identity.** Only if trading-partner logos are a product requirement. It must not overlap with Logo Container.

---

## 5. Use-case validation

| Candidate use case | Evidence in VCube | Recommendation |
|---|---|---|
| User profile (header) | Strong (A1, A2, A3, A11) | **Include in v1.** Interactive, via composition |
| Task ownership / table owner / approver | Present as text-only cells (A4) | **Include in v1**, *optional* small avatar beside the name. The text stays primary and the avatar is decorative |
| Activity history | Not in the file | **Include as a pattern** (Avatar + name + action). Confirm the product need |
| User selection (assign) | "Assign" action exists (A4) | **Include** as Select/Multi-select option content. Phase 2 composition |
| AI identity | Strong (A5: AI icon, "Needs your approval", AI proposal notifications) | **Include in v1** |
| Notifications sender | Items show the *type* icon, not the sender (A5) | **Do not add now.** It would compete with the priority and type icons. Revisit for Updates authored by people |
| Collaboration participants | No evidence. Internal/External Exchange nav exists | **Defer**: Avatar Group is conditional |
| Organization identity (buyer, seller, partner) | Only tenant branding (A9) | **Defer.** Decide in Phase 2 whether partner logos exist in data |
| Presence / availability | Badge Dot exists; no data source known | **Exclude from v1** |

---

## 6. Preliminary component scope [RECOMMENDATION, refined in Phase 2]

**In scope (v1):**

1. **Avatar** (foundational, presentational)
   - Content: Image / Initials / Icon, with runtime fallback.
   - Identity: Person (circle) / AI (distinct shape and icon, never a photo or initials).
   - Organization (square) is reserved but not built until confirmed.
   - Sizes: **24 · 32 · 40 · 48 · 64**, all existing `size/*` primitives. This needs **no new size tokens**, and the smallest initials stay at 12 px (`Label/Status`).
   - **20 px dropped** unless a real need appears. It would need a new `size/20` and a sub-12 px font, and Carbon removed its 16/20 px sizes after review. Compact table rows (32 px) fit a 24 px avatar.
2. **Avatar + User info** (composite pattern): horizontal name + secondary line, using existing styles; vertical variant only if a profile page needs it.
3. **Interactive usage by composition**: an Avatar inside an existing button or trigger, such as the header profile menu. No interactive states on the base Avatar.

**Conditional (needs your confirmation):** Avatar Group, presence status, organization avatars.

**Out of scope:** profile upload/editing, per-user custom colours, replacing Logo Container.

**Likely new tokens (proposed in Phase 2/4, not created):** `avatar/*` component aliases (background, foreground, border per identity colour) that point to existing primitives. Brand-independent, so they don't shift with Custom themes.

---

## 7. Tool limitations

| Tool | Status |
|---|---|
| Figma MCP | Full read access. All inspection was read-only. One library component set and one component were *loaded* (`importComponent*ByKeyAsync`) for inspection; no instance was placed on the canvas. |
| Network | Direct fetches to every design-system documentation host are blocked by this environment's policy. Research relied on search excerpts. |
| GitHub | Repo access works. The repo is empty apart from README/LICENSE, so Phase 7 is greenfield and there are no code conventions to inherit. |
| Product screens | Only the Figma mockups were available. No live product, analytics or user research. |
| Other connectors | Atlassian, Notion, Linear and Slack connectors failed to connect (proxy). Not required for this phase. |

---

## 8. Design decision log (draft)

To be moved into the Figma `_Documentation Framework` as a new batch section once you approve. Nothing has been written to Figma.

| ID | Decision (proposed) | Rationale | Status |
|---|---|---|---|
| AV-001 | Size scale 24/32/40/48/64; no 20 px | Reuses `size/*`; 12 px minimum type; matches 32 px header precedent | Proposed |
| AV-002 | Fallback image → initials → icon | Consensus across Fiori, SLDS, Fluent, Spectrum | Proposed |
| AV-003 | Avatar is presentational; interaction by composition | Fiori iOS guidance; matches Logo Container / Icon Button ownership model | Proposed |
| AV-004 | AI identity never uses a face or initials; always paired with a text label | Microsoft Design, Shape of AI; existing `auto_awesome` precedent | Proposed |
| AV-005 | Presence, Group and Organization deferred | No data source or confirmed use case in VCube | Proposed |
| AV-006 | Identity colours independent of Brand mode | Keeps recognition stable across white-label themes | Proposed |
| AV-007 | Avatar beside a visible name is decorative (`alt=""`) | W3C WAI, Atlassian | Proposed |

---

## 9. Revision 1: stakeholder answers (2026-12-07)

| Q | Answer | Effect on scope |
|---|---|---|
| 1 | Asked for rationale (20 px, groups) | Rationale added below. Recommendation unchanged on 20 px; groups move to "architecture now, build when confirmed" |
| 2 | SSO is likely a must | SSO supplies **identity** (name, email, often a photo, e.g. the OIDC `picture` claim or the IdP's profile photo), not **presence**. The image → initials path should assume IdP-sourced photos and names. Presence still needs a real-time source (e.g. chat connection or activity), so it stays deferred. Status slot reserved so adding it later is non-breaking |
| 3 | No organization avatars | Removed from scope. Logo Container stays the only organization identity |
| 4 | Deprecate legacy "VCube" Avatar/Profile | Logged. Executed only after Phase 4 approval; needs access to that library's file |
| 5 | Header = 64 px | Logged. Avatar 32 px inside a ≥ 44 px trigger fits (matches Logo Container 44 px link in a 64 px header) |
| 6 | Collaboration: potentially | Avatar Group defined at architecture level in Phase 2; built only when a surface is confirmed |
| 7 | AI identity: potentially, in a chat interface | AI identity stays in v1 core. Chat adds message-author avatars (AI and human), so the chat context becomes a Phase 2/3 use case |
| 8 | Decision log in Figma: OK | Written to `_Documentation Framework` as a new batch section after Gate 1 approval |

### 9.1 Why no 20 px (evidence)

- No `size/20` primitive exists. Adding one changes shared foundations.
- The smallest text style is 12 px (`Label/Status`, `Meta/Default`). Two initials at 12 px Medium need roughly 15–18 px of width. A 20 px circle has about 14 px of usable inner width, so 20 px would force one initial or a new sub-12 px font token.
- The table case is already covered. Compact rows are 32 px with 4 px vertical cell padding, which leaves exactly 24 px of content height, so a 24 px avatar fits every density.
- External signal: Carbon for IBM Products removed its 16/20 px sizes after review; Atlassian marks 20 px as `UNSAFE_xsmall` and excludes it from AvatarGroup.
- Cost asymmetry: adding a size later is non-breaking; removing one after adoption is breaking.
- The case *for* 20 px: inline use beside 14/20 text (Body/Compact, Data/Value), where it matches the line height. A 24 px avatar beside a 20 px text line still aligns by centring in a flex row; that is the trade-off.

### 9.2 Why groups were deferred (and the revised position)

- There was no confirmed surface. Overlap, maximum count and overflow behaviour all depend on the context.
- The "+N" overflow must reveal the hidden people to keyboard and screen-reader users. VCube has no suitable container for that today. Tooltip must not hold interactive content and is not suited to lists; Action Menu is for commands, not people. Groups therefore depend on a new popover or disclosure pattern.
- Revised: make the foundational Avatar group-ready now (overlap ring reusing the `badge/cutout` approach, stacking order, size limits) and specify Avatar Group in Phase 2. Build it once collaboration or chat participants are confirmed.

### 9.3 Decision log update

| ID | Decision | Status |
|---|---|---|
| AV-001 | Size scale 24/32/40/48/64; no 20 px | Proposed (rationale §9.1) |
| AV-005 | Presence deferred, with a reserved status slot; Avatar Group spec in Phase 2 and build gated | Revised |
| AV-008 | No organization avatars; Logo Container owns organization identity | Decided by stakeholder |
| AV-009 | Deprecate legacy "VCube" library Avatar and Profile | Decided by stakeholder; execution gated to Phase 4 |
| AV-010 | App header height 64 px | Decided by stakeholder |
| AV-011 | Identity data assumed from SSO/IdP (name, email, optional photo) | Proposed |
| AV-012 | Chat interface (AI and human authors) added as a candidate use case | Proposed |
