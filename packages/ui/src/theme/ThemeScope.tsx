import type { HTMLAttributes, ReactNode } from 'react';

export type Brand = 'vcube' | 'custom';
export type Appearance = 'light' | 'dark';
export interface Theme {
  brand: Brand;
  appearance: Appearance;
}

export const BRANDS: readonly Brand[] = ['vcube', 'custom'];
export const APPEARANCES: readonly Appearance[] = ['light', 'dark'];
export const BRAND_LABEL: Record<Brand, string> = { vcube: 'VCube', custom: 'Custom' };
export const APPEARANCE_LABEL: Record<Appearance, string> = { light: 'Light', dark: 'Dark' };

/**
 * Data attributes that activate a theme. Brand and appearance are independent,
 * but a theme scope always carries BOTH so every token tier re-resolves on that element.
 */
export function themeAttributes({ brand, appearance }: Theme) {
  return { 'data-vc-brand': brand, 'data-vc-appearance': appearance } as const;
}

/** Apply a theme to an existing element, e.g. document.documentElement. */
export function applyTheme(element: HTMLElement, theme: Theme) {
  element.setAttribute('data-vc-brand', theme.brand);
  element.setAttribute('data-vc-appearance', theme.appearance);
}

export interface ThemeScopeProps extends Theme, Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  children?: ReactNode;
}

/** Renders a div that scopes a brand + appearance combination to its subtree. */
export function ThemeScope({ brand, appearance, children, ...rest }: ThemeScopeProps) {
  return (
    <div {...rest} {...themeAttributes({ brand, appearance })}>
      {children}
    </div>
  );
}
