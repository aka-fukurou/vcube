import type { HTMLAttributes, ReactNode } from 'react';

/**
 * Density is independent of brand, appearance and viewport. It sets spacing and control dimensions,
 * never typography, color, borders or the focus ring. The touch-target floor (input/target/min-size)
 * always outranks it.
 */
export type Density = 'comfortable' | 'compact' | 'spacious';
export const DENSITIES: readonly Density[] = ['compact', 'comfortable', 'spacious'];
export const DEFAULT_DENSITY: Density = 'comfortable';
export const DENSITY_LABEL: Record<Density, string> = { compact: 'Compact', comfortable: 'Comfortable', spacious: 'Spacious' };

export const isDensity = (v: unknown): v is Density => v === 'compact' || v === 'comfortable' || v === 'spacious';

/**
 * The preference order: an explicit user choice, then the organization's (customer's) default,
 * then Comfortable. Invalid values are ignored rather than trusted. Accessibility floors are not
 * a preference: they are applied by the components regardless of the density returned here.
 */
export function resolveDensity({ user, organization }: { user?: unknown; organization?: unknown } = {}): Density {
  if (isDensity(user)) return user;
  if (isDensity(organization)) return organization;
  return DEFAULT_DENSITY;
}

export function densityAttributes(density: Density) {
  return { 'data-vc-density': density } as const;
}

/** Apply a density to an existing element, e.g. document.documentElement for the whole app. */
export function applyDensity(element: HTMLElement, density: Density) {
  element.setAttribute('data-vc-density', density);
}

export interface DensityScopeProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  density: Density;
  children?: ReactNode;
}

/**
 * Renders a div that scopes a density to its subtree. Use it for approved component scopes
 * (for example a Compact data table inside a Comfortable page); the app root normally uses applyDensity.
 */
export function DensityScope({ density, children, ...rest }: DensityScopeProps) {
  return (
    <div {...rest} {...densityAttributes(density)}>
      {children}
    </div>
  );
}
