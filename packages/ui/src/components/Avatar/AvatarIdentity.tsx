import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import { Avatar, type AvatarProps, type AvatarSize } from './Avatar';

/*
 * Avatar with user info (Figma "Components / Avatar → Avatar/Identity", set 841:81): an Avatar beside a visible name
 * and an optional secondary line (role, team). Horizontal only.
 *
 *  - sm: X-small avatar, name in Body/Compact (no secondary line)
 *  - md: Small avatar, name in Heading/Group, secondary in Meta/Default (default)
 *  - lg: Medium avatar, name in Heading/Section, secondary in Body/Compact; the gap is 12 px, otherwise 8 px
 *  - `ai` adds the text label "AI" (Label/Status strong on the info tint) after the name. It is mandatory for every
 *    AI agent: the avatar icon alone is never the identifier. The avatar becomes the AI avatar.
 *  - the name is visible, so the avatar is decorative (hidden from assistive technology).
 */
export interface AvatarIdentityProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Figma "Size". Default "md". */
  size?: 'sm' | 'md' | 'lg';
  name: string;
  /** Role, team or similar. Not shown at size "sm". */
  secondary?: string;
  /** Figma "AI label": marks an AI agent. Sets the AI avatar and shows the text "AI". */
  ai?: boolean;
  /** The text of the AI label. Default "AI" (translate here). */
  aiLabel?: string;
  /** Image, initials and colour for the avatar. Size, name and decorative are set by this component. */
  avatar?: Omit<AvatarProps, 'name' | 'size' | 'decorative'>;
}

const avatarSize: Record<'sm' | 'md' | 'lg', AvatarSize> = { sm: 'xs', md: 'sm', lg: 'md' };
const nameClass = { sm: 'type-body-compact', md: 'type-heading-group', lg: 'type-heading-section' } as const;
const secondaryClass = { sm: '', md: 'type-meta-default', lg: 'type-body-compact' } as const;

/** The "AI" text label shared by Avatar/Identity and the table person cell. */
export function AiLabel({ children = 'AI' }: { children?: string }) {
  return (
    <span data-vc-component="ai-label" className="inline-flex shrink-0 items-center rounded-small border border-status-info bg-status-info px-1.5 py-px type-label-status-strong text-status-info">
      {children}
    </span>
  );
}

export const AvatarIdentity = forwardRef<HTMLDivElement, AvatarIdentityProps>(function AvatarIdentity(
  { size = 'md', name, secondary, ai = false, aiLabel = 'AI', avatar, className, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      data-vc-component="avatar-identity"
      data-size={size}
      className={cx('inline-flex max-w-full items-center', size === 'lg' ? 'gap-3' : 'gap-2', className)}
      {...rest}
    >
      <Avatar {...avatar} name={name} identity={ai ? 'ai' : (avatar?.identity ?? 'person')} size={avatarSize[size]} decorative />
      <span className="flex min-w-0 flex-col">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className={cx('min-w-0 wrap-anywhere text-primary', nameClass[size])}>{name}</span>
          {ai ? <AiLabel>{aiLabel}</AiLabel> : null}
        </span>
        {secondary && size !== 'sm' ? <span className={cx('wrap-anywhere text-secondary', secondaryClass[size])}>{secondary}</span> : null}
      </span>
    </div>
  );
});
