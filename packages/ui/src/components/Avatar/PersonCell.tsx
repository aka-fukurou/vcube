import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import { Avatar, type AvatarProps } from './Avatar';
import { AiLabel } from './AvatarIdentity';

/*
 * Person cell content (Figma "Components / Tables → Data Table/Cell content/Person", 845:79959): an X-small Avatar
 * with a name in Data/Value and an optional secondary line, for a Data Table column such as "Assigned to".
 *
 *  - fills the width of its cell and wraps; nothing is truncated (a Data Table rule)
 *  - the avatar stays Neutral (one person per cell); AI shows the AI avatar and the text label "AI"
 *  - an unassigned cell shows "—" and no avatar: render that text yourself, do not render an empty PersonCell
 *  - the name is visible, so the avatar is decorative
 * Use it from `DataTableColumn.cell`.
 */
export interface PersonCellProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  name: string;
  secondary?: string;
  /** Marks an AI agent: AI avatar plus the text label. */
  ai?: boolean;
  aiLabel?: string;
  avatar?: Omit<AvatarProps, 'name' | 'size' | 'decorative'>;
}

export const PersonCell = forwardRef<HTMLDivElement, PersonCellProps>(function PersonCell(
  { name, secondary, ai = false, aiLabel = 'AI', avatar, className, ...rest },
  ref,
) {
  return (
    <div ref={ref} data-vc-component="person-cell" className={cx('flex w-full min-w-0 items-center gap-2', className)} {...rest}>
      <Avatar {...avatar} name={name} identity={ai ? 'ai' : (avatar?.identity ?? 'person')} size="xs" decorative />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex min-w-0 flex-wrap items-center gap-x-1.5">
          <span className="min-w-0 wrap-anywhere type-data-value text-primary">{name}</span>
          {ai ? <AiLabel>{aiLabel}</AiLabel> : null}
        </span>
        {secondary ? <span className="wrap-anywhere type-meta-default text-secondary">{secondary}</span> : null}
      </span>
    </div>
  );
});
