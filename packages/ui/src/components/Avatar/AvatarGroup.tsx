import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import { Avatar, avatarDisc, avatarText, type AvatarProps } from './Avatar';

/*
 * Avatar Group (Figma "Components / Avatar → Avatar/Group", set 841:136): an overlapping stack that shows several
 * people at once (participants, assignees). Sizes xs 24, sm 32, md 40 only; overlap 2 / 4 / 6 px; each member is
 * ringed in 2 px of the page surface so the overlap reads cleanly.
 *
 *  - at most `max` slots (default 4) including the overflow chip: with more people the first max − 1 show and the
 *    last slot reads "+N", where N = total − (max − 1). N caps at "99+" for sm and md and at "9+" for xs.
 *  - several people together is where tinted initials belong, so members default to identityColor "auto", keyed by
 *    `colorKey` (a user ID) or the name.
 *  - the stack is ONE accessible name (`label`, for example "5 participants"). Members are decorative and are not
 *    focusable. Show names elsewhere (a list, a tooltip on a parent control); the group does not replace them.
 */
export type AvatarGroupSize = 'xs' | 'sm' | 'md';
export type AvatarGroupMember = Omit<AvatarProps, 'size' | 'decorative'>;

export interface AvatarGroupProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** The members to show, in order. May be a subset when `total` is larger. */
  items: AvatarGroupMember[];
  /** Figma "Size". Default "sm". */
  size?: AvatarGroupSize;
  /** Slots including the overflow chip. Default 4. */
  max?: number;
  /** The real number of people when `items` is only the first few. Default items.length. */
  total?: number;
  /** Accessible name of the whole stack, e.g. "5 participants". Required. */
  label: string;
}

const overlap: Record<AvatarGroupSize, string> = { xs: 'not-first:-ms-0.5', sm: 'not-first:-ms-1', md: 'not-first:-ms-1.5' };
const ring = 'shadow-[0_0_0_var(--vc-border-width-2)_var(--vc-color-surface-default)]';
const cap: Record<AvatarGroupSize, number> = { xs: 9, sm: 99, md: 99 };

/** The chip's text: "+4", or "9+" / "99+" when N is above the cap. Exported so product code and tests share it. */
export function formatAvatarOverflow(n: number, size: AvatarGroupSize = 'sm') {
  return n > cap[size] ? `${cap[size]}+` : `+${n}`;
}

export const AvatarGroup = forwardRef<HTMLSpanElement, AvatarGroupProps>(function AvatarGroup(
  { items, size = 'sm', max = 4, total, label, className, ...rest },
  ref,
) {
  const count = Math.max(total ?? items.length, items.length);
  const slots = Math.max(2, Math.floor(max));
  const overflow = count > slots;
  const shown = overflow ? items.slice(0, slots - 1) : items.slice(0, slots);
  const rest_ = count - shown.length;
  return (
    <span
      ref={ref}
      role="group"
      aria-label={label}
      data-vc-component="avatar-group"
      data-size={size}
      data-overflow={overflow ? '' : undefined}
      className={cx('inline-flex items-center', className)}
      {...rest}
    >
      {shown.map((m, i) => (
        <Avatar
          key={m.colorKey ?? m.name ?? i}
          identityColor="auto"
          {...m}
          size={size}
          decorative
          className={cx(overlap[size], ring, m.className)}
        />
      ))}
      {overflow ? (
        <span
          aria-hidden
          dir="ltr"
          data-vc-component="avatar-overflow"
          className={cx(avatarDisc(size, 'bg-surface-subtle text-secondary'), overlap[size], ring, avatarText[size], 'whitespace-nowrap')}
        >
          {formatAvatarOverflow(rest_, size)}
        </span>
      ) : null}
    </span>
  );
});
