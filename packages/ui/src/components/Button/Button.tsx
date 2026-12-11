import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'small' | 'medium' | 'large';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Figma "Type". Primary is the main action in a region, secondary supports it, ghost stays quiet until hovered. */
  variant?: ButtonVariant;
  /** Figma "Size": a step on the density ladder. Minimum height small 32, medium 40, large 48 px at Comfortable (28/32/40 Compact, 40/48/56 Spacious); never below the touch floor. */
  size?: ButtonSize;
  /** Figma "Show leading icon" + "Leading icon". A 20 px slot; pass an element, it is hidden from assistive technology. */
  leadingIcon?: ReactNode;
  /** Figma "Show trailing icon" + "Trailing icon". */
  trailingIcon?: ReactNode;
}

/*
 * Every color comes from component tokens (button/*), which alias semantic tokens, which alias the
 * brand slot or primitives. The classes never change with the theme; switching brand or appearance
 * only changes the values behind the tokens.
 *
 * Size (small, medium, large) picks a step on the density ladder: min-height from button/size/* (aliases of
 * density/control/height/*) and padding from density/control/padding-*. At Comfortable that is 12/4, 16/8, 20/12
 * and 32/40/48 px, as in Figma. The icon gap (4 px) and icons (20 px) never change with density. The touch
 * floor (input/target/min-size) outranks density in both directions. Secondary has a 1 px border that Figma draws INSIDE the box, so its
 * horizontal padding is reduced by the border width to keep the same outer size as the other types.
 */
const base =
  'inline-flex min-w-[var(--vc-input-target-min-size)] cursor-pointer items-center justify-center gap-1 select-none rounded-button ' +
  'type-label-control transition-colors duration-100 ' +
  'focus-visible:focus-ring ' +
  'disabled:cursor-not-allowed';

const sizes: Record<ButtonSize, { box: string; px: string; pxInsideBorder: string }> = {
  small: { box: 'min-h-[max(var(--vc-button-size-small-min-height),var(--vc-input-target-min-size))] py-[var(--vc-density-control-padding-y-sm)]', px: 'px-[var(--vc-density-control-padding-x-sm)]', pxInsideBorder: 'px-[calc(var(--vc-density-control-padding-x-sm)-var(--vc-border-width-default))]' },
  medium: { box: 'min-h-[max(var(--vc-button-size-medium-min-height),var(--vc-input-target-min-size))] py-[var(--vc-density-control-padding-y-md)]', px: 'px-[var(--vc-density-control-padding-x-md)]', pxInsideBorder: 'px-[calc(var(--vc-density-control-padding-x-md)-var(--vc-border-width-default))]' },
  large: { box: 'min-h-[max(var(--vc-button-size-large-min-height),var(--vc-input-target-min-size))] py-[var(--vc-density-control-padding-y-lg)]', px: 'px-[var(--vc-density-control-padding-x-lg)]', pxInsideBorder: 'px-[calc(var(--vc-density-control-padding-x-lg)-var(--vc-border-width-default))]' },
};

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-button-primary text-button-primary ' +
    'enabled:hover:bg-button-primary-hover enabled:active:bg-button-primary-pressed ' +
    'disabled:bg-button-disabled disabled:text-button-disabled',
  secondary:
    'border border-button-secondary text-button-secondary ' +
    'enabled:hover:bg-button-secondary-hover enabled:active:bg-button-secondary-pressed ' +
    'disabled:border-button-disabled disabled:text-button-disabled',
  ghost:
    'text-button-ghost ' +
    'enabled:hover:bg-button-ghost-hover enabled:active:bg-button-ghost-pressed ' +
    'disabled:text-button-disabled',
};

const icon = 'inline-flex size-5 shrink-0 items-center justify-center';

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'medium', type = 'button', leadingIcon, trailingIcon, className, children, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      data-vc-component="button"
      data-variant={variant}
      data-size={size}
      className={cx(base, sizes[size].box, variant === 'secondary' ? sizes[size].pxInsideBorder : sizes[size].px, variants[variant], className)}
      {...rest}
    >
      {leadingIcon ? <span aria-hidden className={icon}>{leadingIcon}</span> : null}
      {children}
      {trailingIcon ? <span aria-hidden className={icon}>{trailingIcon}</span> : null}
    </button>
  );
});
