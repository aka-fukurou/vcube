import { forwardRef, type HTMLAttributes } from 'react';
import checkCircleIcon from '../../assets/check-circle.svg';
import errorIcon from '../../assets/error.svg';
import infoIcon from '../../assets/info.svg';
import scheduleIcon from '../../assets/schedule.svg';
import warningIcon from '../../assets/warning.svg';
import { cx } from '../../utils/cx';
import { Glyph } from '../../utils/Glyph';

/*
 * Status chip (Figma "Components / Indicators → Status chip", set 1099:520): a static label for the workflow state
 * of a record. One fixed glyph plus one word, in one of five tones.
 *  - appearance "filled": a 24 px pill (radius/large) in color/status/<tone>/background, space/1 × space/2 padding,
 *    Label/Status 12/16. For record headers, cards and panels.
 *  - appearance "minimal": no container, 20 px high, Body/Compact 14/20, so it matches table cell text. For tables
 *    and dense lists.
 *  - tone: neutral (not started, or closed with no outcome), info (moving normally), success (positive end state),
 *    warning (stalled but recoverable), danger (negative end state)
 *
 * The word and the glyph's shape carry the status; the fill is decorative. The label is color/text/primary in every
 * tone. It never truncates or wraps: the chip grows. The size is the same at every density.
 *
 * In forced-colors mode the fill goes away and the glyph is drawn in the system text color.
 *
 * Plain text to assistive technology: no role, no focus, and the glyph is hidden. Never make it clickable. Urgency
 * (Critical, High…) is a severity, not a status, and does not belong in a chip.
 */
export type StatusChipTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';
export type StatusChipAppearance = 'filled' | 'minimal';

export interface StatusChipProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Figma "Label": the business status in sentence case, one to three words. */
  label: string;
  /** Figma "Tone". Default "neutral". */
  tone?: StatusChipTone;
  /** Figma "Appearance". Default "filled". */
  appearance?: StatusChipAppearance;
  /** Figma "Show icon". Default true. */
  showIcon?: boolean;
}

// Class names are written out in full, because Tailwind can't see names built at runtime.
const tones: Record<StatusChipTone, { fill: string; icon: string; src: string; width: number; height: number }> = {
  neutral: { fill: 'bg-status-neutral', icon: 'icon-status-neutral', src: scheduleIcon, width: 20, height: 20 },
  info: { fill: 'bg-status-info', icon: 'icon-status-info', src: infoIcon, width: 20, height: 20 },
  success: { fill: 'bg-status-success', icon: 'icon-status-success', src: checkCircleIcon, width: 20, height: 20 },
  warning: { fill: 'bg-status-warning', icon: 'icon-status-warning', src: warningIcon, width: 22, height: 19 },
  danger: { fill: 'bg-status-danger', icon: 'icon-status-danger', src: errorIcon, width: 20, height: 20 },
};

export const StatusChip = forwardRef<HTMLSpanElement, StatusChipProps>(function StatusChip(
  { label, tone = 'neutral', appearance = 'filled', showIcon = true, className, ...rest },
  ref,
) {
  const t = tones[tone];
  return (
    <span
      ref={ref}
      data-vc-component="status-chip"
      data-tone={tone}
      data-appearance={appearance}
      className={cx(
        'inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-primary',
        appearance === 'filled' ? cx('rounded-large px-2 py-1 align-middle type-label-status', t.fill) : 'align-top type-body-compact',
        className,
      )}
      {...rest}
    >
      {showIcon ? <Glyph src={t.src} width={t.width} height={t.height} size={16} className={cx(t.icon, 'forced-colors:bg-[CanvasText]')} /> : null}
      {label}
    </span>
  );
});
