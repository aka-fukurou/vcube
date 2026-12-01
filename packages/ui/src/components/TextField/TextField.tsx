import { forwardRef, useCallback, useEffect, useId, useRef, useState, type ChangeEvent, type InputHTMLAttributes, type ReactNode } from 'react';
import cancelIcon from '../../assets/cancel.svg';
import { Glyph } from '../../utils/Glyph';
import { cx } from '../../utils/cx';
import { ErrorRow, HelperRow, RequiredMark } from '../shared/FieldParts';

/*
 * Text Field (Figma "Component / Forms → Text Field"): a single-line text input.
 * Small is a 40 px input and medium a 48 px input; the label and messages sit outside the input height.
 *
 *  - A visible label is the accessible name. `hideLabel` keeps it for assistive technology only; the label
 *    is mandatory either way. Placeholder is a hint, never the name or the only instruction.
 *  - `required` sets the attribute; the asterisk is decorative (give the form a "* Required" legend).
 *  - `error` sets aria-invalid and shows an icon + written correction. Helper and error ids go in
 *    aria-describedby, error first. The message sits in a live region, so a new error is announced without
 *    moving focus.
 *  - Clear is a real button named "Clear <label>". It shows only when the field has a value and focus is in
 *    the field or on Clear; it empties only this field and returns focus to the input. Tab order: input,
 *    Clear, trailing action. The decorative trailing icon yields its slot to Clear; the functional
 *    `trailingAction` slot never does.
 *  - Keyboard ring: the field outlines on :focus-visible (2 px, 2 px offset). Editing (:focus) thickens the border.
 */
export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'children'> {
  /** Visible label and accessible name. */
  label: string;
  /** Keep the label for assistive technology only (a compact toolbar where nearby text names the field). */
  hideLabel?: boolean;
  /** Figma "Size": small 40 px or medium 48 px input. */
  size?: 'small' | 'medium';
  helperText?: ReactNode;
  /** Optional 16 px icon before the helper text. Decorative. */
  helperIcon?: ReactNode;
  /** Error message. Presence marks the field invalid. */
  error?: ReactNode;
  /** Optional 20 px icon at the start of the field. Decorative. */
  leadingIcon?: ReactNode;
  /** Optional 20 px icon at the end of the field. Decorative; it gives its slot to Clear. */
  trailingIcon?: ReactNode;
  /** Show the Clear button (with a value, while the field or Clear has focus). Default true. */
  clearable?: boolean;
  /** Accessible name of the Clear button. Default "Clear <label>". */
  clearLabel?: string;
  /** A functional control at the end of the field (for example a scan button). Clear never covers it. */
  trailingAction?: ReactNode;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, hideLabel = false, size = 'medium', helperText, helperIcon, error, leadingIcon, trailingIcon, clearable = true, clearLabel, trailingAction, id: idProp, className, required, disabled, value, defaultValue, onChange, 'aria-describedby': describedByProp, ...rest },
  forwardedRef,
) {
  const reactId = useId();
  const id = idProp ?? `${reactId}-input`;
  const helperId = `${reactId}-helper`;
  const errorId = `${reactId}-error`;
  const input = useRef<HTMLInputElement | null>(null);
  const [hasValue, setHasValue] = useState(() => String(value ?? defaultValue ?? '').length > 0);
  useEffect(() => { if (value !== undefined) setHasValue(String(value).length > 0); }, [value]);
  const setRef = (node: HTMLInputElement | null) => {
    input.current = node;
    if (typeof forwardedRef === 'function') forwardedRef(node);
    else if (forwardedRef) forwardedRef.current = node;
  };
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => { setHasValue(e.target.value.length > 0); onChange?.(e); };

  // Empty only this field. Going through the native setter and an input event makes React's onChange fire
  // for controlled and uncontrolled fields alike.
  const clear = useCallback(() => {
    const el = input.current;
    if (!el) return;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, '');
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.focus();
  }, []);

  const invalid = Boolean(error);
  const describedBy = [describedByProp, invalid ? errorId : undefined, helperText ? helperId : undefined].filter(Boolean).join(' ') || undefined;
  // A minimum, not a fixed height: 200% text or text-spacing overrides grow the field instead of clipping. The touch floor outranks density.
  const height = size === 'small' ? 'min-h-[max(var(--vc-text-field-size-small-height),var(--vc-input-target-min-size))]' : 'min-h-[max(var(--vc-text-field-size-medium-height),var(--vc-input-target-min-size))]';

  return (
    <div data-vc-component="text-field" data-size={size} className={cx('group/tf flex w-full min-w-0 flex-col gap-[var(--vc-density-form-label-gap)]', className)}>
      <div className={cx('flex items-center gap-1', hideLabel && 'sr-only')}>
        <label htmlFor={id} className="type-label-control text-primary group-has-[input:disabled]/tf:text-text-field-disabled">{label}</label>
        {required ? <RequiredMark className="type-label-control text-primary group-has-[input:disabled]/tf:text-text-field-disabled" /> : null}
      </div>
      <div
        data-vc-part="field"
        data-invalid={invalid ? '' : undefined}
        data-has-value={hasValue ? '' : undefined}
        className={cx(
          'group flex items-center gap-2 rounded-control border border-text-field bg-text-field px-3 transition-colors duration-100',
          height,
          'not-focus-within:hover:border-text-field-hover',
          'focus-within:border-text-field-active focus-within:shadow-[inset_0_0_0_1px_var(--vc-text-field-border-active)]',
          'data-[invalid]:border-text-field-error data-[invalid]:not-focus-within:hover:border-text-field-error data-[invalid]:shadow-[inset_0_0_0_1px_var(--vc-text-field-border-error)] data-[invalid]:focus-within:border-text-field-error data-[invalid]:focus-within:shadow-[inset_0_0_0_1px_var(--vc-text-field-border-error)]',
          'has-[input:focus-visible]:focus-ring',
          'has-[input:disabled]:border-text-field-disabled has-[input:disabled]:bg-text-field-disabled has-[input:disabled]:shadow-none has-[input:disabled]:hover:border-text-field-disabled',
        )}
      >
        {leadingIcon ? <span aria-hidden className="inline-flex size-5 shrink-0 items-center justify-center icon-text-field">{leadingIcon}</span> : null}
        <input
          ref={setRef}
          id={id}
          value={value}
          defaultValue={defaultValue}
          onChange={handleChange}
          required={required}
          disabled={disabled}
          aria-invalid={invalid ? true : undefined}
          aria-describedby={describedBy}
          className={cx(
            'min-w-0 flex-1 border-0 bg-transparent p-0 text-primary outline-none placeholder:text-text-field-placeholder',
            size === 'small' ? 'type-body-compact' : 'type-body-reading',
            'disabled:cursor-not-allowed disabled:text-text-field-disabled disabled:placeholder:text-text-field-disabled',
          )}
          {...rest}
        />
        {trailingIcon ? <span aria-hidden className="inline-flex size-5 shrink-0 items-center justify-center icon-text-field group-data-[has-value]:group-focus-within:hidden">{trailingIcon}</span> : null}
        {clearable && hasValue && !disabled ? (
          <button
            type="button"
            aria-label={clearLabel ?? `Clear ${label}`}
            data-vc-part="clear"
            onMouseDown={(e) => e.preventDefault()}
            onClick={clear}
            className="hidden h-6 w-7 shrink-0 cursor-pointer items-center justify-center rounded-small icon-text-field focus-visible:focus-ring group-focus-within:inline-flex"
          >
            <Glyph src={cancelIcon} width={20} height={20} size={20} />
          </button>
        ) : null}
        {trailingAction ? <span className="inline-flex size-6 shrink-0 items-center justify-center">{trailingAction}</span> : null}
      </div>
      <ErrorRow id={errorId} message={error} textClassName="text-feedback-error" iconClassName="icon-feedback-error" />
      {helperText ? <HelperRow id={helperId} icon={helperIcon} className="text-text-field-helper group-has-[input:disabled]/tf:text-text-field-disabled">{helperText}</HelperRow> : null}
    </div>
  );
});
