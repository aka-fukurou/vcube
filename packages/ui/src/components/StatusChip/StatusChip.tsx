import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Glyph } from '../../utils/Glyph';
import scheduleIcon from '../../assets/schedule.svg';
import infoIcon from '../../assets/info.svg';
import checkCircleIcon from '../../assets/check-circle.svg';
import warningIcon from '../../assets/warning.svg';
import errorIcon from '../../assets/error.svg';

/*
 * Status chip (Figma "Components / Indicators → Status chip", set 1099:520): a static label for the state of a record
 * or a workflow stage. One fixed glyph plus one word, in one of five tones.
 *  - tone: neutral (not started, or finished with no outcome to judge), info (moving normally), success (a positive end
 *    state), warning (stalled but recoverable), danger (a negative end state). Tone is the visual meaning; the business
 *    status word is the label. Pick the tone from the status, not the other way round (docs/handoff.md, Status chip).
 *  - appearance: filled (24 px pill, for standalone use) or minimal (no container, 20 px, for table cells and lists)
 *  - each tone has its own glyph (schedule, info, check_circle, warning, error), so meaning never rests on color alone
 *  - the label is one line and never truncated; the chip grows to fit
 *
 * Not interactive: there is no role, no focus stop and no handler. The glyph is decorative (aria-hidden) and the label
 * is ordinary text, so assistive technology reads the word.
 */
export type StatusChipTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';
export type StatusChipAppearance = 'filled' | 'minimal';

export interface StatusChipProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** The status word, for example "Delivered". One to three words, sentence case. Figma "Label". */
  children: ReactNode;
  /** Figma "Tone". Default "neutral". */
  tone?: StatusChipTone;
  /** Figma "Appearance". Default "filled". */
  appearance?: StatusChipAppearance;
  /** Figma "Show icon". Default true. */
  showIcon?: boolean;
}

// Class names are written out so Tailwind can see them. Tone colors come from color/status/<tone>/* only.
const fill: Record<StatusChipTone, string> = {
  neutral: 'bg-status-neutral',
  info: 'bg-status-info',
  success: 'bg-status-success',
  warning: 'bg-status-warning',
  danger: 'bg-status-danger',
};
const iconColor: Record<StatusChipTone, string> = {
  neutral: 'icon-status-neutral',
  info: 'icon-status-info',
  success: 'icon-status-success',
  warning: 'icon-status-warning',
  danger: 'icon-status-danger',
};
// The Figma icon files, used unmodified. schedule and error are cropped 20 px files; the others are 24 px frames.
const glyph: Record<StatusChipTone, { src: string; box: number }> = {
  neutral: { src: scheduleIcon, box: 20 },
  info: { src: infoIcon, box: 24 },
  success: { src: checkCircleIcon, box: 24 },
  warning: { src: warningIcon, box: 24 },
  danger: { src: errorIcon, box: 20 },
};

export const StatusChip = forwardRef<HTMLSpanElement, StatusChipProps>(function StatusChip(
  { children, tone = 'neutral', appearance = 'filled', showIcon = true, className, ...rest },
  ref,
) {
  const filled = appearance === 'filled';
  const g = glyph[tone];
  return (
    <span
      ref={ref}
      data-vc-component="status-chip"
      data-tone={tone}
      data-appearance={appearance}
      className={cx(
        'box-border inline-flex max-w-full items-center gap-1 whitespace-nowrap align-middle text-primary',
        filled ? cx('rounded-large px-2 py-1 type-label-status', fill[tone]) : 'type-body-compact',
        // Forced colors remove the fill, so a 1 px outline keeps the filled shape visible.
        filled && 'forced-colors:outline forced-colors:outline-1 forced-colors:outline-[CanvasText]',
        className,
      )}
      {...rest}
    >
      {showIcon ? (
        <span className={cx('inline-flex shrink-0', iconColor[tone])}>
          <Glyph src={g.src} width={g.box} height={g.box} size={16} />
        </span>
      ) : null}
      <span>{children}</span>
    </span>
  );
});
