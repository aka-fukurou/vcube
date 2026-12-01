import { forwardRef, type ElementType, type HTMLAttributes } from 'react';

export type DensityScopeDensity = 'compact' | 'comfortable' | 'spacious';
export type DensityScopeElement = 'div' | 'section' | 'article' | 'li';

export interface DensityScopeProps extends HTMLAttributes<HTMLElement> {
  /** Density applied to every descendant that reads density tokens. */
  density: DensityScopeDensity;
  /** Element to render. Defaults to `div`. */
  as?: DensityScopeElement;
}

/** Sets `data-vc-density` so descendants switch density tokens. Renders no styles of its own. */
export const DensityScope = forwardRef<HTMLElement, DensityScopeProps>(function DensityScope(
  { density, as = 'div', ...rest },
  ref,
) {
  const Component = as as ElementType;
  return <Component {...rest} ref={ref} data-vc-density={density} />;
});
DensityScope.displayName = 'DensityScope';
