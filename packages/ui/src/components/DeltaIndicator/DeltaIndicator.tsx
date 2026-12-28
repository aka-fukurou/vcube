import { forwardRef, type HTMLAttributes } from 'react';
import arrowDownwardIcon from '../../assets/arrow-downward.svg';
import arrowUpwardIcon from '../../assets/arrow-upward.svg';
import trendingFlatIcon from '../../assets/trending-flat.svg';
import { cx } from '../../utils/cx';
import { Glyph } from '../../utils/Glyph';

/*
 * Delta indicator (Figma "Components / Indicators → Delta indicator", set 1099:499): how a measure moved against a
 * prior period, and whether that is good or bad. Used under or beside a KPI figure.
 *  - change: the direction of the number. It picks the arrow's shape.
 *  - meaning: whether that is good or bad for the business. It picks the arrow's color and the optional word. Set it
 *    from the business rule for the metric, never from the sign: a cost decrease is favorable.
 *  - "no-change" pairs with neutral only, as in Figma, so the type does not accept another meaning for it.
 *
 * Body/Compact 14/20 on one line, 4 px between the parts. In a narrow container the comparison moves to the next line
 * instead of clipping. The size is the same at every density.
 *
 * Figma binds the arrow to dataviz/favorable and dataviz/unfavorable. Those variables are not in code yet; they alias
 * color/status/success/icon and color/status/danger/icon, which are used here, so the colors are the same.
 *
 * Plain text to assistive technology: no role, and the arrow is hidden. Without showMeaning, favorable and
 * unfavorable differ by color alone, so say the meaning nearby (or in the parent's accessible name) when it matters.
 */
export type DeltaChange = 'increase' | 'decrease' | 'no-change';
export type DeltaMeaning = 'favorable' | 'unfavorable' | 'neutral';

interface DeltaIndicatorBaseProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Figma "Value": the change with its sign and unit, already formatted. Use a true minus sign (−). */
  value: string;
  /** Figma "Comparison": the baseline, e.g. "vs prior 30d". Leave it out to hide it (Figma "Show comparison"). */
  comparison?: string;
  /** Figma "Show meaning": adds "· Favorable", "· Unfavorable" or "· Neutral". Default false. */
  showMeaning?: boolean;
  /** Figma "Show icon". Default true. */
  showIcon?: boolean;
}

export type DeltaIndicatorProps = DeltaIndicatorBaseProps &
  (
    | { /** Figma "Change". */ change: 'increase' | 'decrease'; /** Figma "Meaning". */ meaning: 'favorable' | 'unfavorable' }
    | { change: 'no-change'; meaning?: 'neutral' }
  );

const arrows: Record<DeltaChange, { src: string; width: number; height: number }> = {
  increase: { src: arrowUpwardIcon, width: 16, height: 16 },
  decrease: { src: arrowDownwardIcon, width: 16, height: 16 },
  'no-change': { src: trendingFlatIcon, width: 19, height: 8 },
};
const meanings: Record<DeltaMeaning, { icon: string; word: string }> = {
  favorable: { icon: 'icon-status-success', word: 'Favorable' },
  unfavorable: { icon: 'icon-status-danger', word: 'Unfavorable' },
  neutral: { icon: 'text-secondary', word: 'Neutral' },
};

export const DeltaIndicator = forwardRef<HTMLSpanElement, DeltaIndicatorProps>(function DeltaIndicator(
  { value, change, meaning = 'neutral', comparison, showMeaning = false, showIcon = true, className, ...rest },
  ref,
) {
  const m = meanings[meaning];
  // The {' '} keeps the parts apart in copied text and accessible names; a flex container does not draw it.
  return (
    <span
      ref={ref}
      data-vc-component="delta-indicator"
      data-change={change}
      data-meaning={meaning}
      className={cx('inline-flex max-w-full flex-wrap items-center gap-x-1 align-top type-body-compact text-primary', className)}
      {...rest}
    >
      {showIcon ? <Glyph {...arrows[change]} size={16} className={m.icon} /> : null}
      <span className="whitespace-nowrap">{value}</span>
      {showMeaning ? <>{' '}<span className="whitespace-nowrap text-secondary"><span aria-hidden>· </span>{m.word}</span></> : null}
      {comparison ? <>{' '}<span className="text-secondary">{comparison}</span></> : null}
    </span>
  );
});
