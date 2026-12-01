import type { ReactNode } from 'react';
import errorIcon from '../../assets/error.svg';
import { Glyph } from '../../utils/Glyph';
import { cx } from '../../utils/cx';

/**
 * Pieces shared by Text Field, Select, Multi-select and Radio Group (Figma: 4 px gaps, 20 px rows).
 * The error row always has an icon AND a written correction, so error is never color alone.
 */

/** "* Required" marker: the asterisk is decorative; the input itself carries required / aria-required. */
export function RequiredMark({ className }: { className?: string }) {
  return <span aria-hidden className={className}>*</span>;
}

export function HelperRow({ id, icon, className, children }: { id?: string; icon?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-1">
      {icon ? <span aria-hidden className={cx('inline-flex size-5 shrink-0 items-center justify-center', className)}>{icon}</span> : null}
      <p id={id} className={cx('min-w-0 flex-1 type-body-compact wrap-anywhere', className)}>{children}</p>
    </div>
  );
}

/**
 * The error message with its icon. The wrapper stays in the DOM, so a polite live region is present before
 * the text changes and a newly shown error is announced without moving focus.
 */
export function ErrorRow({ id, message, textClassName, iconClassName }: { id: string; message?: ReactNode; textClassName: string; iconClassName: string }) {
  return (
    <div id={id} aria-live="polite" data-vc-part="error">
      {message ? (
        <div className="flex items-start gap-1">
          <span aria-hidden className={cx('inline-flex size-5 shrink-0 items-center justify-center', iconClassName)}>
            <Glyph src={errorIcon} width={20} height={20} size={16} />
          </span>
          <p className={cx('min-w-0 flex-1 type-body-compact wrap-anywhere', textClassName)}>{message}</p>
        </div>
      ) : null}
    </div>
  );
}
