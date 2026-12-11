# Left Navigation · Phase 2 · Information architecture and interaction strategy

Status: **Phase 2 complete, waiting for Approval Gate 2.** Draft record, not committed to GitHub.
Date: 6 Dec 2026. Input: Phase 1 (approved 6 Dec 2026).

## Figma

File: VCube Design System V2 (`1OLnZ429JTxcZNLf3Ch1U9`), new page **`_Exploration / Left Navigation`** (`701:45`), section `708:1591` "Left navigation · Phase 2 · IA and interaction exploration (not production)".

| Board | Node | Content |
| --- | --- | --- |
| Read me | `701:46` | Status, inputs, legend (destination vs group vs in-context page) |
| 01 · IA | `701:64` | Proposed IA, global header utilities, in-context pages, IA notes |
| 02 · Behavior | `702:45` | Container states by width, URL-derived current location, state table, keyboard model, edge rules |
| Wireframe parts | `703:45` | Local components `_Wire/…` (header, header with domains, content, content with local navigation). Exploration only, not library assets |
| 03 · Concept A | `704:45` | Enhanced collapsible sidebar: expanded (256 px) and rail (80 px) with flyout |
| 04 · Concept B | `707:505` | Rail + contextual pages panel (80 + 224 px) and panel hidden with overlay |
| 05 · Concept C | `707:1075` | Domains in the header + contextual sidebar (224 px) and in-page link bar |
| 06 · Comparison | `708:1454` | 12-criterion matrix and recommendation |

Production pages, components, variables and styles were not touched. Wireframes are greyscale with hard-coded neutral values on purpose (low fidelity); tokens come in Phase 3.

## Proposed IA

- Global Dashboard (destination)
- Internal Exchange (group): Overview, Matches, Transfer Orders, Reports
- External Exchange (group): Overview, Matches, Orders, Reports
- Analytics (destination)
- Settings (destination, pinned to the bottom; its sub-pages are in-page local links: Data import, Internal Exchange settings, External Exchange settings)
- Global header: customer logo (home link), search, notifications, help, profile menu (My Account, Sign out)
- Detail pages (match, order and transfer-order details) are not navigation items: list page keeps the indicator (`aria-current="true"`), breadcrumb ends with `aria-current="page"`.

Reports vs Analytics: distinct only if Analytics is cross-domain trend analysis and Reports are domain-scoped operational records. Otherwise fold Reports into Analytics with a domain filter (decision D3).

## Comparison (expert judgment, 1–5; not user-tested)

| Criterion | A | B | C |
| --- | --- | --- | --- |
| Discoverability | 5 | 4 | 4 |
| Navigation efficiency | 4 | 4 | 4 |
| Information hierarchy | 3 | 5 | 4 |
| Cross-domain switching | 4 | 3 | 5 |
| Workspace (1440 px) | 4 (82% / 94%) | 2 (79% / 94%) | 5 (84% / 100%) |
| Learning curve | 5 | 3 | 2 |
| Scalability | 4 | 5 | 2 |
| Accessibility | 5 | 4 | 4 |
| Responsive behavior | 4 | 3 | 2 |
| Role-based navigation | 5 | 4 | 4 |
| Implementation complexity | 5 | 2 | 3 |
| Future AI panel | 4 | 3 | 5 |
| **Total /60** | **52** | 42 | 44 |

## Recommendation

**Concept A, adaptive collapsible sidebar**: expanded 256 px ↔ rail 80 px with visible short labels; groups expand inline, or as a flyout in the rail; automatic rail when the AI panel needs space. The hybrid hypothesis is partly adopted: header ✔, rail ✔, AI accommodation ✔, separate contextual column ✗.

## Decisions requiring approval (Gate 2)

| ID | Decision | Recommended |
| --- | --- | --- |
| D1 | Navigation model | Concept A |
| D2 | IA and labels (Overview, Matches, Transfer Orders / Orders, Reports) | As board 01 |
| D3 | Reports vs Analytics | Keep both with the purposes above, pending product confirmation; else fold |
| D4 | Settings | Single destination with in-page local links; My Account to the profile menu |
| D5 | Customer logo placement | Global header (survives rail and mobile); “Powered by vantagecube” at the bottom of the expanded navigation |
| D6 | Responsive | Existing breakpoints only (768, 1024); user-chosen expanded/rail above 1024; overlay on tablet; drawer on mobile |
| D7 | Rail labels | Short visible labels under icons, never icon-only |
| D8 | Group expansion | Auto-expand the current group; several groups may be open; no auto-collapse |
| D9 | AI panel | Automatic rail when content would fall below ~960 px (to test) |
