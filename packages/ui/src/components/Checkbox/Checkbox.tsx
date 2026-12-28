import { forwardRef, useEffect, useRef, type InputHTMLAttributes, type ReactNode } from 'react';
import checkIcon from '../../assets/check.svg';
import { Glyph } from '../../utils/Glyph';
import { cx } from '../../utils/cx';

/*
 * Checkbox (Figma "Component / Forms → Checkbox"): an independent on/off selection for filter options and
 * table rows. A native <input type="checkbox"> is drawn over a 32 x 32 px target with an 18 px box, so Tab
 * focuses, Space toggles and Enter does not. The box and the visible label are one clickable target.
 *
 *  - Selection: unchecked, checked, or indeterminate. Indeterminate is derived from a group, never set by
 *    the user; pass `indeterminate` and the DOM property is kept in sync (there is no HTML attribute).
 *  - The ring is an outline on :focus-visible, 2 px with a 2 px offset, drawn inside the 32 px target.
 *  - Disabled keeps its selection appearance (muted) and cannot be focused or activated.
 *  - No visible label (table cells): pass `aria-label` naming the row, e.g. "Select order TO-1043".
 *  - A group of options is a <fieldset> + <legend> around the checkboxes; do not put `required` on each.
 */
type Name = { label: ReactNode; 'aria-label'?: string; 'aria-labelledby'?: string } | { label?: undefined; 'aria-label': string } | { label?: undefined; 'aria-labelledby': string };
export type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'children'> & Name & {
  /** Mixed parent: some, but not all, of a group is selected. */
  indeterminate?: boolean;
  /** Supporting text under the label. */
  helperText?: ReactNode;
};

const box =
  'relative z-0 inline-flex size-[var(--vc-checkbox-size-box)] items-center justify-center rounded-small ' +
  'border-[length:var(--vc-border-width-strong)] bg-checkbox-box border-checkbox-box transition-colors duration-100 ' +
  'group-hover:border-checkbox-box-hover group-active:bg-checkbox-box-pressed ' +
  'peer-focus-visible:focus-ring ' +
  'group-has-[input:checked,input:indeterminate]:border-[var(--vc-checkbox-selected-background-default)] group-has-[input:checked,input:indeterminate]:bg-checkbox-selected ' +
  'group-has-[input:checked,input:indeterminate]:group-hover:border-[var(--vc-checkbox-selected-background-hover)] group-has-[input:checked,input:indeterminate]:group-hover:bg-checkbox-selected-hover ' +
  'group-has-[input:checked,input:indeterminate]:group-active:border-[var(--vc-checkbox-selected-background-pressed)] group-has-[input:checked,input:indeterminate]:group-active:bg-checkbox-selected-pressed ' +
  'group-has-[input:disabled]:border-checkbox-box-disabled group-has-[input:disabled]:bg-checkbox-box-disabled ' +
  'group-has-[input:disabled:checked,input:disabled:indeterminate]:border-[var(--vc-checkbox-selected-background-disabled)] group-has-[input:disabled:checked,input:disabled:indeterminate]:bg-checkbox-selected-disabled';

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, helperText, indeterminate = false, className, disabled, ...rest },
  forwardedRef,
) {
  const inner = useRef<HTMLInputElement | null>(null);
  useEffect(() => { if (inner.current) inner.current.indeterminate = indeterminate; });
  const setRef = (node: HTMLInputElement | null) => {
    inner.current = node;
    if (typeof forwardedRef === 'function') forwardedRef(node);
    else if (forwardedRef) forwardedRef.current = node;
  };
  const markColor = 'text-checkbox-mark group-has-[input:disabled]:text-checkbox-mark-disabled';
  return (
    // A disabled label ignores the pointer so hover and press styling cannot apply to it.
    <label data-vc-component="checkbox" className={cx('group inline-flex max-w-[17.5rem] items-start gap-1 has-[input:disabled]:pointer-events-none', className)}>
      <span className="relative inline-flex size-[var(--vc-checkbox-size-target)] shrink-0 items-center justify-center">
        <input ref={setRef} type="checkbox" disabled={disabled} className="peer absolute inset-0 z-10 m-0 size-full cursor-pointer opacity-0" {...rest} />
        <span aria-hidden className={box}>
          <Glyph src={checkIcon} width={17.59} height={13.41} size={16} className={cx('hidden group-has-[input:checked:not(:indeterminate)]:inline-block', markColor)} />
          <span className={cx('hidden h-0.5 w-2.5 rounded-pill paint-current group-has-[input:indeterminate]:block', markColor)} />
        </span>
      </span>
      {label !== undefined || helperText ? (
        <span className="flex min-w-0 flex-col pt-1">
          {label !== undefined ? <span className="type-body-reading text-checkbox-label group-has-[input:disabled]:text-checkbox-label-disabled">{label}</span> : null}
          {helperText ? <span className="type-body-compact text-checkbox-helper group-has-[input:disabled]:text-checkbox-label-disabled">{helperText}</span> : null}
        </span>
      ) : null}
    </label>
  );
});
