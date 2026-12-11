import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../../utils/cx';

/*
 * Badge (Figma "Components / Indicators → Badge", set 260:68): a small, non-interactive indicator attached to
 * another element.
 *  - type "dot": presence only, badge/size/dot (8 px)
 *  - type "count": a number, badge/size/count (18 px) high, grows with its content (1, 12, 99+). Label/Status 12/16
 *    at every density. Counts above `max` show "<max>+".
 *  - appearance: neutral (routine counts), accent (routine pending work), attention (genuinely urgent only; never the default)
 *  - cutout: a 2 px ring in badge/cutout (color/surface/default) that separates the badge from what it overlaps
 *
 * A badge never carries meaning alone, so it is hidden from assistive technology: the parent must expose the same
 * information in its accessible name (for example "Notifications, 5 unread"). Hiding the badge is the parent's job.
 */
export type BadgeAppearance = 'neutral' | 'accent' | 'attention';

export interface BadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Figma "Type". Default "count". */
  type?: 'dot' | 'count';
  /** Figma "Appearance". Default "neutral". */
  appearance?: BadgeAppearance;
  /** The number for a count badge. */
  count?: number;
  /** Counts above this show "<max>+". Default 99. */
  max?: number;
  /** Figma "Show cutout": a 2 px surface ring, for a badge that overlaps an icon or an edge. */
  cutout?: boolean;
}

const fills: Record<BadgeAppearance, string> = {
  neutral: 'bg-badge-neutral text-badge-neutral',
  accent: 'bg-badge-accent text-badge-accent',
  attention: 'bg-badge-attention text-badge-attention',
};

/** The visible text for a count: "99+" above `max`. Exported for parents that build the matching accessible name. */
export function formatBadgeCount(count: number, max = 99) {
  return count > max ? `${max}+` : String(Math.max(0, Math.floor(count)));
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { type = 'count', appearance = 'neutral', count = 0, max = 99, cutout = false, className, style, ...rest },
  ref,
) {
  const dot = type === 'dot';
  return (
    <span
      ref={ref}
      aria-hidden
      data-vc-component="badge"
      data-type={type}
      data-appearance={appearance}
      className={cx(
        'box-border inline-flex shrink-0 items-center justify-center rounded-pill select-none',
        fills[appearance],
        dot
          ? 'size-[var(--vc-badge-size-dot)]'
          : 'h-[var(--vc-badge-size-count)] min-w-[var(--vc-badge-size-count)] px-1 type-label-status tabular-nums',
        // The cutout is a ring in the surface color drawn outside the body, so it never changes the badge's size.
        cutout && 'shadow-[0_0_0_2px_var(--vc-badge-cutout)]',
        // Forced colors: keep a visible outline because fills are removed.
        'forced-colors:outline forced-colors:outline-1 forced-colors:outline-[CanvasText]',
        className,
      )}
      style={style}
      {...rest}
    >
      {dot ? null : formatBadgeCount(count, max)}
    </span>
  );
});
