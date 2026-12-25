import { useEffect, useId, useRef, useState, type FocusEvent as ReactFocusEvent, type HTMLAttributes, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Glyph } from '../../utils/Glyph';
import chevronRight from '../../assets/chevron-right.svg';
import moreHoriz from '../../assets/ellipsis-horizontal.svg';
import { IconButton } from '../IconButton/IconButton';

/*
 * Breadcrumb (Figma "Components / Navigation → Breadcrumb"): the location trail on a record detail page.
 * Location, not history: exchange › list › record. Use it only where the page is not a Left Navigation
 * destination; list pages and the Global Dashboard omit it.
 *
 *  - Layout "full": every ancestor, then the current record (plain text, not a link, aria-current="page").
 *    Layout "compact": the current record is hidden (the page title names it) and, when there are more than
 *    two ancestors, the middle ones move into an overflow button. The first ancestor (the exchange) and the
 *    last (the parent list) are never hidden. "auto" (the default) is Full from 768 px and Compact below it.
 *  - Levels 2, 3 and 4 in Figma are 1, 2 and 3 ancestors plus the current record. More ancestors collapse the
 *    same way: everything between the first and the last.
 *  - Ancestors are links with the Text Button (Medium) states: Default has no underline, Hover adds it, and
 *    Pressed adds it in text-button/text/pressed. At rest they differ from the current record by weight as well
 *    as color. The current record truncates with an ellipsis. Separators are decorative.
 *  - The overflow is a disclosure button (not a menu) that reveals a list of links. Escape closes it and
 *    returns focus to the button. The popup surface is not drawn in Figma; it borrows the Action Menu surface
 *    and sits under the trail, from its left edge, so it stays inside the viewport.
 *
 * Markup: <nav aria-label="Breadcrumb"><ol>…</ol></nav>.
 */
export interface BreadcrumbItem {
  label: string;
  href: string;
}

export type BreadcrumbLayout = 'auto' | 'full' | 'compact';

export interface BreadcrumbProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** Ancestors from the broadest (the exchange) to the narrowest (the parent list). */
  ancestors: BreadcrumbItem[];
  /** The current record: plain text, truncates when the row is narrow. */
  current: string;
  /** Figma "Layout". "auto" follows the viewport (Full from 768 px, Compact below). */
  layout?: BreadcrumbLayout;
  /** Figma "Show current page" (Full only). Default true. */
  showCurrent?: boolean;
  /** Name of the navigation landmark. Default "Breadcrumb". */
  label?: string;
  /** Accessible name of the overflow button. Default "Show more breadcrumbs". */
  overflowLabel?: string;
}

const link =
  'inline-flex min-h-[max(var(--vc-button-size-medium-min-height),var(--vc-input-target-min-size))] min-w-11 items-center justify-center rounded-button px-1 ' +
  'type-label-control text-text-button select-none whitespace-nowrap transition-colors duration-100 ' +
  'hover:type-label-control-underline ' +
  'active:type-label-control-underline active:text-text-button-pressed focus-visible:focus-ring';
const popupLink =
  'flex min-h-[max(var(--vc-select-option-min-height),var(--vc-input-target-min-size))] w-full items-center rounded-small px-3 py-1 no-underline select-none ' +
  'type-body-compact text-action-menu-item hover:bg-action-menu-item-hover ' +
  'focus-visible:bg-action-menu-item-focused focus-visible:focus-ring-inset focus-visible:outline-action-menu-item';

// Class names are literal strings so Tailwind can see them.
const HIDE_IN_COMPACT: Record<BreadcrumbLayout, string> = { full: '', compact: 'hidden', auto: 'max-md:hidden' };
const ONLY_IN_COMPACT: Record<BreadcrumbLayout, string> = { full: 'hidden', compact: '', auto: 'md:hidden' };

function Separator({ className }: { className?: string }) {
  return <Glyph src={chevronRight} width={8} height={12} size={24} className={cx('text-secondary', className)} />;
}

export function Breadcrumb({
  ancestors,
  current,
  layout = 'auto',
  showCurrent = true,
  label = 'Breadcrumb',
  overflowLabel = 'Show more breadcrumbs',
  className,
  ...rest
}: BreadcrumbProps) {
  const hideInCompact = HIDE_IN_COMPACT[layout];
  const onlyInCompact = ONLY_IN_COMPACT[layout];
  const last = ancestors.length - 1;
  const middle = ancestors.slice(1, Math.max(last, 1));

  // The first ancestor, then (Compact only) the overflow button, then the rest.
  const trail: ReactNode[] = [];
  ancestors.forEach((a, i) => {
    const isMiddle = i > 0 && i < last;
    // The last ancestor's separator belongs to the current record, so it goes when that is hidden.
    const trailingSeparator = i < last || showCurrent;
    trail.push(
      <li key={a.href + i} data-part="ancestor" className={cx('flex min-w-0 items-center gap-1', isMiddle && hideInCompact)}>
        <a href={a.href} className={link}><span className="truncate">{a.label}</span></a>
        {trailingSeparator ? <Separator className={i === last ? hideInCompact : undefined} /> : null}
      </li>,
    );
    if (i === 0 && middle.length > 0) trail.push(<Overflow key="overflow" items={middle} label={overflowLabel} className={onlyInCompact} />);
  });

  return (
    <nav aria-label={label} data-vc-component="breadcrumb" data-layout={layout} className={cx('relative min-w-0', className)} {...rest}>
      <ol className="m-0 flex w-full list-none items-center gap-1 p-0">
        {trail}
        {showCurrent ? (
          <li data-part="current" className={cx('min-w-0 flex-1', hideInCompact)}>
            <span aria-current="page" className="block truncate type-body-compact text-secondary">{current}</span>
          </li>
        ) : null}
      </ol>
    </nav>
  );
}

function Overflow({ items, label, className }: { items: BreadcrumbItem[]; label: string; className?: string }) {
  const id = useId();
  const panelId = `${id}-more`;
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLLIElement | null>(null);
  const button = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false); // outside press: close, leave focus alone
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  const onKeyDown = (e: ReactKeyboardEvent<HTMLLIElement>) => {
    if (e.key === 'Escape' && open) {
      e.preventDefault();
      setOpen(false);
      button.current?.focus();
    }
  };
  // Tabbing past the last link (or back past the button) closes the list.
  const onBlur = (e: ReactFocusEvent<HTMLLIElement>) => {
    if (open && e.relatedTarget && !root.current?.contains(e.relatedTarget as Node)) setOpen(false);
  };

  return (
    <li ref={root} data-part="overflow" onKeyDown={onKeyDown} onBlur={onBlur} className={cx('flex shrink-0 items-center gap-1', className)}>
      <IconButton
        ref={button}
        aria-label={label}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((o) => !o)}
        icon={<Glyph src={moreHoriz} width={13.3333} height={3.33333} />}
      />
      <Separator />
      {open ? (
        <ul
          id={panelId}
          aria-label={label}
          data-vc-component="breadcrumb-overflow"
          className="absolute top-full left-0 z-40 mt-1 box-border flex w-[min(var(--vc-action-menu-surface-width),100%)] list-none flex-col rounded-container border border-action-menu-surface bg-action-menu-surface p-1 shadow-overlay"
        >
          {items.map((m, i) => (
            <li key={m.href + i}><a href={m.href} className={popupLink} onClick={() => setOpen(false)}>{m.label}</a></li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}
