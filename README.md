# vcube

VantageCube page template: a consistent Global header, Left Navigation and a flexible workspace, from which a Global Dashboard, an Internal Exchange page or an External Exchange page is created. Persona: Supply Chain Planner.

The design source is the VCube Design System Figma file (`_Exploration / Page Template` page). Decisions D1–D14 are documented in [docs/page-template.md](docs/page-template.md).

## Run

No dependencies are needed to build or serve.

```bash
npm run build   # writes dist/
npm run serve   # http://localhost:4173
```

Preview hooks: `?theme=dark|light` and `?density=compact|spacious` on any page.

## Test

End-to-end checks use Playwright (`require('playwright')` must resolve; it is preinstalled in the cloud environment).

```bash
npm test
```

The checks cover the scroll model, header shadow, sticky rail, bottom anchoring, drawer focus behaviour, keyboard order, touch targets, pinned table columns, reflow at 320 px, dark theme and density.

## Layout

| Path | Purpose |
|---|---|
| `src/tokens/tokens.css` | Design tokens taken from the Figma variable collections (Primitives, Semantic Light/Dark, Responsive, Density, Input) |
| `src/css/page-template.css` | Shell, header, navigation, workspace, table, drawer and sheet styles |
| `src/js/page-template.js` | Scroll state, drawer, search, pages panel, overflow menu, tabs, filters sheet |
| `src/template/shell.mjs` | The shared page template (slots: breadcrumb, title, meta, actions, filters, tabs, content, dialogs) |
| `src/pages/*.mjs` | Global Dashboard, Internal Exchange, External Exchange and Order details built from the template |
| `scripts/` | Static build and a small dev server |
| `tests/e2e.mjs` | Playwright checks |

## Open items

- The logo is a placeholder wordmark and mark. Replace it with the official VantageCube logo asset, including the compact variant for Mobile.
- Settings and Notification have no destination pages yet.
