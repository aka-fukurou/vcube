# Left Navigation motion

Option A ("Responsive"), approved by the design owner on 30 Dec 2026. Implementation:
`packages/ui/src/components/LeftNavigation/motion.css` and `useSharedTab.ts`. Values are component-local;
no motion tokens have been added.

| What moves | In | Out | Curve |
|---|---|---|---|
| Pages panel width, gap and workspace edge | 220 ms | 180 ms | in `ease-out` (library), out `cubic-bezier(0.4,0,0.2,1)` |
| Panel contents | 120 ms after 40 ms | 80 ms | `ease-out` / linear |
| Rail room for "Show pages" (12 px) | with the panel | with the panel | as the panel |
| Selection tab and page tint | 160 ms | | `ease-out` |
| Selection more than two rail items away | 160 ms, last 24 px with a fade | | `ease-out` |
| Hover and label or icon color | 100 ms | 100 ms | |
| Pressed | at once | | |
| Drawer page groups and chevron | 180 ms | 180 ms | `cubic-bezier(0.4,0,0.2,1)` |
| Drawer and scrim | 300 ms | 300 ms | `ease-out` / `ease-in`, as the Side panel |

Rules: navigation, `aria-current` and focus change on the click and motion follows. Nothing moves on load or
when the window crosses 1024 px. With reduced motion nothing slides or resizes; color changes stay.

## Figma prototype and how it differs from production

Added to `Components / Navigation`: click on a rail destination changes the Rail variant (Smart Animate,
160 ms ease out); hover and press on Rail Item and Page Item; Hide pages and Show pages on Left Navigation
(Smart Animate, 180 ms custom curve and 220 ms ease out). No layers, variants or properties changed.

| Figma | Production |
|---|---|
| Each Rail Item owns its tab, so the selection dissolves between items | One tab slides between items |
| Panel content and width change as one Smart Animate step | Contents fade out before the width closes |
| Page Item selection is not clickable | The tint slides between pages |
| Distant selection behaves like a near one | Slides only the last 24 px |
| No drawer or reduced-motion prototype | Both implemented |

The library has not been published.

## QA, 31 Dec 2026 (Phase 4)

Measured in headless Chromium:

- 840 state checks, no failures: 4 themes × 3 densities × 1440 and 900 px (repeated and interrupted toggling,
  rapid and distant switching, selecting while expanding, keyboard).
- Resizing mid-movement across both breakpoints, a 300 px tall rail, 320 px width, and the drawer interrupted
  by Escape, reopening and resizing: all end in a correct state.
- Fixed: a 100 ms background fade ran on load.

Toggling the Pages panel, median of six, before → after motion. Timings are from a software-rendered
container and are for comparison only.

| Table rows in workspace | CPU | Worst frame | Frames over 25 ms | Layout time |
|---|---|---|---|---|
| 0 | 4× slower | 17 → 17 ms | 0 → 0 | 1.5 → 9.6 ms |
| 100 | 4× slower | 33 → 33 ms | 1 → 2 | 9 → 99 ms |
| 500 | 1× | 17 → 17 ms | 0 → 0 | 9 → 120 ms |
| 500 | 4× slower | 75 → 83 ms | 1 → 4 | 41 → 192 ms |
| 2000 | 1× | 50 → 83 ms | 1 → 5 | 34 → 215 ms |

The panel animates width, so the workspace lays out on each frame. Large unpaginated tables drop frames.

WebKitGTK 2.52 (Safari's engine, on Linux): panel, rail tab, drawer and page groups move and end correctly.
Seen in screenshots and paused frames (Chromium): no clipping or flicker.

Existing behaviour, the same before motion, not changed here:

- Focus goes to the page body if the app changes route while a Pages panel link has focus.
- Focus goes to the page body if the window grows past 768 px with the drawer open.
- The DSM page scrolls sideways at 200% root text size.
- Forced colors: the current rail item is marked by label weight, not a fill.

Not tested: Firefox, Safari on Apple devices, screen readers, real touch devices, a high-refresh display.

## Principles

Smooth, predictable and quiet. Motion reinforces where something went and what changed; it never delays
navigation, never bounces and is never the only signal.

## Motion tokens: a proposal, not applied

Nothing below exists in Figma or in the token files. Adding any of it needs approval, and values go into Figma first.

| Proposed token | Value | Would serve |
|---|---|---|
| `motion/duration/instant` | 0 ms | pressed |
| `motion/duration/fast` | 100 ms | color transitions across components (already the common value) |
| `motion/duration/normal` | 160 ms | selection movement |
| `motion/duration/moderate` | 220 ms | panel opening |
| `motion/duration/slow` | 300 ms | Side panel, Snackbar, navigation drawer |
| `motion/easing/enter` | `cubic-bezier(0, 0, 0.58, 1)` | the library `ease-out` |
| `motion/easing/exit` | `cubic-bezier(0.42, 0, 1, 1)` | the library `ease-in` |
| `motion/easing/standard` | `cubic-bezier(0.4, 0, 0.2, 1)` | closing and resizing |

- `emphasized` is left out: nothing uses it.
- This component also uses 80, 120 and 180 ms. Adopting the five steps would mean rounding them (80 and 120 to
  100; 180 to 160 or 220), which changes the approved feel, so it is a separate decision.
- Reduced motion would stay a rule in CSS, not a token mode.

**Recommendation:** add the tokens when a second component needs a new value, starting with `fast`, `slow`, `enter`
and `exit`, which are already shared.
