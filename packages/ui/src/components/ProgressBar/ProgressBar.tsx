import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../../utils/cx';

/*
 * Progress bar (Figma "Components / Indicators → Progress bar", set 1495:3688): how far a task has got.
 *  - value: 0 to 100. Leave it out when the time is unknown (Figma "Value=Indeterminate"). Figma draws steps
 *    (0, 10, 25…) for mock-ups; code takes the exact number.
 *
 * 4 px pill track with a pill fill, the same at every density. The indeterminate segment is 30% of the track and
 * moves; with reduced motion it rests in the middle, as Figma draws it. Figma sets no motion, so the 1.5 s loop is
 * a code decision.
 *
 * The bar is never the only cue: the track is very faint against a surface, so write the percentage or status in
 * text beside it. It needs an accessible name, from the task or file it measures.
 *
 * The fill is a border, not a background, so forced-colors mode keeps it; the track gets an outline there.
 */
type ProgressBarName =
  | { /** Accessible name, e.g. "Uploading Delivery_Note.pdf". */ 'aria-label': string; 'aria-labelledby'?: string }
  | { 'aria-label'?: string; /** Id of the visible text that names the bar. */ 'aria-labelledby': string };

export type ProgressBarProps = Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'aria-label' | 'aria-labelledby'> &
  ProgressBarName & {
    /** 0 to 100; values outside are clamped. Omit (or pass a non-number such as 0/0) for indeterminate. */
    value?: number;
  };

export const ProgressBar = forwardRef<HTMLDivElement, ProgressBarProps>(function ProgressBar({ value, className, ...rest }, ref) {
  const known = value !== undefined && Number.isFinite(value);
  const now = known ? Math.min(100, Math.max(0, value)) : undefined;
  return (
    <div
      ref={ref}
      {...rest}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={now === undefined ? undefined : Math.round(now)}
      data-vc-component="progress-bar"
      data-state={known ? 'determinate' : 'indeterminate'}
      className={cx(
        'h-[var(--vc-progress-bar-height)] w-full overflow-hidden rounded-pill bg-progress-bar-track forced-colors:outline forced-colors:outline-1',
        className,
      )}
    >
      <div
        data-vc-part="fill"
        className={cx(
          'h-full rounded-pill border-t-[length:var(--vc-progress-bar-height)] border-[var(--vc-progress-bar-fill-background)]',
          known
            ? 'transition-[width] duration-300 motion-reduce:transition-none'
            : 'w-3/10 motion-safe:animate-progress-indeterminate motion-reduce:mx-auto',
        )}
        style={now === undefined ? undefined : { width: `${now}%` }}
      />
    </div>
  );
});
