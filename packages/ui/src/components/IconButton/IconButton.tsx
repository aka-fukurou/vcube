import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';

/*
 * Icon Button (Figma "Component / Buttons → Icon Button"): a fixed 40 × 40 circular target.
 *  - Type "Icon": a 20 px glyph (any element; it is hidden from assistive technology)
 *  - Type "Number": a tabular figure (Data/Value strong), for example "01"
 *
 * The whole circle is the target. Every instance needs a purpose-specific accessible name, so `aria-label`
 * is required (the visible figure or glyph is not a name). Hover and pressed fills come from icon-button/*.
 * Toggle buttons (favorite) should also pass aria-pressed.
 */
type Common = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'> & {
  /** Purpose-specific accessible name, e.g. "Add to favorites" or "Open match 01". */
  'aria-label': string;
};
export type IconButtonProps = Common & ({ icon: ReactNode; number?: undefined } | { number: string | number; icon?: undefined });

const base =
  'inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-pill select-none ' +
  'text-icon-button transition-colors duration-100 ' +
  'enabled:hover:bg-icon-button-hover enabled:hover:text-icon-button-hover ' +
  'enabled:active:bg-icon-button-pressed enabled:active:text-icon-button-hover ' +
  'focus-visible:focus-ring ' +
  'disabled:cursor-not-allowed disabled:text-button-disabled';

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon, number, type = 'button', className, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      data-vc-component="icon-button"
      data-type={number !== undefined ? 'number' : 'icon'}
      className={cx(base, number !== undefined && 'type-data-value-strong', className)}
      {...rest}
    >
      {number !== undefined ? <span aria-hidden>{number}</span> : <span aria-hidden className="inline-flex size-5 items-center justify-center">{icon}</span>}
    </button>
  );
});
