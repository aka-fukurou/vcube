# VCube Design System V2

White-label design system for **VantageCube**, a B2B supply-chain exchange platform. This repo holds the React component library, the design tokens and the VCube Design System Manual (DSM). Tony Le is the sole designer and the reviewer for all design-impacting work. The Fukurou design system is a separate project; don't mix the two.

- **Design source (Figma):** [VCube Design System V2](https://www.figma.com/design/1OLnZ429JTxcZNLf3Ch1U9/VCube-Design-System?node-id=3-107)
- **Status, approvals and next step:** [docs/handoff.md](docs/handoff.md). Read it before starting work.
- **Token values are provisional** until Tony approves the Figma foundations. Don't present them as final.

## Standing decisions

- **Stack:** React + TypeScript (strict), Tailwind CSS v4, Vite, npm workspaces. Node 22.12 or later.
- **Three-tier tokens**, with aliases kept in code:
  - primitives (plus the brand slot) → semantic → component
  - semantic tokens alias only the brand slot or primitives
  - component tokens alias only semantic tokens, with two approved allowances (decided 1 Dec 2026, mirroring Figma):
    - a component token of type `dimension` may hold a raw px size (e.g. `action-menu.surface.width = 220px`)
    - the single color `logo-container.backing.background` may alias the primitive `color.white`; no other component color may bypass the semantic tier
  - `npm run tokens` fails on any other bypass
- **Naming:** the Figma path `color/action/primary/background` is the JSON path `color.action.primary.background` and the CSS variable `--vc-color-action-primary-background`. Tailwind utilities follow the rule in [docs/tokens.md](docs/tokens.md), e.g. `bg-action-primary`, `text-on-action`, `type-data-value`.
- **Density, responsive and input are independent of each other and of theme** (pilot, 1 Dec 2026; values provisional):
  - density: `data-vc-density` = `compact` | `comfortable` (default) | `spacious`; changes spacing and control dimensions only, never type, color, borders, radii or focus. Order: user preference → organization default → Comfortable (`resolveDensity`)
  - responsive follows the viewport (768 / 1024px) and never sets density
  - the touch floor `input/target/min-size` (24px pointer, 44px when any pointer is coarse) outranks density: controls use `max(size token, target)`
  - density, responsive and input tokens are semantic tier and alias primitives only; component dimension tokens may alias them
- **Brand and appearance are independent settings:**
  - `data-vc-brand` is `vcube` or `custom`. Custom is a test brand, forest green.
  - `data-vc-appearance` is `light` or `dark`.
  - Every theme scope sets **both** attributes. Use `ThemeScope` or `applyTheme()`.
  - Components never change classes or props for a theme; only token values change.
- **Meaning colors are brand-independent:** inventory condition (excess, demand), order status and feedback never alias the brand slot. Meaning is never carried by color alone; use a word, plus an icon shape where it helps.
- **DSM:** a static HTML site (`npm run build` → `apps/dsm/dist/index.html`), published to GitHub Pages from `main` (docs/deploy.md). Responsive: sidebar from 1024px, a Menu button below; page titles are Title/Page Compact below 768px and Title/Page from 768px. It renders the same `@vcube/ui` components the dashboard will use, imported only from the public entry point `@vcube/ui`.
- **Tailwind:** the default palette, font sizes, radii and shadows are removed. Style only with token-backed utilities. No hex values in components; an arbitrary value is only allowed as `var(--vc-…)`. Write class names as literal strings, because Tailwind can't see names built at runtime.
- **Focus:** use `focus-visible:focus-ring` (an outline with an offset, which survives forced-colors mode). Every interactive element needs it.
- **Icons:** use `Glyph`, or `paint-current` for other single-color shapes; never `bg-current`, which disappears in forced-colors mode.

## Working rules

1. **Token values change in Figma first**, then in `packages/ui/tokens/*.json`. Confirm with `npm run figma:checksum` (see [docs/figma-sync.md](docs/figma-sync.md)). Never edit `packages/ui/src/generated/*`.
2. **Every change goes on a feature branch with a pull request.** `main` isn't protected, so never push to it.
3. **Build components from the Figma file only**, one per commit, each with a DSM page and browser checks. Tony approved building all remaining Figma components on 1 Dec 2026 (the earlier "don't expand until foundations are approved" hold is lifted). Don't add a component that isn't in Figma; check Figma first. See docs/handoff.md.
4. **Before opening a PR,** run `npm test`, `npm run build`, and the browser suite (`npm run preview`, then `npm run verify`). Check all four themes, keyboard use, and 375px and 1440px widths. Look at the screenshots, not just the pass count.
5. **Tony reviews all design-impacting output.** Say what was verified by tests, what was checked visually, and what still needs a person (screen reader, forced colors).
6. **License is proprietary** (`LICENSE`). Packages are `UNLICENSED` and private; never publish them to a public registry.

## Commands

```bash
npm install
npm run dev              # DSM dev server, http://localhost:5173
npm run build            # tokens → typecheck → static DSM in apps/dsm/dist
npm run preview          # serve the build, http://localhost:4173
npm test                 # tier rules, anchors, button trace, contrast in all four themes
npm run tokens           # regenerate CSS, Tailwind utilities and manifest from token JSON
npm run figma:checksum   # parity hash to compare with Figma
npm run verify           # browser suite against the preview (needs Python Playwright)
# CI: .github/workflows/dsm.yml validates PRs and deploys the DSM to GitHub Pages from main. See docs/deploy.md.
```

## Layout

```
packages/ui/tokens/           token source (DTCG JSON), provisional
packages/ui/scripts/          build-tokens.mjs, tests, figma-checksum.mjs
packages/ui/src/              Button, IconButton, TextButton, ActionMenu, LogoContainer, TextField, Select, MultiSelect, Checkbox, Radio, Card, DataTable, Badge, DeltaIndicator, ProgressBar, FileItem, FileUploader, StatusChip, Snackbar (SnackbarProvider, useSnackbar), Tooltip, Tabs, Breadcrumb, SidePanel, Stepper, Tracker (shared parts in components/Progress), NotificationButton, NotificationCenter, Avatar (AvatarGroup, AvatarIdentity, AvatarButton, PersonCell), LeftNavigation (RailItem, PageItem, DrawerRow, MenuButton, NavigationDrawer, PoweredBy), ThemeScope, DensityScope, styles.css; generated/ is build output
apps/dsm/                     Design System Manual (Vite + React)
tools/verify/                 Playwright browser verification
docs/                         handoff.md, uploader/ (File uploader phases and decision log), navigation/ (Left Navigation phases and decision log), avatar/ (Avatar phases and decision log), tokens.md, figma-sync.md, deploy.md, audit-2026-12-01.md, density-responsive-proposal.md, figma-snapshots/
.github/workflows/dsm.yml     validate on PR, deploy DSM to GitHub Pages from main
```
