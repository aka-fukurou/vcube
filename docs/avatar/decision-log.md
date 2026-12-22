# Avatar decision log

Source of truth for AV-001 to AV-055: the Figma frame `Documentation / Standard / Avatar — Decision log` (`824:32845`, `_Documentation Framework`, section 14). This file mirrors it, plus the Phase 7 entries (AV-056 onward), which are recorded here first. AV-061 is also in the Figma log.

Evidence labels: VERIFIED (read or rendered in the file or code), DOCUMENTED (public design-system documentation), SPECIFIED (written down, not yet testable), NEEDS A PERSON (cannot be verified by tooling).

| ID | Decision | Rationale and evidence | Status |
| --- | --- | --- | --- |
| AV-001 | Size scale 24 / 32 / 40 / 48 / 64 px; no 20 px | Reuses `size/*` primitives. Smallest type is 12 px, so two initials do not fit 20 px. Compact table rows leave exactly 24 px. | Approved · Gate 1 |
| AV-002 | Fallback order: image → initials → generic icon | SAP Fiori, Salesforce SLDS, Fluent 2, Spectrum (DOCUMENTED). | Approved · Gate 1 |
| AV-003 | Avatar is presentational; interaction only by composition | Same ownership model as Notification Button and Logo Container. | Approved · Gate 1 |
| AV-004 | AI identity never uses a face or initials and is always paired with a text label | Microsoft Design, Shape of AI (DOCUMENTED). Existing `auto_awesome` icon plus "Needs your approval" tag. | Approved · Gate 1 |
| AV-005 | Presence deferred; status slot reserved | SSO supplies identity, not presence. No real-time source confirmed. | Approved · Gate 1 |
| AV-006 | Identity colours independent of Brand mode | Keeps people recognisable across VCube and Custom themes. | Approved · Gate 1 |
| AV-007 | Avatar beside a visible name is decorative (empty alt) | W3C WAI images tutorial; Atlassian (DOCUMENTED). | Approved · Gate 1 |
| AV-008 | No organization avatars; Logo Container owns organization identity | Product owner decision. | Decided · stakeholder |
| AV-009 | Deprecate the legacy "VCube" library Avatar and Profile | Conflicting 48 px definitions. Executed only after Gate 4; **not yet done**. On 18 Dec 2026 the deprecation was deferred: the legacy Avatar and Profile stay in the library for now, with no date set. | Decided · stakeholder · deprecation deferred 18 Dec 2026 |
| AV-010 | App header height is 64 px | Resolves 56 px (Left Navigation exploration) vs 64 px (Notifications, Logo Container). | Decided · stakeholder |
| AV-011 | Identity data comes from SSO / IdP: name, email, optional photo | Enterprise SSO expected. | Approved · Gate 1 |
| AV-012 | Chat (person ↔ person and person ↔ AI) is a candidate use case | Raises the priority of Group and Presence. | Decided · stakeholder |
| AV-013 | Size names X-small 24 · Small 32 · Medium 40 · Large 48 · X-large 64 | Aligns with Button Small 32 / Medium 40 / Large 48. | Approved · Gate 2 |
| AV-014 | Circle for both Person and AI; no free Shape property. AI is told apart by content (icon only), treatment and a mandatory text label | Stakeholder chose round at Gate 2. | Decided · stakeholder |
| AV-015 | Family: Avatar, Avatar/Identity, Avatar Button in v1; Avatar/Group and Presence specified, build gated | "Avatar Button" named by the stakeholder. | Approved · Gate 2 |
| AV-016 | Avatar size never changes with density; containers choose | Badge precedent; Compact row content height is 24 px. | Approved · Gate 2 |
| AV-017 | Initials: at most 2 graphemes, override first, script-aware; icon when the name has no letters | No Western name-order assumption; grapheme-safe. | Approved · Gate 2 |
| AV-018 | Deterministic colour keyed on an immutable user ID | Colour stays stable across sessions. | Approved · Gate 2 |
| AV-019 | Group: 4 slots including "+N"; one accessible name; members not individually focusable | Primer 2–4, Atlassian 5, SAP Fiori ≤ 6 (DOCUMENTED). | Approved · Gate 2 |
| AV-020 | New Data Table/Cell content/Person; the existing Primary and secondary cell stays unchanged | Protects a production component. | Approved · Gate 2 |
| AV-021 | Lifecycle: deleted = icon + "Former user"; inactive = normal avatar + text; unassigned = "—" | State is never shown by colour alone. | Approved · Gate 2 |
| AV-022 | Extend Action Menu/Surface with an optional identity header for the account menu | Tablet and mobile show only the avatar. | Approved · Gate 2 |
| AV-023 | Optional leading Avatar (X-small) on Select/Option and Multi-select/Option | Assignment and approver pickers. | Approved · Gate 2 |
| AV-024 | CJK and similar scripts: one character, or the icon, unless a short form is supplied | Confirmed in AV-034. | Approved · Gate 3 |
| AV-025 | Three directions explored (A Minimal enterprise, B Semantic identity, C Hybrid identity), Light and Dark | Page `_Exploration / Avatar`. Exploration only. | VERIFIED (rendered) |
| AV-026 | Recommend Direction C: neutral for a single person, tinted where several people appear | Status colour stays loudest on dense screens. | Approved · Gate 3 (AV-033) |
| AV-027 | Identity tints use hue 100/800 pairs (Light) and 800/100 (Dark) from existing primitives | ≥ 8.37:1. | Approved · Gate 4 |
| AV-028 | AI avatar in C: info-tint disc, sparkle icon, mandatory "AI" label | Matches the "Needs your approval" tag. | SPECIFIED, measured in Phase 5 |
| AV-029 | Avatar Button hover and pressed use neutral surface tokens | Finding: existing ghost hover/pressed tokens resolve to light fills in Dark. Not changed. | VERIFIED (rendered) |
| AV-030 | Group overlap of 25% clipped initials | Resolved by AV-038. | VERIFIED · fixed |
| AV-031 | No avatars in Notification Center items | The existing AI icon and tags carry the cue. | Approved · Gate 3 |
| AV-032 | Font fallback for CJK and Arabic glyphs must be specified | Inter has no CJK glyphs. | NEEDS A PERSON |
| AV-033 | Gate 3: Direction C approved | "Direction C". | Approved · Gate 3 |
| AV-034 | Gate 3: no avatars in Notification Center items; CJK one character; group overlap redesigned | "Agreed". | Approved · Gate 3 |
| AV-035 | Tint hues: teal, violet, magenta, forest (blue dropped: it collides with the AI info tint) | Kept at Gate 4. | Approved · Gate 4 |
| AV-036 | 8 Semantic variables `color/identity/{teal,violet,magenta,forest}/{background,text}` | Primitives has one mode and cannot switch with theme. | VERIFIED |
| AV-037 | Avatar set: Size (5) × Identity × Content × Color = 40 variants | Alternatives add parts or tokens for no gain. | VERIFIED (rendered) |
| AV-038 | Avatar/Identity (3 sizes) and Avatar/Group (3 sizes × Overflow; overlap 2 / 4 / 6 px) | Resolves AV-030. | VERIFIED (rendered) |
| AV-039 | Avatar Button: Layout × State × Expanded = 16 variants; focus ring is a child rectangle; Expanded reuses `notification-button/background/expanded` | Icon Button precedent. | VERIFIED (rendered) |
| AV-040 | Additive, default-off: "Show avatar" on Select and Multi-select options; "Show identity header" on Action Menu/Surface | Existing instances unchanged. | VERIFIED (rendered) |
| AV-041 | New Data Table/Cell content/Person | Approved at Gate 2. | VERIFIED (rendered) |
| AV-042 | Phase 4 did not do: contrast and accessibility checks, density and theme checks, docs, publish, legacy deprecation, GitHub | Planned for Phases 5 to 7. | Open |
| AV-043 | Contrast (computed): neutral initials 4.76:1 (Light), tints 8.37 to 9.23:1, AI icon 5.81:1, AI label 10.39:1, focus ring ≥ 3.53:1, pressed border ≥ 7.39:1 | WCAG 2.2 relative luminance on resolved variables. | VERIFIED (computed) |
| AV-044 | The neutral disc has low contrast against its surface (1.18:1 Light, 1.30:1 Dark); decorative, the initials or icon carry identity | Always provide a visible or accessible name. | Accepted · Gate 5 |
| AV-045 | Initials overflow the circle at X-small; rule: first character only when wider than 20 px (X-small) or 26 px (Small); overflow cap "9+" at X-small | Measured. | Approved · Gate 5 |
| AV-046 | Fixed: person cell fills its width and wraps | Found by placing it in Data Table/Cell in all densities. | VERIFIED (re-rendered) |
| AV-047 | Density: name only is exactly 32 / 48 / 64 px; with a secondary line 44 / 60 / 68 px | Measured. | VERIFIED (measured) |
| AV-048 | Tints and AI do not depend on Brand; Avatar Button Expanded follows the brand | Rendered in Dark with Custom. | VERIFIED (rendered) |
| AV-049 | Avatar Button at least 44 × 44 in all 16 variants | WCAG 2.5.8. | VERIFIED (measured) |
| AV-050 | Quality audit: variable-bound, text styles, names, descriptions | Script audit. | VERIFIED (audited) |
| AV-051 | Not verifiable in Figma: screen reader, keyboard order, RTL, forced colours, 200% text, reduced motion | Specified in descriptions. | OPEN |
| AV-052 | Gate 5: initials fit rule approved | Resolves AV-045. | Approved · Gate 5 |
| AV-053 | Gate 5: neutral-disc risk accepted; code-side accessibility and behaviour tests revisited later | "Haven't test yet. But we can loop back later". | Accepted · tests OPEN |
| AV-054 | Gate 6: documentation (10 modules) and the code API proposal approved; Phase 7 may start | "Approved". | Approved · Gate 6 |
| AV-055 | Gate 6: Avatar addendum modules added to the Select, Multi-select, Action Menu and Data Table docs (live copies on the Components pages) | "Yes please". Additive. | Approved · Gate 6 |
| AV-056 | Phase 7 base: stacked on `claude/funny-cannon-kkeh2w` (Left Navigation, parity 444 / `0xc489bc32`), the newest line of the unmerged PR stack. Figma was 452 variables; the difference was exactly the 8 identity variables. | Same pattern as Left Navigation. Synced to 452 / `0x76e8e538`, equal in Figma and code. | VERIFIED |
| AV-057 | Synced the Figma text style `Label/Control Large` (18/24, 500) as `type.label.control-large`, used by Large initials. The Left Navigation handoff had left it unsynced. | It is bound to existing primitives (`font/size/18`, `font/line-height/24`, `font/weight/500`), so no variable changed. | VERIFIED |
| AV-058 | Code API follows the Gate 6 proposal with these changes: no `icon` override (not in Figma); added `label` (accessible name when no name is given); `AvatarIdentity.size` is `sm`/`md`/`lg`; `AvatarGroup` members default to `identityColor="auto"`; `AvatarButton.showName` is `true`, `false` or `"auto"` (default; name from 1024 px). Added `PersonCell` for the Data Table. | Each follows a Figma property or a Gate 5 and Gate 6 rule. | Implemented |
| AV-059 | Select and Multi-select options take `avatar`; the avatar shows in the custom popup only (a native `<select>` cannot draw it). Action Menu takes `identity` and a `trigger` render prop so an Avatar Button can open it. | The Figma design shows the account menu opening from the Avatar Button; the existing Action Menu owned its trigger. The `trigger` prop is additive and the default button is unchanged. | Implemented · `trigger` prop approved 17 Dec 2026 |
| AV-060 | Phase 7 tests: unit tests (identity tokens alias hues only and never the brand slot; 4 themes × contrast pairings; Label/Control Large) and 39 browser checks on the Avatar page. Screen-reader output, forced-colours mode, RTL mirroring, 200% text resize and reduced motion are **not** tested. | AV-053 stays open. | Tests pass · accessibility OPEN |
| AV-061 | Avatar Button gets its own Standard documentation (6 modules, modeled on Notification Button) with a live copy next to the component in a new "Avatar Button Component" section on Components / Buttons. | Requested after an inspection: every sibling button has its own documentation and Avatar Button had none, only rows inside the Avatar documentation. The Avatar documentation and the component were not changed. Figma frame `Documentation / Standard / Avatar Button` (`1320:38079`, `_Documentation Framework`, section 19); live copy `1329:39963`. | Approved · documentation |
| AV-062 | Avatar Group works in right-to-left: the overlap uses a logical margin (`-ms-*` instead of `-ml-*`) and the overflow chip is `dir="ltr"` so "+4" and "99+" are not flipped. | Found while planning the AV-053 tests (case D1). In right-to-left the first two members did not overlap (0 px instead of 2, 4 or 6) and the chip read "4+" and "+99". Two browser checks added (41 on the Avatar page). Safari and Firefox still to confirm. | Fixed · needs review |
