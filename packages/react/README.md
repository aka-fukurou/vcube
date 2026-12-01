# @vcube/react

VCube Design System React components. Currently: `Card` (compound component) and `DensityScope`.

## Setup

Import the token CSS and the component CSS once, near your app root. Components never import CSS
globally and never import the tokens themselves.

```ts
import '@vcube/tokens/tokens.css';
import '@vcube/react/styles.css';
```

Brand, theme and density are switched with data attributes on any ancestor
(`data-vc-brand`, `data-vc-theme`, `data-vc-density="compact | comfortable | spacious"`).

## Card

```tsx
import { Card, DensityScope } from '@vcube/react';

<Card as="article" appearance="elevated" density="compact">
  <Card.Header divider>
    <Card.Title as="h2" size="lg">
      Purchase Order
    </Card.Title>
    <Card.Description>Pending approval</Card.Description>
    <Card.HeaderActions>
      <button type="button">Edit</button>
    </Card.HeaderActions>
  </Card.Header>
  <Card.Body>Any content</Card.Body>
  <Card.Footer divider={false}>
    <button type="button">Approve</button>
  </Card.Footer>
</Card>;
```

- `Card`: `appearance` `outlined` (default) | `elevated`; `density` (optional, sets `data-vc-density`);
  `as` `div` (default) | `article` | `section` | `li`.
- `Card.Header`: `divider` (default `false`). Title and Description go in a text column;
  `Card.HeaderActions` always render after it. Only direct children are detected.
- `Card.Title`: `as` `h1`-`h6` (default `h3`); `size` `md` (default) | `lg`.
- `Card.Footer`: `divider` (default `true`).
- Regions are controlled by composition: leave a part out and it leaves no space.
- The card is static (no role, no tab stop). With `as="article"` or `as="section"` it is labelled
  by its `Card.Title` unless you pass `aria-label` or `aria-labelledby`. On the server that label
  appears after hydration.
- Every part forwards its ref, merges `className` and spreads native attributes. Parts are also
  exported individually (`CardHeader`, `CardTitle`, ...), along with their prop types.

## DensityScope

`<DensityScope density="compact">...</DensityScope>` renders a `div` (or `as` `section`,
`article`, `li`) with `data-vc-density`.

## Scripts

`pnpm --filter @vcube/react build | test | typecheck`. The build writes `dist/index.js`,
`dist/index.d.ts` and `dist/styles.css` (class names look like `vc-card__header`).
