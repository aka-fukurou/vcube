import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import checkIcon from '../../assets/check.svg';
import chevronIcon from '../../assets/chevron-down.svg';
import { Glyph } from '../../utils/Glyph';
import { cx } from '../../utils/cx';
import { portalScopeAttributes } from '../../theme/portalScope';
import { useAnchoredPosition } from '../../utils/useAnchoredPosition';
import { ErrorRow, HelperRow, RequiredMark } from '../shared/FieldParts';
import { Avatar, type AvatarProps } from '../Avatar/Avatar';

/*
 * Select (Figma "Component / Forms → Select"): a single-selection field for choosing one value from a short,
 * predefined list. Small is a 40 px trigger and medium 48 px; the label, helper and error rows match Text Field.
 *
 * Figma recommends a NATIVE <select> whenever it meets the design (mobile pickers, type-ahead, autofill, form
 * participation and screen-reader semantics for free, and the OS draws the popup). So `popup="native"` is the
 * default: only the trigger is styled. Use `popup="custom"` only when you need rows a native list cannot render;
 * that is the WAI-ARIA select-only combobox with the Figma Select/List and Select/Option visuals:
 *
 *  - trigger: role="combobox" tabindex=0, aria-haspopup="listbox", aria-expanded, aria-controls,
 *    aria-activedescendant while open, aria-labelledby (the label), aria-describedby, aria-invalid, aria-required
 *  - list: role="listbox", rows role="option" with aria-selected on the committed option only, aria-disabled
 *  - focus stays on the combobox; the highlighted row is exposed with aria-activedescendant
 *  - closed: Enter, Space, Down or Alt+Down open and highlight the selected row (first if none); Up opens on the
 *    last row; Home / End open on the first / last; a printable character opens and type-aheads
 *  - open: Down / Up move (skipping disabled rows, stopping at the ends), Home / End jump, Page Up / Down move by
 *    10, typing type-aheads (buffer resets after 500 ms), Enter or Space commit and close, Escape closes without
 *    change, Tab commits the highlighted row and moves on (native select behavior; no focus trap)
 *  - hover moves the highlight but never selects; click commits; click outside closes
 *  - the list is portaled, as wide as the trigger, 320 px tall at most (then it scrolls), opens below and flips
 *    above when there is not enough room; opening never moves surrounding layout
 *  - the trigger truncates a long value on one line; rows wrap in full
 *
 * Highlighted (2 px inset ring + subtle fill, keyboard active descendant) and Selected (tint + check, the
 * committed value) are independent: they can be on different rows or on the same row.
 */
export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  /**
   * Figma "Show avatar" (Select/Option): a leading X-small Avatar, for user and assignee pickers. Custom popup only
   * (a native list cannot draw it). The label is the person's visible name, so the avatar is decorative. Do not set
   * `name` or `size` here: they come from the option.
   */
  avatar?: Omit<AvatarProps, 'name' | 'size' | 'decorative'>;
}

export interface SelectProps {
  /** Visible label and accessible name. */
  label: string;
  /** Keep the label for assistive technology only. */
  hideLabel?: boolean;
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  /** Figma "Size": small 40 px or medium 48 px trigger. */
  size?: 'small' | 'medium';
  required?: boolean;
  disabled?: boolean;
  helperText?: ReactNode;
  error?: ReactNode;
  name?: string;
  id?: string;
  /** `native` (default, recommended) or `custom` (select-only combobox). */
  popup?: 'native' | 'custom';
  className?: string;
  'aria-describedby'?: string;
}

/** Field chrome shared with Multi-select (same select/* tokens). */
export const selectFieldClass = (size: 'small' | 'medium') =>
  cx(
    'group flex w-full items-center gap-2 rounded-control border border-select bg-select pl-3 pr-3 transition-colors duration-100',
    // A minimum, not a fixed height: wrapped or enlarged text grows the field instead of clipping. The touch floor outranks density.
    size === 'small' ? 'min-h-[max(var(--vc-select-size-small-height),var(--vc-input-target-min-size))]' : 'min-h-[max(var(--vc-select-size-medium-height),var(--vc-input-target-min-size))]',
    'not-data-[open]:not-focus-within:hover:border-select-hover',
    'data-[open]:border-select-active data-[open]:shadow-[inset_0_0_0_1px_var(--vc-select-border-active)]',
    'data-[invalid]:border-select-error data-[invalid]:not-focus-within:hover:border-select-error data-[invalid]:shadow-[inset_0_0_0_1px_var(--vc-select-border-error)] data-[invalid]:data-[open]:border-select-error data-[invalid]:data-[open]:shadow-[inset_0_0_0_1px_var(--vc-select-border-error)]',
    'has-[:focus-visible]:focus-ring',
    'data-[disabled]:border-select-disabled data-[disabled]:bg-select-disabled data-[disabled]:shadow-none data-[disabled]:hover:border-select-disabled',
  );

const textClass = 'type-body-reading';

export function Chevron({ open }: { open?: boolean }) {
  return (
    <span aria-hidden className={cx('inline-flex size-5 shrink-0 items-center justify-center icon-select transition-transform duration-100 group-data-[disabled]:icon-select-disabled', open && 'rotate-180')}>
      <Glyph src={chevronIcon} width={12} height={7.41} size={20} />
    </span>
  );
}

const optionClass =
  'group/opt flex min-h-[max(var(--vc-select-option-min-height),var(--vc-input-target-min-size))] w-full cursor-pointer items-center gap-2 rounded-small px-3 py-[var(--vc-density-menu-item-padding-y)] type-body-reading text-select-option select-none ' +
  'not-aria-selected:not-data-[highlighted]:hover:bg-select-option-hover ' +
  'aria-selected:bg-select-option-selected ' +
  'data-[highlighted]:bg-select-option-highlighted data-[highlighted]:focus-ring-inset data-[highlighted]:outline-select-option-highlight ' +
  'aria-selected:data-[highlighted]:bg-select-option-selected ' +
  'aria-disabled:cursor-not-allowed aria-disabled:text-select-option-disabled';

export const Select = forwardRef<HTMLElement, SelectProps>(function Select(props, ref) {
  const { label, hideLabel = false, options, value, defaultValue, onValueChange, placeholder = 'Select an option', size = 'medium', required, disabled, helperText, error, name, id: idProp, popup = 'native', className, 'aria-describedby': describedByProp } = props;
  const reactId = useId();
  const id = idProp ?? `${reactId}-select`;
  const labelId = `${reactId}-label`;
  const helperId = `${reactId}-helper`;
  const errorId = `${reactId}-error`;
  const listId = `${reactId}-list`;
  const invalid = Boolean(error);
  const describedBy = [describedByProp, invalid ? errorId : undefined, helperText ? helperId : undefined].filter(Boolean).join(' ') || undefined;

  const [inner, setInner] = useState(defaultValue ?? '');
  const current = value !== undefined ? value : inner;
  const commit = useCallback((v: string) => { if (value === undefined) setInner(v); onValueChange?.(v); }, [value, onValueChange]);
  const selected = options.find((o) => o.value === current);

  /* ---- custom popup state */
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1); // highlighted option index
  const trigger = useRef<HTMLDivElement | null>(null);
  // The popup is positioned from, and as wide as, the whole field (border to border), not the inner combobox.
  const frameRef = useRef<HTMLDivElement | null>(null);
  const list = useRef<HTMLUListElement | null>(null);
  const { pos } = useAnchoredPosition(open, frameRef, list, { matchWidth: true, deps: [options.length] });
  const typed = useRef({ text: '', t: 0 });

  const enabled = useMemo(() => options.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0), [options]);
  const firstEnabled = enabled[0] ?? -1;
  const lastEnabled = enabled[enabled.length - 1] ?? -1;
  const step = useCallback((from: number, by: number) => {
    if (!enabled.length) return -1;
    const pool = by > 0 ? enabled.filter((i) => i > from) : enabled.filter((i) => i < from).reverse();
    const n = Math.abs(by);
    if (!pool.length) return from;
    return pool[Math.min(n, pool.length) - 1];
  }, [enabled]);

  const openList = useCallback((at: 'selected' | 'first' | 'last') => {
    if (disabled) return;
    const sel = options.findIndex((o) => o.value === current && !o.disabled);
    setActive(at === 'last' ? lastEnabled : at === 'first' ? firstEnabled : sel >= 0 ? sel : firstEnabled);
    setOpen(true);
  }, [disabled, options, current, firstEnabled, lastEnabled]);
  const closeList = useCallback(() => setOpen(false), []);
  const commitIndex = useCallback((i: number) => { const o = options[i]; if (o && !o.disabled) commit(o.value); }, [options, commit]);

  const typeAhead = useCallback((ch: string, from: number) => {
    const now = Date.now();
    typed.current = { text: now - typed.current.t > 500 ? ch : typed.current.text + ch, t: now };
    const t = typed.current.text.toLowerCase();
    const order = [...enabled.filter((i) => i >= (t.length > 1 ? from : from + 1)), ...enabled.filter((i) => i < (t.length > 1 ? from : from + 1))];
    return order.find((i) => options[i].label.toLowerCase().startsWith(t)) ?? -1;
  }, [enabled, options]);

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const k = e.key;
    if (!open) {
      if (k === 'Enter' || k === ' ' || k === 'ArrowDown') { e.preventDefault(); openList('selected'); }
      else if (k === 'ArrowUp') { e.preventDefault(); openList('last'); }
      else if (k === 'Home') { e.preventDefault(); openList('first'); }
      else if (k === 'End') { e.preventDefault(); openList('last'); }
      else if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); const i = typeAhead(k, options.findIndex((o) => o.value === current)); openList('selected'); if (i >= 0) setActive(i); }
      return;
    }
    if (k === 'ArrowDown') { e.preventDefault(); setActive((a) => step(a, 1)); }
    else if (k === 'ArrowUp') { e.preventDefault(); setActive((a) => step(a, -1)); }
    else if (k === 'Home') { e.preventDefault(); setActive(firstEnabled); }
    else if (k === 'End') { e.preventDefault(); setActive(lastEnabled); }
    else if (k === 'PageDown') { e.preventDefault(); setActive((a) => step(a, 10)); }
    else if (k === 'PageUp') { e.preventDefault(); setActive((a) => step(a, -10)); }
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); commitIndex(active); closeList(); }
    else if (k === 'Escape') { e.preventDefault(); closeList(); }
    else if (k === 'Tab') { commitIndex(active); closeList(); } // like a native select: commit and move on, no trap
    else if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); const i = typeAhead(k, active); if (i >= 0) setActive(i); }
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const n = e.target as Node;
      if (list.current?.contains(n) || trigger.current?.contains(n)) return;
      closeList();
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open, closeList]);

  // Keep the highlighted row in view.
  useEffect(() => {
    if (open && active >= 0) list.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [open, active, pos]);

  const scope = open ? portalScopeAttributes(trigger.current) : null;
  const setTrigger = (node: HTMLDivElement | null) => {
    trigger.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) (ref as { current: HTMLElement | null }).current = node;
  };

  const frame = (child: ReactNode, extra?: Record<string, string | undefined>) => (
    <div
      ref={frameRef}
      data-vc-part="field"
      data-invalid={invalid ? '' : undefined}
      data-open={open ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      className={selectFieldClass(size)}
      {...extra}
    >
      {child}
    </div>
  );

  return (
    <div data-vc-component="select" data-popup={popup} data-size={size} className={cx('group/sel flex w-full min-w-0 flex-col gap-[var(--vc-density-form-label-gap)]', className)}>
      <div className={cx('flex items-center gap-1', hideLabel && 'sr-only')}>
        <label id={labelId} htmlFor={popup === 'native' ? id : undefined} onClick={() => popup === 'custom' && trigger.current?.focus()} className="type-label-control text-primary group-has-[[data-disabled]]/sel:text-select-disabled">{label}</label>
        {required ? <RequiredMark className="type-label-control text-primary" /> : null}
      </div>

      {popup === 'native' ? (
        frame(
          <>
            <select
              ref={ref as React.Ref<HTMLSelectElement>}
              id={id}
              name={name}
              value={value}
              defaultValue={value === undefined ? defaultValue ?? '' : undefined}
              required={required}
              disabled={disabled}
              aria-invalid={invalid ? true : undefined}
              aria-describedby={describedBy}
              onChange={(e) => commit(e.target.value)}
              data-empty={current === '' ? '' : undefined}
              className={cx('min-w-0 flex-1 cursor-pointer self-stretch appearance-none border-0 bg-transparent p-0 text-select-value outline-none data-[empty]:text-select-placeholder disabled:cursor-not-allowed disabled:text-select-disabled', textClass)}
            >
              {/* The placeholder is a hidden, disabled first option, never the accessible name. */}
              <option value="" disabled hidden>{placeholder}</option>
              {options.map((o) => <option key={o.value} value={o.value} disabled={o.disabled}>{o.label}</option>)}
            </select>
            <Chevron />
          </>,
        )
      ) : (
        <>
          {frame(
            <>
              <div
                ref={setTrigger}
                id={id}
                role="combobox"
                tabIndex={disabled ? -1 : 0}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={open ? listId : undefined}
                aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
                aria-labelledby={labelId}
                aria-describedby={describedBy}
                aria-invalid={invalid ? true : undefined}
                aria-required={required || undefined}
                aria-disabled={disabled || undefined}
                onKeyDown={onKeyDown}
                onClick={() => (open ? closeList() : openList('selected'))}
                className={cx('flex min-w-0 flex-1 cursor-pointer items-center self-stretch outline-none aria-disabled:cursor-not-allowed', textClass)}
              >
                <span className={cx('min-w-0 flex-1 truncate', selected ? 'text-select-value' : 'text-select-placeholder', 'group-data-[disabled]:text-select-disabled')}>{selected ? selected.label : placeholder}</span>
              </div>
              <Chevron open={open} />
            </>,
          )}
          {name ? <input type="hidden" name={name} value={current} /> : null}
          {open && scope
            ? createPortal(
                <ul
                  ref={list}
                  id={listId}
                  role="listbox"
                  aria-labelledby={labelId}
                  data-vc-component="select-list"
                  data-placement={pos?.placement}
                  {...scope}
                  style={{ position: 'fixed', left: pos?.left ?? 0, top: pos?.top ?? 0, width: pos?.width, visibility: pos ? 'visible' : 'hidden' }}
                  className="z-50 m-0 box-border flex max-h-[var(--vc-select-list-max-height)] list-none flex-col gap-1 overflow-y-auto rounded-container border border-select-list bg-select-list p-1 shadow-overlay"
                >
                  {options.map((o, i) => (
                    <li
                      key={o.value}
                      id={`${listId}-${i}`}
                      role="option"
                      data-index={i}
                      aria-selected={o.value === current}
                      aria-disabled={o.disabled || undefined}
                      data-highlighted={i === active ? '' : undefined}
                      onMouseMove={() => { if (!o.disabled && i !== active) setActive(i); }}
                      onClick={() => { if (o.disabled) return; commit(o.value); closeList(); trigger.current?.focus(); }}
                      className={optionClass}
                    >
                      {o.avatar ? <Avatar {...o.avatar} name={o.label} size="xs" decorative /> : null}
                      <span className="min-w-0 flex-1 wrap-anywhere">{o.label}</span>
                      <span aria-hidden className="inline-flex size-5 shrink-0 items-center justify-center text-select-option-check">
                        {o.value === current ? <Glyph src={checkIcon} width={17.59} height={13.41} size={20} /> : null}
                      </span>
                    </li>
                  ))}
                </ul>,
                document.body,
              )
            : null}
        </>
      )}

      <ErrorRow id={errorId} message={error} textClassName="text-feedback-error" iconClassName="icon-feedback-error" />
      {helperText ? <HelperRow id={helperId} className="text-select-helper group-has-[[data-disabled]]/sel:text-select-disabled">{helperText}</HelperRow> : null}
    </div>
  );
});
