import { forwardRef, type ButtonHTMLAttributes } from 'react';
import chevronIcon from '../../assets/chevron-down.svg';
import { cx } from '../../utils/cx';
import { Glyph } from '../../utils/Glyph';
import { Avatar, type AvatarProps } from './Avatar';

/*
 * Avatar Button (Figma "Component / Buttons → Avatar Button", set 844:1691): the account control in the global
 * header. It opens the account menu (Action Menu surface with an identity header).
 *
 *  - layout: avatar only (44 × 44) or avatar, name, role and a chevron (48 high). `showName` is true, false, or
 *    "auto": the name shows from 1024 px and the button collapses to the avatar below that (tablet and mobile).
 *  - the target is at least 44 × 44 at every layout and density
 *  - states: hover subtle fill; pressed subtle fill plus a strong inset border; keyboard focus draws the 2 px focus
 *    ring; expanded (the menu is open) uses the brand tint shared with Notification Button. No disabled state.
 *  - a person's avatar stays Neutral here: one person, not a group
 *  - accessible name: "Account menu, <name>" (translate with `label`), with aria-haspopup="menu" and aria-expanded.
 *    The visible name and role repeat that information, so the avatar and chevron are decorative.
 */
export interface AvatarButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label' | 'children'> {
  /** The person's display name: shown (when `showName`), and part of the accessible name. */
  name: string;
  /** Role or title, for example "Supply Chain Planner". Shown under the name. */
  role?: string;
  /** Figma "Layout". true = avatar and name, false = avatar only, "auto" = name from 1024 px. Default "auto". */
  showName?: boolean | 'auto';
  /** Figma "Expanded": true while the account menu is open. Sets aria-expanded. */
  expanded: boolean;
  /** Lead of the accessible name. Default "Account menu". */
  label?: string;
  /** Image, initials and colour for the avatar. */
  avatar?: Omit<AvatarProps, 'name' | 'size' | 'decorative'>;
}

const base =
  'inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-pill p-1.5 select-none ' +
  'transition-colors duration-100 focus-visible:focus-ring ' +
  'enabled:hover:bg-surface-subtle ' +
  'enabled:active:bg-surface-subtle enabled:active:shadow-[inset_0_0_0_var(--vc-border-width-default)_var(--vc-color-border-strong)]';
const open = 'bg-notification-button-expanded';

export const AvatarButton = forwardRef<HTMLButtonElement, AvatarButtonProps>(function AvatarButton(
  { name, role, showName = 'auto', expanded, label = 'Account menu', avatar, type = 'button', className, ...rest },
  ref,
) {
  const named = showName !== false;
  // "auto" hides the name block and chevron below 1024 px; the avatar-only padding returns with it.
  const hideBelowLg = showName === 'auto' ? 'max-lg:hidden' : '';
  return (
    <button
      ref={ref}
      type={type}
      aria-label={`${label}, ${name}`}
      aria-haspopup="menu"
      aria-expanded={expanded}
      data-vc-component="avatar-button"
      data-layout={named ? 'avatar-and-name' : 'avatar-only'}
      className={cx(base, expanded && open, showName === true ? 'px-2' : showName === 'auto' && 'lg:px-2', className)}
      {...rest}
    >
      <Avatar {...avatar} name={name} size="sm" decorative />
      {named ? (
        <>
          <span className={cx('flex min-w-0 flex-col text-left', hideBelowLg)}>
            <span className="type-heading-group text-primary">{name}</span>
            {role ? <span className="type-meta-default text-secondary">{role}</span> : null}
          </span>
          <span aria-hidden className={cx('inline-flex size-5 shrink-0 items-center justify-center text-secondary', hideBelowLg)}>
            <Glyph src={chevronIcon} width={12} height={7.41} size={20} />
          </span>
        </>
      ) : null}
    </button>
  );
});
