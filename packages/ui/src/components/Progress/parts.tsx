import checkIcon from '../../assets/check.svg';
import closeIcon from '../../assets/close.svg';
import priorityHighIcon from '../../assets/priority-high.svg';
import { cx } from '../../utils/cx';
import { Glyph } from '../../utils/Glyph';

/*
 * Shared building blocks of Stepper and Tracker (Figma Progress/Indicator 1443:1519, Progress/Connector 1443:1524,
 * Progress/Segment 1443:1528). Not exported from @vcube/ui: use Stepper or Tracker.
 *
 * The indicator's shape carries the state (check, number or dot, exclamation, dash, cross), never color alone.
 * Every mark is drawn with borders or `paint-current`, so it survives forced-colors mode.
 */
export type ProgressState = 'completed' | 'current' | 'upcoming' | 'error' | 'skipped' | 'cancelled';

/** A state that lets the line after it fill. */
export const isPassed = (state: ProgressState) => state === 'completed' || state === 'skipped';

// Class names are written out in full, because Tailwind can't see names built at runtime.
const discs: Record<ProgressState, string> = {
  completed: 'border border-progress-indicator-completed bg-progress-indicator-completed',
  current: 'border-2 border-[var(--vc-progress-indicator-current-background)] bg-progress-indicator-current',
  upcoming: 'border border-progress-indicator-upcoming bg-progress-indicator-upcoming',
  error: 'border border-[var(--vc-progress-indicator-error-background)] bg-progress-indicator-error',
  skipped: 'border border-progress-indicator-skipped bg-progress-indicator-upcoming',
  cancelled: 'border border-progress-indicator-cancelled bg-progress-indicator-cancelled',
};

export function Indicator({ state, number }: { state: ProgressState; number?: number }) {
  return (
    <span
      aria-hidden
      data-vc-part="indicator"
      data-state={state}
      className={cx('flex size-[var(--vc-progress-indicator-size)] shrink-0 items-center justify-center rounded-pill', discs[state])}
    >
      {state === 'completed' ? <Glyph src={checkIcon} width={17.59} height={13.41} size={16} className="icon-progress-indicator-completed" /> : null}
      {state === 'error' ? <Glyph src={priorityHighIcon} width={4} height={18} size={16} className="icon-progress-indicator-error" /> : null}
      {state === 'cancelled' ? <Glyph src={closeIcon} width={14} height={14} size={16} className="icon-progress-indicator-cancelled" /> : null}
      {state === 'skipped' ? <span className="w-[9px] border-t border-[var(--vc-progress-indicator-skipped-icon)]" /> : null}
      {state === 'current' && number !== undefined ? <span className="text-progress-indicator-current type-label-status-strong">{number}</span> : null}
      {state === 'current' && number === undefined ? <span className="size-[var(--vc-progress-indicator-dot-size)] rounded-pill text-progress-indicator-current paint-current" /> : null}
      {state === 'upcoming' && number !== undefined ? <span className="text-progress-indicator-upcoming type-label-status">{number}</span> : null}
    </span>
  );
}

/** The line between two items. Drawn as a border so it stays visible in forced-colors mode. */
export function Connector({ orientation, filled, hidden }: { orientation: 'horizontal' | 'vertical'; filled: boolean; hidden?: boolean }) {
  return (
    <span
      aria-hidden
      data-vc-part="connector"
      data-filled={filled}
      className={cx(
        'min-h-0 min-w-0 flex-1',
        orientation === 'horizontal'
          ? 'h-0 border-t-[length:var(--vc-progress-connector-thickness)]'
          : 'w-0 border-l-[length:var(--vc-progress-connector-thickness)]',
        filled ? 'border-[var(--vc-progress-connector-filled)]' : 'border-[var(--vc-progress-connector-empty)]',
        hidden && 'invisible',
      )}
    />
  );
}

/** One bar of the Summary layout. Filled is solid; Empty is an outline, so they differ without color. */
export function Segment({ state }: { state: 'filled' | 'empty' | 'error' }) {
  return (
    <span
      data-vc-part="segment"
      data-state={state}
      className={cx(
        'h-[var(--vc-progress-segment-height)] min-w-0 flex-1 rounded-small',
        state === 'filled' && 'border-2 border-[var(--vc-progress-connector-filled)] bg-[var(--vc-progress-connector-filled)]',
        state === 'error' && 'border-2 border-[var(--vc-progress-indicator-error-background)] bg-progress-indicator-error',
        state === 'empty' && 'border border-progress-indicator-upcoming bg-progress-indicator-upcoming',
      )}
    />
  );
}
