# vcube

> Status, approvals and next step: [docs/handoff.md](docs/handoff.md). Working rules for AI agents: [CLAUDE.md](CLAUDE.md). Token values are **provisional** pending design review.

VCube Design System V2: a React + TypeScript component library styled with Tailwind CSS, three-tier design tokens, and the VCube Design System Manual (DSM), a browsable documentation site with live components.

> **Status:** foundations milestone. Token values mirror the [VCube Design System V2 Figma file](https://www.figma.com/design/1OLnZ429JTxcZNLf3Ch1U9/VCube-Design-System?node-id=3-107) exactly and are **provisional** until the Figma typography, color ramps and themes are approved. One component (Button) proves the pipeline.

## Run it (macOS)

Requires Node 22.12 or later (`.nvmrc` pins 22).

```bash
git clone https://github.com/aka-fukurou/vcube.git
cd vcube
git checkout feat/foundations-tokens-dsm   # until this branch is merged
nvm use                                    # optional, if you use nvm
npm install
npm run dev                                # DSM preview at http://localhost:5173
```

Static build of the DSM:

```bash
npm run build      # tokens → typecheck → apps/dsm/dist/index.html
npm run preview    # serves the build at http://localhost:4173
```

Other commands: `npm run tokens` (regenerate CSS and manifest from token JSON), `npm test` (token tier rules and the button trace), `npm run typecheck`.

## Structure

```
packages/ui                 @vcube/ui: the library the DSM and the dashboard both import
  tokens/*.json             design-token source (DTCG format), version-controlled
  scripts/build-tokens.mjs  validates tiers, resolves aliases, writes src/generated/*
  src/index.ts              public entry point: Button, ThemeScope, applyTheme, token manifest
  src/styles.css            Tailwind + Inter + --vc-* properties + token utilities
apps/dsm                    VCube Design System Manual (Vite + React)
docs/tokens.md              Figma → JSON → CSS variable → Tailwind utility, theming, the full trace
```

A future dashboard app goes in `apps/dashboard`, depends on `@vcube/ui`, and imports `@vcube/ui/styles.css` the same way the DSM does.

## Using the library

```css
/* app CSS */
@import "@vcube/ui/styles.css";
```

```tsx
import { Button, ThemeScope } from '@vcube/ui';

<html data-vc-brand="vcube" data-vc-appearance="light">   // app-wide theme
<ThemeScope brand="custom" appearance="dark">…</ThemeScope>  // any subtree
<Button onClick={requestTransfer}>Request transfer</Button>
```

Developers style with semantic utilities (`bg-surface`, `text-secondary`, `bg-action-primary`, `text-on-action`, `border-default`, `type-data-value`). The default Tailwind palette and font-size scale are removed, so every color and type style comes from a token. See [docs/tokens.md](docs/tokens.md).
