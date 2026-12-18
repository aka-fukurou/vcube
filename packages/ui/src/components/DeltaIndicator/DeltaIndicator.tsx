import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import { Glyph } from '../../utils/Glyph';
import arrowUp from '../../assets/arrow-upward.svg';
import arrowDown from '../../assets/arrow-downward.svg';
import arrowFlat from '../../assets/trending-flat.svg';

/*
 * Delta indicator (Figma "Components / Indicators → Delta indicator", set 1099:499): the change in a measure against a
 * comparison period, for example "+13.1% vs prior 30d". Static.
 *  - change: the direction of the number (increase, decrease, none). It sets the arrow.
 *  - meaning: whether that change is good (favorable), bad (unfavorable) or neither (neutral). It sets the color.
 *    Direction and meaning are separate: a fall in returns is a decrease and favorable. "none" pairs with neutral only.
 *  - the arrow is never the only carrier of meaning: the value has a sign, and showMeaning adds the word.
 *
 * Colors: Figma binds dataviz/favorable and dataviz/unfavorable, which alias color/status/success/icon and
 * color/status/danger/icon. The Data visualization collection is not in code yet, so the status icon tokens are used
 * directly. Neutral uses text/secondary. Neither alias the brand slot, so Custom brand looks the same as VCube.
 *
 * No role and no focus stop. The arrow is decorative; the parent names the measure the delta belongs to.
 */
export type DeltaChange = 'increase' | 'decrease' | 'none';
export type DeltaMeaning = 'favorable' | 'unfavorable' | 'neutral';

export interface DeltaIndicatorProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** The signed figure, for example "+13.1%". Figma "Value". */
  value: string;
  /** Direction of the change. Default "increase". */
  change?: DeltaChange;
  /** Whether the change is good or bad. Default "favorable", or "neutral" when change is "none". */
  meaning?: DeltaMeaning;
  /** The comparison period. Default "vs prior 30d". Figma "Comparison". */
  comparison?: string;
  /** Figma "Show comparison". Default true. */
  showComparison?: boolean;
  /** Adds the word Favorable, Unfavorable or Neutral so meaning does not rest on color. Figma "Show meaning". Default false. */
  showMeaning?: boolean;
  /** Figma "Show icon". Default true. */
  showIcon?: boolean;
}

const arrow: Record<DeltaChange, string> = { increase: arrowUp, decrease: arrowDown, none: arrowFlat };
// Class names are written out so Tailwind can see them.
const iconColor: Record<DeltaMeaning, string> = {
  favorable: 'icon-status-success',
  unfavorable: 'icon-status-danger',
  neutral: 'text-secondary',
};
const meaningWord: Record<DeltaMeaning, string> = { favorable: 'Favorable', unfavorable: 'Unfavorable', neutral: 'Neutral' };

export const DeltaIndicator = forwardRef<HTMLSpanElement, DeltaIndicatorProps>(function DeltaIndicator(
  { value, change = 'increase', meaning, comparison = 'vs prior 30d', showComparison = true, showMeaning = false, showIcon = true, className, ...rest },
  ref,
) {
  const m: DeltaMeaning = change === 'none' ? 'neutral' : (meaning ?? 'favorable');
  return (
    <span
      ref={ref}
      data-vc-component="delta-indicator"
      data-change={change}
      data-meaning={m}
      className={cx('inline-flex max-w-full flex-wrap items-center gap-1 type-body-compact', className)}
      {...rest}
    >
      {showIcon ? (
        <span data-part="icon" className={cx('inline-flex shrink-0', iconColor[m])}>
          <Glyph src={arrow[change]} width={24} height={24} size={16} />
        </span>
      ) : null}
      <span data-part="value" className="text-primary">{value}</span>
      {showMeaning ? <span data-part="meaning" className="text-secondary">· {meaningWord[m]}</span> : null}
      {showComparison ? <span data-part="comparison" className="text-secondary">{comparison}</span> : null}
    </span>
  );
});
