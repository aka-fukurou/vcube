# VCube tokens in code

The JSON files in `packages/ui/tokens/` are the version-controlled source for code. They mirror the VCube Design System V2 Figma file. At the 2 Dec 2026 sync all 418 Figma variables matched the JSON by checksum (`0xbd67f886`; see figma-sync.md for the per-collection counts). Values are provisional until the Figma review is approved.

**18 Dec 2026:** Light `color/status/neutral/background` is `neutral.100` (was `neutral.50`); the repo hash is now `0xce3da292` and has not yet been compared with Figma. Figma's Data visualization collection (`dataviz/favorable`, `dataviz/unfavorable`) is not in the JSON; the Delta indicator uses `color/status/success/icon` and `color/status/danger/icon`, which those variables alias.

## Three tiers, kept as aliases

| Tier | File(s) | Modes | May alias |
| --- | --- | --- | --- |
| Primitives | `primitives.json` | none | raw values only |
| Brand slot (part of tier 1) | `brand.vcube.json`, `brand.custom.json` | Brand: VCube, Custom | primitives |
| Semantic | `semantic.light.json`, `semantic.dark.json`, `typography.json` | Appearance: Light, Dark | brand slot or primitives |
| Component | `component.json` | none | semantic only, plus raw px sizes (see below) |

`npm run tokens` fails if any rule is broken (for example a component token pointing at `brand.600`). `npm test` checks the rules, the brand anchors, the button trace and contrast.

**Two approved allowances in the component tier** (decided 1 Dec 2026, mirrored from Figma): a component token of type `dimension` may hold a raw px value (sizes such as `action-menu/surface/width = 220`), and `logo-container/backing/background` aliases the primitive `color/white`. The second is the only color exception; a test pins it.

## Names: Figma → JSON → CSS variable → Tailwind

| Figma variable | JSON path | CSS variable | Tailwind utility |
| --- | --- | --- | --- |
| `color/action/primary/background` | `color.action.primary.background` | `--vc-color-action-primary-background` | `bg-action-primary` |
| `color/action/primary/background-hover` | `color.action.primary.background-hover` | `--vc-color-action-primary-background-hover` | `bg-action-primary-hover` (use with `hover:`) |
| `color/text/on-action` | `color.text.on-action` | `--vc-color-text-on-action` | `text-on-action` |
| `color/text/secondary` | `color.text.secondary` | `--vc-color-text-secondary` | `text-secondary` |
| `color/surface/default` | `color.surface.default` | `--vc-color-surface-default` | `bg-surface` |
| `color/border/default` | `color.border.default` | `--vc-color-border-default` | `border-default` |
| `color/status/info/text` | `color.status.info.text` | `--vc-color-status-info-text` | `text-status-info` |
| `color/inventory/excess/background` | `color.inventory.excess.background` | `--vc-color-inventory-excess-background` | `bg-inventory-excess` |
| `color/focus/ring` | `color.focus.ring` | `--vc-color-focus-ring` | `focus-ring` (outline) |
| `button/primary/background/default` | `button.primary.background.default` | `--vc-button-primary-background-default` | `bg-button-primary` |
| `button/secondary/border/default` | `button.secondary.border.default` | `--vc-button-secondary-border-default` | `border-button-secondary` |
| `action-menu/item/background/focused` | `action-menu.item.background.focused` | `--vc-action-menu-item-background-focused` | `bg-action-menu-item-focused` |
| `action-menu/item/focus` | `action-menu.item.focus` | `--vc-action-menu-item-focus` | `outline-action-menu-item` (with `focus-ring-inset`) |
| `action-menu/surface/width` | `action-menu.surface.width` | `--vc-action-menu-surface-width` | none (size): `w-[var(--vc-action-menu-surface-width)]` |
| `radius/control` | `radius.control` | `--vc-radius-control` | `rounded-control` |
| `space/4` | `space.4` | `--vc-space-4` | `p-4`, `gap-4` (Tailwind spacing = 4px steps) |
| Text style `Data/Value strong` | `type.data.value-strong` | `--vc-type-data-value-strong-*` | `type-data-value-strong` |

**Rules**
- **CSS variable:** `--vc-` plus the Figma path, with `/` replaced by `-`.
- **Color utility:** the CSS property comes first (`bg-`, `text-`, `border-`, `icon-`), then the path. Drop `color/`, drop the property word, and drop `default`. Groups that already name the property are shortened: `color/text/*` becomes `text-*`, `color/surface/*` and `color/canvas/*` become `bg-*`, and `color/border/*` becomes `border-*`.
- **Component tokens:** the property word (`background`, `text`, `border`, `icon`, `foreground`, `focus`) moves to the front and the rest of the path follows, with a trailing `default` dropped: `action-menu/item/icon/disabled` becomes `icon-action-menu-item-disabled`. Sizes and radii have no utility; reference them as `var(--vc-…)`.
- **Uniqueness:** the build fails if two tokens would produce the same utility.

## Theming: brand and appearance are independent

```html
<html data-vc-brand="vcube" data-vc-appearance="light">
<div data-vc-brand="custom" data-vc-appearance="dark">…</div>   <!-- or <ThemeScope> -->
```

- The brand slot (`--vc-brand-*`) is declared per `data-vc-brand`.
- Semantic tokens are declared per `data-vc-appearance`.
- Component tokens are re-declared on every scope.

CSS resolves `var()` on the element that declares it, so a theme scope must carry **both** attributes. That makes all three tiers re-resolve on that element. `ThemeScope` and `applyTheme()` always set both. Each scope also resets `color` to `text/primary`, so inherited text follows the scope.

Components never change classes or props with the theme. Only the values behind the tokens change.

## Density, responsive and input

Three more independent mode sets, all semantic tier, all aliasing primitives only (`space/*`, and `size/*` for heights). Component **dimension** tokens may alias them.

| Set | Files | Figma collection | In code |
| --- | --- | --- | --- |
| Density | `density.{comfortable,compact,spacious}.json` | Density | `data-vc-density` on any element; Comfortable on the root by default. `applyDensity()`, `DensityScope`, `resolveDensity({ user, organization })` |
| Responsive | `responsive.{desktop,tablet,mobile}.json` | Responsive | Viewport media queries at 768px and 1024px (mobile-first); `data-vc-responsive` forces a mode for previews. Breakpoints are emitted to Tailwind as `md` / `lg` |
| Input | `input.{pointer,touch}.json` | Input | `@media (any-pointer: coarse)` → Touch; `data-vc-input` forces a mode |

- Names follow the usual rule: `density/control/height/md` → `density.control.height.md` → `--vc-density-control-height-md`. There are no Tailwind utilities for them; use `min-h-[var(--vc-…)]`, `gap-[var(--vc-…)]`.
- The component tier is re-declared on `[data-vc-density]` (and the responsive and input attributes), so aliases re-resolve in nested scopes, exactly as for themes.
- Interactive controls use `min-h-[max(var(--vc-<component>-size-…), var(--vc-input-target-min-size))]`: the touch floor outranks density.
- Portaled surfaces copy all scope attributes with `portalScopeAttributes(trigger)`.
- The manifest gives every token a `byMode` entry where its value differs between modes, which the DSM tables read.

## Trace: primary button background in all four combinations

| Combination | Component | Semantic | Brand slot | Primitive | Value |
| --- | --- | --- | --- | --- | --- |
| VCube Light | `button/primary/background/default` | `color/action/primary/background` | `brand/600` | `color/blue/600` | `#0258D5` |
| VCube Dark | `button/primary/background/default` | `color/action/primary/background` | `brand/300` | `color/blue/300` | `#9BC2FF` |
| Custom Light | `button/primary/background/default` | `color/action/primary/background` | `brand/600` | `color/forest/600` | `#3C7817` |
| Custom Dark | `button/primary/background/default` | `color/action/primary/background` | `brand/300` | `color/forest/300` | `#9FD474` |

In CSS:

```css
:root { --vc-color-blue-600: #0258d5; --vc-color-forest-600: #3c7817; /* … */ }
[data-vc-brand="vcube"]  { --vc-brand-600: var(--vc-color-blue-600); }
[data-vc-brand="custom"] { --vc-brand-600: var(--vc-color-forest-600); }
[data-vc-appearance="light"] { --vc-color-action-primary-background: var(--vc-brand-600); }
[data-vc-appearance="dark"]  { --vc-color-action-primary-background: var(--vc-brand-300); }
[data-vc-brand], [data-vc-appearance] { --vc-button-primary-background-default: var(--vc-color-action-primary-background); }
.bg-button-primary { background-color: var(--vc-button-primary-background-default); }
```

The same trace is asserted in `packages/ui/scripts/build-tokens.test.mjs`. It's also shown live on the DSM Themes page, read back from the rendered library Button.

## Differences from Figma, on purpose

- **Units:** type sizes, line heights and spacing are `rem` (14px = 0.875rem), so text enlargement works. Radius and borders stay `px`.
- **Focus:** Figma draws focus with an effect style. Code uses `outline` with an offset, which survives Windows forced-colors mode.
- **Tabular figures:** `type-data-*` utilities set `font-variant-numeric: tabular-nums`. In Figma it is set by hand on the Data text styles (Numbers → Monospace uppercase/lining), because the API can't set it.
- **Font:** the `font/family/sans` value "Inter" becomes a stack with the bundled `Inter Variable` first.
