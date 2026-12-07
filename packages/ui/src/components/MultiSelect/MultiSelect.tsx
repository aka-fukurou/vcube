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
import { Avatar, type AvatarProps } from '../Avatar/Avatar';
import cancelIcon from '../../assets/cancel.svg';
import checkIcon from '../../assets/check.svg';
import { Glyph } from '../../utils/Glyph';
import { cx } from '../../utils/cx';
import { portalScopeAttributes } from '../../theme/portalScope';
import { useAnchoredPosition } from '../../utils/useAnchoredPosition';
import { ErrorRow, HelperRow, RequiredMark } from '../shared/FieldParts';
import { Chevron, selectFieldClass } from '../Select/Select';
import { TextButton } from '../TextButton/TextButton';

/*
 * Multi-select (Figma "Component / Forms → Multi-select"): choose any number of options from a short list.
 * One component serves dashboard filters (the parent applies each change immediately) and form fields
 * (the value is a draft; the parent form owns Save). Same field anatomy as Select (40 / 48 px trigger, label,
 * helper and error rows), with Checkbox rows in the panel.
 *
 * Selection is never a visual variant: the trigger shows a summary ("All facilities" when none, the name when
 * one, "2 facilities selected" when more). The summary does not name the checked options; reopening the list
 * shows exactly which are checked.
 *
 * Structure and behavior from the Figma handoff:
 *  - trigger: <button aria-haspopup="listbox" aria-expanded aria-controls>, named by the label plus the summary
 *  - "Clear <thing>" is a separate button drawn inside the field but a DOM SIBLING of the trigger (never nested in
 *    it). It appears only when something is selected; activating it empties the selection and focuses the trigger
 *  - panel: non-modal, portaled, as wide as the trigger, scrolls past 340 px, opens below and flips above
 *  - optional search field (a labelled input, not a combobox) sits above the list, outside the listbox
 *  - list: <ul role="listbox" aria-multiselectable="true">, <li role="option" aria-selected>; the checkbox drawing
 *    is decorative. Selection, hover and keyboard focus are independent
 *  - closed: Enter, Space or Down open; focus goes to the search field, else the first checked option, else the first
 *  - open: Down / Up / Home / End move FOCUS only (stopping at the ends), Space toggles and the panel stays open,
 *    Enter is unassigned, typing type-aheads when there is no search field, Escape closes and returns focus to the
 *    trigger, Tab closes and moves on (no trap), a click outside closes
 *  - filtering hides options but keeps their selection, and the summary counts hidden selections. "Clear search"
 *    clears only the query and keeps focus in the search field
 *  - result counts and the no-results message are announced from polite live regions
 */
export interface MultiSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  /**
   * Figma "Show avatar" (Multi-select/Option): an X-small Avatar between the checkbox and the label, for user pickers.
   * The label is the person's visible name, so the avatar is decorative. Do not set `name` or `size` here.
   */
  avatar?: Omit<AvatarProps, 'name' | 'size' | 'decorative'>;
}

export interface MultiSelectProps {
  label: string;
  hideLabel?: boolean;
  options: MultiSelectOption[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Shown (muted) when nothing is selected and no `emptyLabel` is given. */
  placeholder?: string;
  /** Shown as the value when nothing is selected, for filters ("All facilities"). */
  emptyLabel?: string;
  /** Override the summary. Default: the name for one, "<n> selected" for more. */
  formatSummary?: (selected: MultiSelectOption[]) => string;
  size?: 'small' | 'medium';
  required?: boolean;
  disabled?: boolean;
  helperText?: ReactNode;
  error?: ReactNode;
  /** Show the Clear button inside the field while something is selected. */
  clearable?: boolean;
  /** Accessible name of the Clear button, e.g. "Clear facility filter". Required with `clearable`. */
  clearLabel?: string;
  /** Add a search field to the panel. */
  searchable?: boolean;
  /** Accessible name of the search field, e.g. "Search facilities". */
  searchLabel?: string;
  /** Message for a query with no matches. */
  noResultsMessage?: (query: string) => string;
  /** Message announced for the number of visible options while searching. */
  resultsMessage?: (count: number) => string;
  name?: string;
  id?: string;
  className?: string;
  'aria-describedby'?: string;
}

const rowClass =
  'group/opt flex min-h-12 w-full cursor-pointer items-start gap-1 rounded-small py-2 pl-1 pr-3 type-body-reading text-select-option select-none outline-none ' +
  'hover:bg-select-option-hover ' +
  'focus-visible:bg-select-option-highlighted focus-visible:focus-ring-inset focus-visible:outline-select-option-highlight ' +
  'aria-disabled:cursor-not-allowed aria-disabled:text-select-option-disabled';

const boxClass =
  'inline-flex size-[var(--vc-checkbox-size-box)] items-center justify-center rounded-small border-[length:var(--vc-border-width-strong)] bg-checkbox-box border-checkbox-box ' +
  'group-hover/opt:border-checkbox-box-hover ' +
  'group-aria-selected/opt:border-[var(--vc-checkbox-selected-background-default)] group-aria-selected/opt:bg-checkbox-selected ' +
  'group-aria-selected/opt:group-hover/opt:border-[var(--vc-checkbox-selected-background-hover)] group-aria-selected/opt:group-hover/opt:bg-checkbox-selected-hover ' +
  'group-aria-disabled/opt:border-checkbox-box-disabled group-aria-disabled/opt:bg-checkbox-box-disabled ' +
  'group-aria-disabled/opt:group-aria-selected/opt:border-[var(--vc-checkbox-selected-background-disabled)] group-aria-disabled/opt:group-aria-selected/opt:bg-checkbox-selected-disabled';

export const MultiSelect = forwardRef<HTMLButtonElement, MultiSelectProps>(function MultiSelect(props, forwardedRef) {
  const {
    label, hideLabel = false, options, value, defaultValue, onValueChange, placeholder = 'Select options', emptyLabel, formatSummary,
    size = 'medium', required, disabled, helperText, error, clearable = false, clearLabel, searchable = false, searchLabel,
    noResultsMessage = (q) => `No options match ‘${q}’`, resultsMessage = (n) => `${n} option${n === 1 ? '' : 's'} available`,
    name, id: idProp, className, 'aria-describedby': describedByProp,
  } = props;
  const reactId = useId();
  const id = idProp ?? `${reactId}-trigger`;
  const labelId = `${reactId}-label`;
  const valueId = `${reactId}-value`;
  const helperId = `${reactId}-helper`;
  const errorId = `${reactId}-error`;
  const panelId = `${reactId}-panel`;
  const listId = `${reactId}-list`;
  const invalid = Boolean(error);
  const describedBy = [describedByProp, invalid ? errorId : undefined, helperText ? helperId : undefined].filter(Boolean).join(' ') || undefined;

  const [inner, setInner] = useState<string[]>(defaultValue ?? []);
  const current = value ?? inner;
  const setValue = useCallback((next: string[]) => { if (value === undefined) setInner(next); onValueChange?.(next); }, [value, onValueChange]);
  const selected = useMemo(() => options.filter((o) => current.includes(o.value)), [options, current]);
  const summary = selected.length === 0 ? emptyLabel ?? placeholder : formatSummary ? formatSummary(selected) : selected.length === 1 ? selected[0].label : `${selected.length} selected`;
  const muted = selected.length === 0 && !emptyLabel;

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const trigger = useRef<HTMLButtonElement | null>(null);
  const container = useRef<HTMLDivElement | null>(null);
  const panel = useRef<HTMLDivElement | null>(null);
  const search = useRef<HTMLInputElement | null>(null);
  const visible = useMemo(() => options.filter((o) => o.label.toLowerCase().includes(query.trim().toLowerCase())), [options, query]);
  const { pos } = useAnchoredPosition(open, container, panel, { matchWidth: true, deps: [visible.length] });
  const typed = useRef({ text: '', t: 0 });
  const restoreFocus = useRef(true);

  const close = useCallback((restore: boolean) => { restoreFocus.current = restore; setOpen(false); }, []);
  const toggle = useCallback((v: string) => setValue(current.includes(v) ? current.filter((x) => x !== v) : [...current, v]), [current, setValue]);
  const rows = () => (panel.current ? [...panel.current.querySelectorAll<HTMLElement>('[role="option"]:not([aria-disabled="true"])')] : []);
  const allRows = () => (panel.current ? [...panel.current.querySelectorAll<HTMLElement>('[role="option"]')] : []);

  // Open: focus the search field, else the first checked option, else the first option.
  const opened = useRef(false);
  useEffect(() => {
    if (open && pos && !opened.current) {
      opened.current = true;
      if (searchable && search.current) search.current.focus();
      else (allRows().find((r) => r.getAttribute('aria-selected') === 'true') ?? allRows()[0])?.focus();
    }
    if (!open) opened.current = false;
  }, [open, pos, searchable]);

  // After closing, hand focus back to the trigger unless the close came from an outside click or Tab.
  const was = useRef(false);
  useEffect(() => {
    if (was.current && !open) { if (restoreFocus.current) trigger.current?.focus(); setQuery(''); }
    was.current = open;
    if (open) restoreFocus.current = true;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const n = e.target as Node;
      if (panel.current?.contains(n) || container.current?.contains(n)) return;
      close(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open, close]);

  const move = (from: HTMLElement, to: 'next' | 'prev' | 'first' | 'last') => {
    const list = rows(); const i = list.indexOf(from);
    (to === 'first' ? list[0] : to === 'last' ? list[list.length - 1] : to === 'next' ? list[Math.min(i + 1, list.length - 1)] : list[Math.max(i - 1, 0)])?.focus();
  };

  const onPanelKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') { e.preventDefault(); close(true); }
    // Tab leaves in normal page order. The panel is portaled, so refocus the trigger first and let Tab continue from there.
    if (e.key === 'Tab') { trigger.current?.focus(); close(false); }
  };
  const onOptionKeyDown = (e: ReactKeyboardEvent<HTMLLIElement>, v: string) => {
    const el = e.currentTarget;
    const to = ({ ArrowDown: 'next', ArrowUp: 'prev', Home: 'first', End: 'last' } as const)[e.key as 'ArrowDown'];
    if (to) { e.preventDefault(); move(el, to); return; }
    if (e.key === ' ') { e.preventDefault(); toggle(v); return; }
    if (!searchable && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const now = Date.now();
      typed.current = { text: now - typed.current.t > 500 ? e.key : typed.current.text + e.key, t: now };
      const t = typed.current.text.toLowerCase();
      const list = rows(); const i = list.indexOf(el);
      const order = [...list.slice(i + (t.length > 1 ? 0 : 1)), ...list.slice(0, i + (t.length > 1 ? 0 : 1))];
      order.find((r) => (r.dataset.label ?? '').toLowerCase().startsWith(t))?.focus();
    }
  };

  const scope = open ? portalScopeAttributes(container.current) : null;
  const setTrigger = (node: HTMLButtonElement | null) => {
    trigger.current = node;
    if (typeof forwardedRef === 'function') forwardedRef(node);
    else if (forwardedRef) forwardedRef.current = node;
  };

  return (
    <div data-vc-component="multi-select" data-size={size} className={cx('group/sel flex w-full min-w-0 flex-col gap-1', className)}>
      <div className={cx('flex items-center gap-1', hideLabel && 'sr-only')}>
        <label id={labelId} onClick={() => trigger.current?.focus()} className="type-label-control text-primary group-has-[[data-disabled]]/sel:text-select-disabled">{label}</label>
        {required ? <RequiredMark className="type-label-control text-primary" /> : null}
      </div>
      <div
        ref={container}
        data-vc-part="field"
        data-invalid={invalid ? '' : undefined}
        data-open={open ? '' : undefined}
        data-disabled={disabled ? '' : undefined}
        className={selectFieldClass(size)}
      >
        <button
          ref={setTrigger}
          id={id}
          type="button"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          aria-labelledby={`${labelId} ${valueId}`}
          aria-describedby={describedBy}
          aria-invalid={invalid ? true : undefined}
          aria-required={required || undefined}
          onClick={() => (open ? close(true) : setOpen(true))}
          onKeyDown={(e) => { if (e.key === 'ArrowDown' && !open) { e.preventDefault(); setOpen(true); } }}
          className="flex min-w-0 flex-1 cursor-pointer items-center self-stretch border-0 bg-transparent p-0 text-left outline-none disabled:cursor-not-allowed"
        >
          <span id={valueId} className={cx('type-body-reading min-w-0 flex-1 truncate', muted ? 'text-select-placeholder' : 'text-select-value', 'group-data-[disabled]:text-select-disabled')}>{summary}</span>
        </button>
        {/* A sibling of the trigger, never nested in it: it is reachable and operable independently. */}
        {clearable && selected.length > 0 && !disabled ? (
          <button
            type="button"
            aria-label={clearLabel ?? `Clear ${label}`}
            data-vc-part="clear"
            onClick={() => { setValue([]); trigger.current?.focus(); }}
            className="inline-flex h-6 w-7 shrink-0 cursor-pointer items-center justify-center rounded-small icon-select focus-visible:focus-ring"
          >
            <Glyph src={cancelIcon} width={20} height={20} size={20} />
          </button>
        ) : null}
        <span onClick={() => !disabled && (open ? close(true) : (trigger.current?.focus(), setOpen(true)))} className="inline-flex cursor-pointer">
          <Chevron open={open} />
        </span>
      </div>
      {name ? selected.map((o) => <input key={o.value} type="hidden" name={name} value={o.value} />) : null}

      {open && scope
        ? createPortal(
            <div
              ref={panel}
              id={panelId}
              data-vc-component="multi-select-panel"
              data-placement={pos?.placement}
              {...scope}
              onKeyDown={onPanelKeyDown}
              style={{ position: 'fixed', left: pos?.left ?? 0, top: pos?.top ?? 0, width: pos?.width, visibility: pos ? 'visible' : 'hidden' }}
              className="z-50 box-border flex flex-col overflow-hidden rounded-container border border-select-list bg-select-list shadow-overlay"
            >
              {searchable ? (
                <div className="flex items-center gap-2 border-b border-subtle p-2">
                  <input
                    ref={search}
                    type="text"
                    value={query}
                    aria-label={searchLabel ?? `Search ${label}`}
                    placeholder={searchLabel ?? `Search ${label}`}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); rows()[0]?.focus(); } }}
                    className="h-10 min-w-0 flex-1 rounded-control border border-select bg-select px-3 type-body-compact text-select-value outline-none placeholder:text-select-placeholder focus-visible:focus-ring"
                  />
                  {query ? (
                    <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); search.current?.focus(); }} className="inline-flex h-6 w-7 shrink-0 cursor-pointer items-center justify-center rounded-small icon-select focus-visible:focus-ring">
                      <Glyph src={cancelIcon} width={20} height={20} size={20} />
                    </button>
                  ) : null}
                </div>
              ) : null}
              {searchable ? <p role="status" className="sr-only">{query && visible.length > 0 ? resultsMessage(visible.length) : ''}</p> : null}
              <ul
                id={listId}
                role="listbox"
                aria-multiselectable="true"
                aria-labelledby={labelId}
                className="m-0 flex max-h-[var(--vc-multi-select-list-max-height)] list-none flex-col gap-1 overflow-y-auto p-1"
                hidden={visible.length === 0}
              >
                {visible.map((o) => {
                  const on = current.includes(o.value);
                  return (
                    <li
                      key={o.value}
                      role="option"
                      tabIndex={-1}
                      aria-selected={on}
                      aria-disabled={o.disabled || undefined}
                      data-label={o.label}
                      onClick={() => { if (!o.disabled) toggle(o.value); }}
                      onKeyDown={(e) => onOptionKeyDown(e, o.value)}
                      className={rowClass}
                    >
                      <span aria-hidden className="inline-flex size-[var(--vc-checkbox-size-target)] shrink-0 items-center justify-center">
                        <span className={boxClass}>
                          <Glyph src={checkIcon} width={17.59} height={13.41} size={16} className="invisible text-checkbox-mark group-aria-selected/opt:visible group-aria-disabled/opt:text-checkbox-mark-disabled" />
                        </span>
                      </span>
                      {o.avatar ? <span className="shrink-0 pt-1"><Avatar {...o.avatar} name={o.label} size="xs" decorative /></span> : null}
                      <span className="min-w-0 flex-1 pt-1 wrap-anywhere">{o.label}</span>
                    </li>
                  );
                })}
              </ul>
              {visible.length === 0 ? (
                <div className="flex flex-col items-start gap-1 p-3">
                  <p role="status" className="type-body-compact text-select-option">{noResultsMessage(query)}</p>
                  <TextButton size="small" onClick={() => { setQuery(''); search.current?.focus(); }}>Clear search</TextButton>
                </div>
              ) : null}
            </div>,
            document.body,
          )
        : null}

      <ErrorRow id={errorId} message={error} textClassName="text-feedback-error" iconClassName="icon-feedback-error" />
      {helperText ? <HelperRow id={helperId} className="text-select-helper group-has-[[data-disabled]]/sel:text-select-disabled">{helperText}</HelperRow> : null}
    </div>
  );
});
