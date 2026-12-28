import { forwardRef, type HTMLAttributes } from 'react';
import checkCircleIcon from '../../assets/check-circle-round.svg';
import closeIcon from '../../assets/close.svg';
import errorIcon from '../../assets/error-round.svg';
import infoIcon from '../../assets/info-round.svg';
import warningIcon from '../../assets/warning-round.svg';
import { cx } from '../../utils/cx';
import { Glyph } from '../../utils/Glyph';
import { IconButton } from '../IconButton/IconButton';
import { TextButton } from '../TextButton/TextButton';

/*
 * Snackbar (Figma "Patterns / Notifications → Snackbar", set 1100:7694): a brief message that confirms something the
 * user just did and can offer one action, such as Undo. This file is the visual part; SnackbarProvider shows, times,
 * queues and announces messages. Most screens only need `useSnackbar()`.
 *
 *  - tone picks the icon and its color. Neutral and Info share a shape, so the message must carry the meaning.
 *  - action adds one Text Button and the Close button. Figma requires Close whenever there is an action, so the two
 *    come together here and Close can't be turned off.
 *  - layout "stacked" puts the action on its own row, for narrow widths. It has no effect without an action.
 *
 * Container: color/surface/raised, 1 px color/border/default, radius/container, Elevation/Overlay. 360 px wide by
 * default (328 stacked), from 288 to 560, and never wider than what it sits in.
 *
 * On its own it announces nothing: SnackbarProvider puts it in a live region.
 */
export type SnackbarTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';
export type SnackbarLayout = 'inline' | 'stacked';

interface SnackbarBaseProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Figma "Message": up to two lines, about 80 characters. Say what happened. */
  message: string;
  /** Figma "Tone". Default "neutral". */
  tone?: SnackbarTone;
  /** Figma "Layout". Default "inline". */
  layout?: SnackbarLayout;
  /** Width in px, kept between 288 and 560, or "fill" for the available width up to 560. Default 360 (328 stacked). */
  width?: number | 'fill';
}
export type SnackbarProps = SnackbarBaseProps &
  (
    | { /** Figma "Action": a label of one or two words, starting with a verb. */ actionLabel: string; onAction: () => void; onClose: () => void }
    | { actionLabel?: undefined; onAction?: undefined; onClose?: undefined }
  );

// Class names are written out in full, because Tailwind can't see names built at runtime.
const tones: Record<SnackbarTone, { src: string; width: number; height: number; icon: string }> = {
  neutral: { src: infoIcon, width: 20, height: 20, icon: 'icon-status-neutral' },
  info: { src: infoIcon, width: 20, height: 20, icon: 'icon-status-info' },
  success: { src: checkCircleIcon, width: 20, height: 20, icon: 'icon-status-success' },
  warning: { src: warningIcon, width: 19.0627, height: 17.0075, icon: 'icon-status-warning' },
  danger: { src: errorIcon, width: 20, height: 20, icon: 'icon-status-danger' },
};
const clampWidth = (w: number) => Math.min(560, Math.max(288, w));

export const Snackbar = forwardRef<HTMLDivElement, SnackbarProps>(function Snackbar(
  { message, tone = 'neutral', layout = 'inline', width, actionLabel, onAction, onClose, className, style, ...rest },
  ref,
) {
  const stacked = layout === 'stacked' && actionLabel !== undefined;
  const { icon, ...glyph } = tones[tone];
  const content = (
    <>
      <Glyph {...glyph} size={20} className={icon} />
      <span data-part="message" className="min-w-0 flex-1 wrap-anywhere">{message}</span>
    </>
  );
  const action = actionLabel !== undefined ? <TextButton data-part="action" className="shrink-0" onClick={onAction}>{actionLabel}</TextButton> : null;
  const close = actionLabel !== undefined ? <IconButton data-part="close" aria-label="Close" icon={<Glyph src={closeIcon} width={14} height={14} size={20} />} onClick={onClose} /> : null;
  return (
    <div
      ref={ref}
      data-vc-component="snackbar"
      data-tone={tone}
      data-layout={stacked ? 'stacked' : 'inline'}
      className={cx(
        'box-border flex w-full rounded-container border border-default bg-surface-raised py-3 pr-3 pl-4 type-body-compact text-primary shadow-overlay',
        stacked ? 'flex-col gap-1' : 'items-center gap-3',
        className,
      )}
      style={{ maxWidth: width === 'fill' ? 560 : clampWidth(width ?? (stacked ? 328 : 360)), ...style }}
      {...rest}
    >
      {stacked ? (
        <>
          <div className="flex items-start gap-3">{content}{close}</div>
          <div className="flex justify-end">{action}</div>
        </>
      ) : (
        <>{content}{action}{close}</>
      )}
    </div>
  );
});
