import { forwardRef, type ButtonHTMLAttributes } from 'react';
import bellIcon from '../../assets/bell.svg';
import bellActiveIcon from '../../assets/bell-active.svg';
import { cx } from '../../utils/cx';
import { Glyph } from '../../utils/Glyph';
import { Badge } from '../Badge/Badge';
import { Tooltip } from '../Tooltip/Tooltip';

/*
 * Notification Button (Figma "Component / Buttons → Notification Button", set 263:344): the single global entry
 * point to the Notification Center. An Icon Button (40 × 40, same Default / Hover / Pressed / Focus / Disabled
 * states) with a Badge on its top-right corner.
 *
 * Badge rule (decided 1–2 Dec 2026): the number is the total of UNREAD notifications (tasks + updates).
 *  - unread > 0  → ringing bell + Accent count badge (1–99, then "99+"); name "Notifications, 5 unread" (real number above 99)
 *  - unread = 0  → plain bell, no badge; name "Notifications, no unread notifications"
 *  - unavailable → ringing bell + Accent dot (never a zero); name "Notifications, unread count unavailable"
 * Open tasks are NOT counted here: the My tasks tab carries their persistent count. Reading never resolves a task.
 *
 * Expanded (the Notification Center is open): brand-tinted fill (notification-button/*). The count badge overlaps a
 * small arc of the focus ring at the top-right corner; the ring stays visible around the rest of the button.
 * The badge and the tooltip are visual duplicates of the accessible name and are hidden from assistive technology.
 * The product layer owns the counting rules; this component only renders what it is given.
 */
export interface NotificationButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label' | 'children'> {
  /** Total unread notifications. 0 hides the badge. */
  unread: number;
  /** The unread count could not be loaded (Figma "Indicator=Dot"). Takes precedence over `unread`. */
  unavailable?: boolean;
  /** Figma "Expanded": true while the Notification Center is open. Sets aria-expanded. */
  expanded?: boolean;
  /** Base name, also the tooltip text. Default "Notifications". */
  label?: string;
  /** Override the generated accessible name (for translation). Receives the state. */
  formatName?: (state: { label: string; unread: number; unavailable: boolean }) => string;
  /** Show the hover/focus tooltip. Default true. It is hidden while expanded. */
  tooltip?: boolean;
}

/** The accessible name the Notification Button uses. Exported so product code and tests can share the wording. */
export function notificationButtonName({ label = 'Notifications', unread, unavailable = false }: { label?: string; unread: number; unavailable?: boolean }) {
  if (unavailable) return `${label}, unread count unavailable`;
  if (unread <= 0) return `${label}, no unread notifications`;
  return `${label}, ${unread} unread`;
}

const base =
  'relative inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-pill select-none ' +
  'transition-colors duration-100 focus-visible:focus-ring ' +
  'disabled:cursor-not-allowed disabled:text-button-disabled';
const rest =
  'text-icon-button enabled:hover:bg-icon-button-hover enabled:hover:text-icon-button-hover ' +
  'enabled:active:bg-icon-button-pressed enabled:active:text-icon-button-hover';
const open = 'bg-notification-button-expanded text-notification-button-expanded';

export const NotificationButton = forwardRef<HTMLButtonElement, NotificationButtonProps>(function NotificationButton(
  { unread, unavailable = false, expanded = false, label = 'Notifications', formatName, tooltip = true, type = 'button', className, ...props },
  ref,
) {
  const count = Math.max(0, Math.floor(unread));
  const indicator = unavailable ? 'dot' : count > 0 ? 'count' : 'none';
  const name = formatName ? formatName({ label, unread: count, unavailable }) : notificationButtonName({ label, unread: count, unavailable });
  const button = (
    <button
      ref={ref}
      type={type}
      aria-label={name}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      data-vc-component="notification-button"
      data-indicator={indicator}
      className={cx(base, expanded ? open : rest, className)}
      {...props}
    >
      {indicator === 'none'
        ? <Glyph src={bellIcon} width={16} height={19.5} size={20} />
        : <Glyph src={bellActiveIcon} width={19.94} height={19.5} size={20} />}
      {indicator === 'count' ? (
        // Figma: x 21, y 0 on the 40 px button, so the badge's right edge sits 1 px inside and it grows to the left.
        <Badge type="count" appearance="accent" count={count} cutout className="absolute top-0 right-px" />
      ) : null}
      {indicator === 'dot' ? <Badge type="dot" appearance="accent" cutout className="absolute top-1.5 right-1" /> : null}
    </button>
  );
  return tooltip ? <Tooltip content={label} disabled={expanded}>{button}</Tooltip> : button;
});
