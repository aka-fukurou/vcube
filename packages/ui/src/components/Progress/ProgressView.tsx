import { useId, useLayoutEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import chevronDownIcon from '../../assets/chevron-down.svg';
import { cx } from '../../utils/cx';
import { Glyph } from '../../utils/Glyph';
import { StatusChip, type StatusChipTone } from '../StatusChip/StatusChip';
import { Connector, Indicator, Segment, isPassed, type ProgressState } from './parts';

/*
 * The layouts Stepper and Tracker share (Figma Stepper 1445:8421, Tracker 1445:8897). Internal.
 * Connectors, numbers, counts and segments are all derived from the items' states, so they cannot drift.
 */
export type ProgressLayout = 'auto' | 'horizontal' | 'vertical' | 'summary';

export interface ProgressDetail { label: string; value: string }

export interface ProgressItem {
  id: string;
  label: string;
  state: ProgressState;
  description?: string;
  /** The written reason for an error, skipped or cancelled state. Defaults to the state's word. */
  note?: string;
  timestamp?: string;
  chip?: { label: string; tone?: StatusChipTone };
  details?: ProgressDetail[];
}

export interface ProgressViewProps extends HTMLAttributes<HTMLDivElement> {
  kind: 'stepper' | 'tracker';
  items: ProgressItem[];
  layout: ProgressLayout;
  /** Names the list for assistive technology. */
  label: string;
  stateWords: Record<ProgressState, string>;
  count: (position: number, total: number) => string;
  next: (item: ProgressItem) => string;
  showAll: (total: number) => string;
  hideAll: string;
  onItemSelect?: (id: string) => void;
}

/** Horizontal needs about this much room per item (documented in Figma, "Desktop specifications"). */
const ITEM_WIDTH = 90;
const MAX_HORIZONTAL = 6;
/** Narrower than this is a phone: Stepper shows Summary, Tracker shows Vertical. */
const NARROW = 480;

export function resolveProgressLayout(kind: 'stepper' | 'tracker', width: number, total: number): Exclude<ProgressLayout, 'auto'> {
  if (width < NARROW) return kind === 'stepper' ? 'summary' : 'vertical';
  return total <= MAX_HORIZONTAL && width >= total * ITEM_WIDTH ? 'horizontal' : 'vertical';
}

const clickable = (item: ProgressItem) => item.state === 'completed' || item.state === 'error';
const hasNote = (state: ProgressState) => state === 'error' || state === 'skipped' || state === 'cancelled';
/** Exception stages start open. */
const startsOpen = (item: ProgressItem) => item.state === 'error' || item.state === 'cancelled' || Boolean(item.chip);

const labelClass = (state: ProgressState) =>
  state === 'current' || state === 'error' ? 'text-primary type-heading-group'
    : state === 'upcoming' || state === 'skipped' ? 'text-secondary type-body-compact'
      : 'text-primary type-label-control';
const noteClass = (state: ProgressState) => (state === 'error' ? 'text-[var(--vc-color-status-danger-emphasis)]' : 'text-secondary');

function Note({ item, word }: { item: ProgressItem; word: string }) {
  if (!hasNote(item.state)) return null;
  return <span className={cx('block type-meta-default', noteClass(item.state))}>{item.note ?? word}</span>;
}

const interactive = 'cursor-pointer rounded-control hover:bg-surface-subtle focus-visible:focus-ring';

function Horizontal({ kind, items, label, stateWords, onItemSelect }: ProgressViewProps) {
  return (
    <ol aria-label={label} className="m-0 flex list-none items-stretch p-0">
      {items.map((item, i) => {
        const body = (
          <>
            <span className="flex h-6 w-full items-center gap-2">
              <Connector orientation="horizontal" filled={i > 0 && isPassed(items[i - 1]!.state)} hidden={i === 0} />
              <Indicator state={item.state} number={kind === 'stepper' ? i + 1 : undefined} />
              <Connector orientation="horizontal" filled={isPassed(item.state)} hidden={i === items.length - 1} />
            </span>
            <span className="flex w-full flex-col items-center gap-1 px-2 text-center [overflow-wrap:anywhere]">
              <span className="sr-only">{stateWords[item.state]}: </span>
              <span className={labelClass(item.state)}>{item.label}</span>
              {item.timestamp ? <span className="text-secondary type-meta-default">{item.timestamp}</span> : null}
              <Note item={item} word={stateWords[item.state]} />
              {item.description ? <span className="text-secondary type-meta-default">{item.description}</span> : null}
              {item.chip ? <StatusChip tone={item.chip.tone ?? 'warning'} label={item.chip.label} /> : null}
            </span>
          </>
        );
        const box = 'flex w-full flex-col items-center gap-2 py-2';
        return (
          <li key={item.id} data-state={item.state} aria-current={item.state === 'current' ? 'step' : undefined} className="flex min-w-0 flex-1">
            {onItemSelect && clickable(item)
              ? <button type="button" className={cx(box, interactive, 'min-h-[var(--vc-input-target-min-size)]')} onClick={() => onItemSelect(item.id)}>{body}</button>
              : <div className={box}>{body}</div>}
          </li>
        );
      })}
    </ol>
  );
}

function VerticalItem({ item, index, items, kind, stateWords, onItemSelect }: ProgressViewProps & { item: ProgressItem; index: number }) {
  const expandable = kind === 'tracker' && Boolean(item.details?.length);
  const [open, setOpen] = useState(() => startsOpen(item));
  const detailsId = useId();
  const last = index === items.length - 1;
  const select = onItemSelect && clickable(item) ? () => onItemSelect(item.id) : undefined;
  const toggle = expandable ? () => setOpen((o) => !o) : undefined;

  const heading = (
    <span className="flex w-full items-start gap-2 text-start">
      <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
        <span className="sr-only">{stateWords[item.state]}: </span>
        <span className={labelClass(item.state)}>{item.label}</span>
      </span>
      {item.timestamp ? <span className="shrink-0 text-secondary type-meta-default">{item.timestamp}</span> : null}
      {expandable ? <Glyph src={chevronDownIcon} width={12} height={7.41} size={20} className={cx('text-secondary', open && 'rotate-180')} /> : null}
    </span>
  );
  const text = (
    <>
      {heading}
      <span className="block text-start"><Note item={item} word={stateWords[item.state]} /></span>
      {item.description ? <span className="block text-start text-secondary type-meta-default">{item.description}</span> : null}
    </>
  );
  const textBox = 'flex w-full flex-col gap-1 pt-0.5';
  const action = select ?? toggle;

  return (
    <li data-state={item.state} aria-current={item.state === 'current' ? 'step' : undefined} className="flex gap-3 px-2">
      <span className="flex w-6 shrink-0 flex-col items-center gap-1">
        <Indicator state={item.state} number={kind === 'stepper' ? index + 1 : undefined} />
        <Connector orientation="vertical" filled={isPassed(item.state)} hidden={last} />
      </span>
      {/* Density changes only the space between items; the touch target floor outranks it. */}
      <div className={cx('flex min-h-[var(--vc-input-target-min-size)] min-w-0 flex-1 flex-col gap-1', !last && 'pb-[var(--vc-density-layout-section-gap)]')}>
        {action ? (
          <button
            type="button"
            onClick={action}
            aria-expanded={toggle && !select ? open : undefined}
            aria-controls={toggle && !select ? detailsId : undefined}
            className={cx(textBox, interactive, 'min-h-[var(--vc-input-target-min-size)]')}
          >
            {text}
          </button>
        ) : <div className={textBox}>{text}</div>}
        {item.chip ? <StatusChip className="self-start" tone={item.chip.tone ?? 'warning'} label={item.chip.label} /> : null}
        {expandable ? (
          <dl id={detailsId} hidden={!open} className="m-0 flex flex-col gap-2 rounded-control bg-canvas p-3 type-meta-default [&[hidden]]:hidden">
            {item.details!.map((d) => (
              <div key={d.label} className="flex gap-2">
                <dt className="w-[88px] shrink-0 text-secondary">{d.label}</dt>
                <dd className="m-0 min-w-0 flex-1 text-primary [overflow-wrap:anywhere]">{d.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </li>
  );
}

function Vertical(props: ProgressViewProps) {
  return (
    <ol aria-label={props.label} className="m-0 flex list-none flex-col p-0">
      {props.items.map((item, i) => <VerticalItem key={item.id} {...props} item={item} index={i} />)}
    </ol>
  );
}

/** The item the Summary names: where the person is, else what went wrong, else what comes next. */
function focusIndex(items: ProgressItem[]) {
  for (const match of [(s: ProgressState) => s === 'current', (s: ProgressState) => s === 'error' || s === 'cancelled', (s: ProgressState) => s === 'upcoming']) {
    const i = items.findIndex((item) => match(item.state));
    if (i >= 0) return i;
  }
  return items.length - 1;
}

function Summary(props: ProgressViewProps) {
  const { items, stateWords, count, next, showAll, hideAll } = props;
  const [open, setOpen] = useState(false);
  const listId = useId();
  const at = focusIndex(items);
  const item = items[at];
  if (!item) return null;
  const following = items[at + 1];
  const problem = items.find((x) => x.state === 'error') ?? (item.state === 'cancelled' ? item : undefined);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1" aria-live="polite" aria-atomic="true">
        <div className="flex items-center gap-2">
          <span className="min-w-0 flex-1 text-secondary type-label-status">{count(at + 1, items.length)}</span>
          {item.chip ? <StatusChip tone={item.chip.tone ?? 'warning'} label={item.chip.label} /> : null}
        </div>
        <span className="text-primary type-heading-section">{item.label}</span>
        {problem ? (
          <span className={cx('type-meta-default', noteClass(problem.state))}>
            {problem === item ? '' : `${problem.label}: `}{problem.note ?? stateWords[problem.state]}
          </span>
        ) : null}
      </div>
      <div aria-hidden className="flex gap-1">
        {items.map((x) => <Segment key={x.id} state={x.state === 'error' ? 'error' : isPassed(x.state) || x.state === 'current' ? 'filled' : 'empty'} />)}
      </div>
      {following && following.state === 'upcoming' ? <span className="text-secondary type-meta-default">{next(following)}</span> : null}
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex min-h-11 cursor-pointer items-center gap-1 self-start rounded-small text-link type-label-control hover:underline focus-visible:focus-ring"
      >
        {open ? hideAll : showAll(items.length)}
        <Glyph src={chevronDownIcon} width={12} height={7.41} size={20} className={open ? 'rotate-180' : undefined} />
      </button>
      <div id={listId}>{open ? <Vertical {...props} /> : null}</div>
    </div>
  );
}

export function ProgressView({ kind, items, layout, label, stateWords, count, next, showAll, hideAll, onItemSelect, className, ...rest }: ProgressViewProps): ReactNode {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (layout !== 'auto' || !el) return;
    const read = () => setWidth(el.getBoundingClientRect().width);
    read();
    const observer = new ResizeObserver(read);
    observer.observe(el);
    return () => observer.disconnect();
  }, [layout]);

  const shown = layout !== 'auto' ? layout : width === null ? 'vertical' : resolveProgressLayout(kind, width, items.length);
  const props = { kind, items, layout, label, stateWords, count, next, showAll, hideAll, onItemSelect };
  return (
    <div ref={ref} data-vc-component={kind} data-layout={shown} className={cx('w-full min-w-0', className)} {...rest}>
      {shown === 'horizontal' ? <Horizontal {...props} /> : shown === 'vertical' ? <Vertical {...props} /> : <Summary {...props} />}
    </div>
  );
}
