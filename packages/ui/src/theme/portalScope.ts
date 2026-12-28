/**
 * Portaled surfaces (menus, listboxes, panels) render under document.body, outside the scopes the
 * trigger sits in. Copy every scope attribute from the trigger's nearest ancestors so the surface
 * resolves the same brand, appearance, density, input and forced responsive mode.
 *
 * Each attribute is looked up independently, because scopes can be nested separately
 * (for example a DensityScope inside a ThemeScope).
 */
export const SCOPE_ATTRIBUTES = ['data-vc-brand', 'data-vc-appearance', 'data-vc-density', 'data-vc-input', 'data-vc-responsive'] as const;
type ScopeAttribute = (typeof SCOPE_ATTRIBUTES)[number];

export function portalScopeAttributes(from: Element | null | undefined): Partial<Record<ScopeAttribute, string>> {
  const out: Partial<Record<ScopeAttribute, string>> = {};
  if (!from) return out;
  for (const attr of SCOPE_ATTRIBUTES) {
    const value = from.closest(`[${attr}]`)?.getAttribute(attr);
    if (value) out[attr] = value;
  }
  return out;
}
