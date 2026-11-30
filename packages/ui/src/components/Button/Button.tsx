import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cx } from '../../utils/cx';

export type ButtonVariant = 'primary';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual variant. Only `primary` exists in this milestone. */
  variant?: ButtonVariant;
}

/*
 * Every color comes from component tokens (button/primary/*), which alias semantic
 * tokens, which alias the brand slot or primitives. The classes never change with the
 * theme; switching brand or appearance only changes the values behind the tokens.
 */
const base =
  'inline-flex min-h-9 cursor-pointer items-center justify-center gap-2 px-4 py-2 select-none ' +
  'type-label-control transition-colors duration-100 ' +
  'focus-visible:focus-ring ' +
  'disabled:cursor-not-allowed';

const variants: Record<ButtonVariant, string> = {
  primary:
    'rounded-button-primary bg-button-primary text-button-primary ' +
    'enabled:hover:bg-button-primary-hover enabled:active:bg-button-primary-pressed ' +
    'disabled:bg-action-disabled disabled:text-action-disabled',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', type = 'button', className, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      data-vc-component="button"
      data-variant={variant}
      className={cx(base, variants[variant], className)}
      {...rest}
    />
  );
});
