import { forwardRef, type AnchorHTMLAttributes, type ReactNode } from 'react';
import autoAwesomeIcon from '../../assets/auto-awesome.svg';
import chevronRightIcon from '../../assets/chevron-right.svg';
import errorIcon from '../../assets/error.svg';
import priorityHighIcon from '../../assets/priority-high.svg';
import scheduleIcon from '../../assets/schedule.svg';
import { cx } from '../../utils/cx';
import { Glyph } from '../../utils/Glyph';
import { Badge } from '../Badge/Badge';

/*
 * Notification Center items (Figma "Patterns / Notifications": Task item 267:733, Update item 267:815).
 * Each item is one link inside an <li>. The whole row is the target; its text is the accessible name.
 *
 * Layout (both): unread column 8 px (Accent dot) · 20 px leading icon (text/secondary) · content · chevron.
 * Height and padding follow density: min height density/list/item/min-height, padding density/control/padding-x/sm
 * and density/control/padding-y/lg, gap density/layout/component-gap. Hover: notification-item/background/hover.
 * Focus: 2 px inset ring (notification-item/focus).
 */

export type NotificationPriority = 'critical' | 'high' | 'normal';

/** One open task assigned to the current user (Figma "Task item"). */
export interface NotificationTask {
  id: string;
  title: string;
  /** Where the task or review lives. */
  href: string;
  /** Critical and High show an icon + word; Normal shows nothing (never color alone). */
  priority: NotificationPriority;
  /** Short due text, e.g. "Due today", "Due in 2 days". */
  due?: string;
  /** Overdue text, e.g. "Overdue · 1 day". Shown instead of `due`, in error text with an icon. */
  overdue?: string;
  /** Optional context line (Figma "Show context", off by default). */
  context?: string;
  /** AI recommendation that needs a person to approve (Figma "Needs human decision"). */
  needsDecision?: boolean;
  /** 20 px leading icon describing the task type (hidden from assistive technology). */
  icon?: ReactNode;
  /** Unread task notification: Accent dot; counts toward the bell. Reading never resolves the task. */
  unread?: boolean;
}

/** One informational event that needs no action (Figma "Update item"). */
export interface NotificationUpdate {
  id: string;
  title: string;
  href: string;
  /** Relative time, e.g. "12 minutes ago". */
  timestamp: string;
  context?: string;
  icon?: ReactNode;
  /** Read updates use a regular title and no dot. */
  read?: boolean;
}

export interface NotificationItemText {
  /** Visually hidden prefix for unread items. Default "Unread". */
  unread?: string;
  /** Priority words. Defaults "Critical" and "High". */
  critical?: string;
  high?: string;
  /** Tag for AI items. Default "Needs your approval". */
  needsDecision?: string;
}

const row =
  'group/item flex min-h-[var(--vc-density-list-item-min-height)] w-full cursor-pointer items-start gap-[var(--vc-density-layout-component-gap)] rounded-small ' +
  'px-[var(--vc-density-control-padding-x-sm)] py-[var(--vc-density-control-padding-y-lg)] text-left text-primary no-underline ' +
  'transition-[background-color] duration-100 hover:bg-notification-item-hover ' +
  'focus-visible:focus-ring-inset focus-visible:outline-notification-item';

function UnreadColumn({ unread }: { unread: boolean }) {
  return (
    <span aria-hidden className="flex h-5 w-2 shrink-0 items-center justify-center">
      {unread ? <Badge type="dot" appearance="accent" /> : null}
    </span>
  );
}
function Leading({ icon }: { icon?: ReactNode }) {
  return <span aria-hidden className="inline-flex size-5 shrink-0 items-center justify-center text-secondary">{icon}</span>;
}
function Chevron() {
  return (
    <span aria-hidden className="inline-flex size-5 shrink-0 items-center justify-center text-secondary">
      <Glyph src={chevronRightIcon} width={7.41} height={12} size={20} />
    </span>
  );
}

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'children'>;

export interface NotificationTaskItemProps extends LinkProps {
  task: NotificationTask;
  text?: NotificationItemText;
}

/** Task item: priority (icon + word), due or overdue, optional AI tag. */
export const NotificationTaskItem = forwardRef<HTMLAnchorElement, NotificationTaskItemProps>(function NotificationTaskItem({ task, text = {}, className, ...rest }, ref) {
  const { unread = 'Unread', critical = 'Critical', high = 'High', needsDecision = 'Needs your approval' } = text;
  return (
    <a ref={ref} href={task.href} data-vc-component="notification-task-item" data-priority={task.priority} data-unread={task.unread || undefined} className={cx(row, className)} {...rest}>
      <UnreadColumn unread={!!task.unread} />
      <Leading icon={task.icon} />
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="break-words type-data-value-strong text-primary">
          {task.unread ? <span className="sr-only">{unread}: </span> : null}
          {task.title}
        </span>
        {task.context ? <span className="break-words type-body-compact text-secondary">{task.context}</span> : null}
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {task.priority === 'critical' ? (
            <span className="inline-flex items-center gap-1 type-label-status text-status-danger">
              <span className="icon-status-danger inline-flex"><Glyph src={errorIcon} width={20} height={20} size={16} /></span>
              {critical}
            </span>
          ) : null}
          {task.priority === 'high' ? (
            <span className="inline-flex items-center gap-1 type-label-status text-status-warning">
              <span className="icon-status-warning inline-flex"><Glyph src={priorityHighIcon} width={4} height={18} size={16} /></span>
              {high}
            </span>
          ) : null}
          {task.overdue ? (
            <span className="inline-flex items-center gap-1 type-label-status text-feedback-error">
              <span className="icon-feedback-error inline-flex"><Glyph src={errorIcon} width={20} height={20} size={16} /></span>
              {task.overdue}
            </span>
          ) : task.due ? (
            <span className="inline-flex items-center gap-1 type-label-status text-secondary">
              <Glyph src={scheduleIcon} width={20} height={20} size={16} />
              {task.due}
            </span>
          ) : null}
        </span>
        {task.needsDecision ? (
          <span className="inline-flex w-fit items-center gap-1 rounded-small border border-status-info bg-status-info px-2 py-0.5 type-label-status text-status-info">
            <span className="icon-status-info inline-flex"><Glyph src={autoAwesomeIcon} width={22} height={22} size={16} /></span>
            {needsDecision}
          </span>
        ) : null}
      </span>
      <Chevron />
    </a>
  );
});

export interface NotificationUpdateItemProps extends LinkProps {
  update: NotificationUpdate;
  text?: Pick<NotificationItemText, 'unread'>;
}

/** Update item: unread updates have a dot and a semibold title. */
export const NotificationUpdateItem = forwardRef<HTMLAnchorElement, NotificationUpdateItemProps>(function NotificationUpdateItem({ update, text = {}, className, ...rest }, ref) {
  const unread = !update.read;
  return (
    <a ref={ref} href={update.href} data-vc-component="notification-update-item" data-unread={unread || undefined} className={cx(row, className)} {...rest}>
      <UnreadColumn unread={unread} />
      <Leading icon={update.icon} />
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className={cx('break-words text-primary', unread ? 'type-data-value-strong' : 'type-body-compact')}>
          {unread ? <span className="sr-only">{text.unread ?? 'Unread'}: </span> : null}
          {update.title}
        </span>
        {update.context ? <span className="break-words type-body-compact text-secondary">{update.context}</span> : null}
        <span className="type-label-status text-secondary">{update.timestamp}</span>
      </span>
      <Chevron />
    </a>
  );
});
