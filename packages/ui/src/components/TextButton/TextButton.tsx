import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import type { ButtonSize } from '../Button/Button';

/*
 * Text Button (Figma "Component / Buttons → Text Button"): a label-only quiet action.
 * Action-colored text, underline on hover and press (the Label/Control underline text style),
 * a keyboard ring, and the same heights as Button: 32 / 40 / 48 px, at least 44 px wide.
 *
 * Use it for actions on the current view (clear filters, show fewer details, expand or collapse).
 * For navigation to another page or URL use a link, not this component. The visible label is the
 * accessible name; add aria-expanded for show more / show less.
 */
export interface TextButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Figma "Size": small 32, medium 40, large 48 px minimum height. */
  size?: ButtonSize;
}

const base =
  'inline-flex min-w-11 cursor-pointer items-center justify-center rounded-button px-1 select-none ' +
  'type-label-control text-text-button transition-colors duration-100 ' +
  'enabled:hover:type-label-control-underline ' +
  'enabled:active:type-label-control-underline enabled:active:text-text-button-pressed ' +
  'focus-visible:focus-ring ' +
  'disabled:cursor-not-allowed disabled:text-button-disabled';

// Heights follow density through button/size/* (shared with Button); the touch floor outranks density.
const sizes: Record<ButtonSize, string> = {
  small: 'min-h-[max(var(--vc-button-size-small-min-height),var(--vc-input-target-min-size))]',
  medium: 'min-h-[max(var(--vc-button-size-medium-min-height),var(--vc-input-target-min-size))]',
  large: 'min-h-[max(var(--vc-button-size-large-min-height),var(--vc-input-target-min-size))]',
};

export const TextButton = forwardRef<HTMLButtonElement, TextButtonProps>(function TextButton(
  { size = 'medium', type = 'button', className, ...rest },
  ref,
) {
  return <button ref={ref} type={type} data-vc-component="text-button" data-size={size} className={cx(base, sizes[size], className)} {...rest} />;
});
