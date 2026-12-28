import { createContext, forwardRef, useCallback, useContext, useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { ErrorRow, RequiredMark } from '../shared/FieldParts';

/*
 * Radio and Radio Group (Figma "Component / Forms → Radio, Radio Group").
 *
 * Radio is a native <input type="radio"> over a 32 x 32 px target with an 18 px circle (an 8 px dot when
 * selected). Radios in one RadioGroup share one name, so the browser provides the keyboard model: Tab enters
 * the group on the selected option (or the first), a second Tab leaves, Arrow keys move and select (wrapping),
 * Space selects, disabled options are skipped, and a selected radio is never toggled off.
 *
 * RadioGroup is the fieldset pattern: the legend is the question, with an optional required asterisk, hint and
 * ONE group-level error (icon + text). Validation sits on the group, not on each Radio. The error is announced
 * from a live region that is always in the DOM; move focus to the first radio yourself when you show it.
 */

interface GroupContext {
  name: string;
  value: string | undefined;
  setValue: (v: string) => void;
  required: boolean;
  invalid: boolean;
  disabled: boolean;
}
const Ctx = createContext<GroupContext | null>(null);

/* ---------------------------------------------------------------- Radio */

type Name = { label: ReactNode; 'aria-label'?: string; 'aria-labelledby'?: string } | { label?: undefined; 'aria-label': string } | { label?: undefined; 'aria-labelledby': string };
export type RadioProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'children' | 'value' | 'name'> & Name & {
  /** The value this option submits. Required, so the group can tell the options apart. */
  value: string;
  /** Supporting text under the label, tied to the input with aria-describedby. */
  helperText?: ReactNode;
};

const indicator =
  'relative z-0 inline-flex size-[var(--vc-radio-size-indicator)] items-center justify-center rounded-pill ' +
  'border-[length:var(--vc-border-width-strong)] bg-radio-indicator border-radio-indicator transition-colors duration-100 ' +
  'group-hover:border-radio-indicator-hover group-active:bg-radio-indicator-pressed ' +
  'peer-focus-visible:focus-ring ' +
  'group-data-[invalid]:border-radio-indicator-error ' +
  'group-has-[input:checked]:border-[var(--vc-radio-selected-background-default)] group-has-[input:checked]:bg-radio-selected ' +
  'group-has-[input:checked]:group-hover:border-[var(--vc-radio-selected-background-hover)] group-has-[input:checked]:group-hover:bg-radio-selected-hover ' +
  'group-has-[input:checked]:group-active:border-[var(--vc-radio-selected-background-pressed)] group-has-[input:checked]:group-active:bg-radio-selected-pressed ' +
  'group-has-[input:disabled]:border-radio-indicator-disabled group-has-[input:disabled]:bg-radio-indicator-disabled ' +
  'group-has-[input:disabled:checked]:border-[var(--vc-radio-selected-background-disabled)] group-has-[input:disabled:checked]:bg-radio-selected-disabled';

export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(
  { label, helperText, value, className, disabled, onChange, 'aria-describedby': describedBy, ...rest },
  ref,
) {
  const group = useContext(Ctx);
  const helperId = useId();
  const isDisabled = disabled || group?.disabled;
  const checked = group ? group.value === value : undefined;
  const described = [describedBy, helperText ? helperId : undefined].filter(Boolean).join(' ') || undefined;
  return (
    <label data-vc-component="radio" data-invalid={group?.invalid ? '' : undefined} className={cx('group inline-flex max-w-[17.5rem] items-start gap-1 has-[input:disabled]:pointer-events-none', className)}>
      <span className="relative inline-flex size-[var(--vc-radio-size-target)] shrink-0 items-center justify-center">
        <input
          ref={ref}
          type="radio"
          name={group?.name}
          value={value}
          checked={checked}
          disabled={isDisabled}
          required={group?.required}
          aria-invalid={group?.invalid ? true : undefined}
          aria-describedby={described}
          onChange={(e) => { group?.setValue(value); onChange?.(e); }}
          className="peer absolute inset-0 z-10 m-0 size-full cursor-pointer opacity-0"
          {...rest}
        />
        <span aria-hidden className={indicator}>
          <span className="hidden size-[var(--vc-radio-size-dot)] rounded-pill paint-current text-radio-dot group-has-[input:checked]:block group-has-[input:disabled]:text-radio-dot-disabled" />
        </span>
      </span>
      {label !== undefined || helperText ? (
        <span className="flex min-w-0 flex-col pt-1">
          {label !== undefined ? <span className="type-body-reading text-radio-label group-has-[input:disabled]:text-radio-label-disabled">{label}</span> : null}
          {helperText ? <span id={helperId} className="type-body-compact text-radio-helper group-has-[input:disabled]:text-radio-helper-disabled">{helperText}</span> : null}
        </span>
      ) : null}
    </label>
  );
});

/* ---------------------------------------------------------------- Radio Group */

export interface RadioGroupProps {
  /** The question. It is the fieldset legend, read with the first option. */
  legend: ReactNode;
  /** Shared input name. Generated when omitted. */
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Adds the asterisk and `required` on the inputs. */
  required?: boolean;
  disabled?: boolean;
  /** Optional hint under the question. */
  hint?: ReactNode;
  /** One message for the whole group. Setting it marks every radio aria-invalid. */
  error?: ReactNode;
  /** Vertical is the default and holds any number of options; horizontal is for two short options. */
  orientation?: 'vertical' | 'horizontal';
  children: ReactNode;
  className?: string;
}

export function RadioGroup({ legend, name, value, defaultValue, onValueChange, required = false, disabled = false, hint, error, orientation = 'vertical', children, className }: RadioGroupProps) {
  const id = useId();
  const [inner, setInner] = useState<string | undefined>(defaultValue);
  const current = value !== undefined ? value : inner;
  const setValue = useCallback((v: string) => { if (value === undefined) setInner(v); onValueChange?.(v); }, [value, onValueChange]);
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : undefined, errorId].filter(Boolean).join(' ');
  return (
    <fieldset
      data-vc-component="radio-group"
      aria-describedby={describedBy}
      disabled={disabled}
      className={cx('m-0 flex min-w-0 flex-col gap-2 border-0 p-0', className)}
    >
      <legend className="float-left w-full p-0 type-label-control text-radio-group-legend">
        {legend}
        {required ? <> <RequiredMark className="text-radio-group-required" /></> : null}
      </legend>
      {hint ? <p id={hintId} className="type-body-compact text-radio-group-hint">{hint}</p> : null}
      <Ctx.Provider value={{ name: name ?? `${id}-group`, value: current, setValue, required, invalid: Boolean(error), disabled }}>
        <div className={cx('flex', orientation === 'horizontal' ? 'flex-row flex-wrap gap-6' : 'flex-col gap-1')}>{children}</div>
      </Ctx.Provider>
      <ErrorRow id={errorId} message={error} textClassName="text-radio-group-error" iconClassName="icon-radio-group-error" />
    </fieldset>
  );
}
