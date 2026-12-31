import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react';
import chevronRight from '../../assets/chevron-right.svg';
import menuIcon from '../../assets/menu.svg';
import { cx } from '../../utils/cx';
import { Glyph } from '../../utils/Glyph';
import { Badge } from '../Badge/Badge';

/*
 * Left Navigation parts (Figma "Components / Navigation → Left Navigation", section 782:571).
 * All of them are route links (`<a href>`) or plain buttons. No tab, tablist or menu roles: this is navigation
 * between pages, and the current location is marked with aria-current, never by color alone (weight and a
 * background change go together).
 */

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'>;

/* ---------------------------------------------------------------------------------------------------------- */
/* Rail Item (743:10564): 96 × 64. An 88 × 64 tab (radius/container), icon 24 over a Label/Status label.          */
/* Current: the tab spans the full 96 and meets the rail edge, radius/large on the left, Label/Status strong, with */
/* two 12 × 12 inverse corners so it joins the Pages panel.                                                      */
/* ---------------------------------------------------------------------------------------------------------- */
export interface RailItemProps extends LinkProps {
  href: string;
  icon: ReactNode;
  /** The visible label under the icon, e.g. "Internal". */
  label: string;
  /** The full destination name when the visible label is shortened, e.g. "Internal Exchange". Becomes the link name. */
  name?: string;
  /**
   * "page": this link is the current page (a destination without pages). "true": the current page is one of this
   * destination's pages, listed in the Pages panel, where that Page Item carries aria-current="page".
   */
  current?: false | 'page' | 'true';
}

export const RailItem = forwardRef<HTMLAnchorElement, RailItemProps>(function RailItem(
  { href, icon, label, name, current = false, className, ...rest },
  ref,
) {
  const isCurrent = current !== false;
  return (
    <li className={cx('relative flex h-16 w-24 shrink-0', !isCurrent && 'pl-1')} data-vc-component="left-nav-rail-item" data-current={isCurrent || undefined}>
      <a
        ref={ref}
        href={href}
        aria-current={isCurrent ? current : undefined}
        aria-label={name && name !== label ? name : undefined}
        className={cx(
          'flex h-16 cursor-pointer flex-col items-center justify-center gap-1 no-underline select-none',
          'transition-colors duration-100 active:duration-0 focus-visible:focus-ring-inset focus-visible:outline-left-nav-rail-item',
          isCurrent
            ? 'w-24 rounded-l-large bg-left-nav-rail-item-current'
            : 'w-22 rounded-container hover:bg-left-nav-rail-item-hover active:bg-left-nav-rail-item-pressed',
          className,
        )}
        {...rest}
      >
        <span aria-hidden className={cx('inline-flex size-6 items-center justify-center transition-colors duration-100', isCurrent ? 'icon-left-nav-rail-item-current' : 'icon-left-nav-rail-item')}>
          {icon}
        </span>
        <span className={cx('max-w-full truncate px-1 transition-colors duration-100', isCurrent ? 'type-label-status-strong text-left-nav-rail-item-current' : 'type-label-status text-left-nav-rail-item')}>
          {label}
        </span>
      </a>
      {isCurrent ? (
        <>
          <InverseCorner edge="top" />
          <InverseCorner edge="bottom" />
        </>
      ) : null}
    </li>
  );
});

/** The rail background, cut with a 12 px quarter circle over the current-tab color. Decorative. */
export function InverseCorner({ edge }: { edge: 'top' | 'bottom' }) {
  return (
    <span
      aria-hidden
      className={cx('pointer-events-none absolute right-0 z-10 size-3 bg-left-nav-rail-item-current', edge === 'top' ? '-top-3' : '-bottom-3')}
    >
      <span className={cx('block size-full bg-left-nav-rail', edge === 'top' ? 'rounded-br-[var(--vc-radius-12)]' : 'rounded-tr-[var(--vc-radius-12)]')} />
    </span>
  );
}

/* ---------------------------------------------------------------------------------------------------------- */
/* Page Item (743:10617): one page of the current destination, in the Pages panel and the mobile drawer.         */
/* Height density/menu/item/min-height, never below the input target. Label/Control; current Heading/Group.      */
/* ---------------------------------------------------------------------------------------------------------- */
export interface PageItemProps extends LinkProps {
  href: string;
  label: string;
  current?: boolean;
  /** Optional count (Badge, accent). It is hidden from assistive technology; countLabel is read instead. */
  count?: number;
  /** Read after the label, e.g. ", 3 new". Default ", <count>". */
  countLabel?: string;
}

export const PageItem = forwardRef<HTMLAnchorElement, PageItemProps>(function PageItem(
  { href, label, current = false, count, countLabel, className, ...rest },
  ref,
) {
  const showCount = count !== undefined && count > 0;
  return (
    <li data-vc-component="left-nav-page-item" data-current={current || undefined}>
      <a
        ref={ref}
        href={href}
        aria-current={current ? 'page' : undefined}
        className={cx(
          'flex min-h-[max(var(--vc-density-menu-item-min-height),var(--vc-input-target-min-size))] w-full cursor-pointer items-center gap-2 rounded-control px-3',
          'py-[var(--vc-density-menu-item-padding-y)] no-underline transition-colors duration-100 active:duration-0',
          'focus-visible:focus-ring-inset focus-visible:outline-left-nav-panel-item',
          current
            ? 'type-heading-group text-left-nav-panel-item-current bg-left-nav-panel-item-current'
            : 'type-label-control text-left-nav-panel-item hover:bg-left-nav-panel-item-hover active:bg-left-nav-panel-item-pressed',
          className,
        )}
        {...rest}
      >
        <span className="min-w-0 flex-1 break-words">{label}</span>
        {showCount ? (
          <>
            <Badge appearance="accent" count={count} />
            <span className="sr-only">{countLabel ?? `, ${count}`}</span>
          </>
        ) : null}
      </a>
    </li>
  );
});

/* ---------------------------------------------------------------------------------------------------------- */
/* Drawer Row (781:15357): a destination in the mobile drawer. 48 high, icon 24 + Label/Control + optional       */
/* chevron. A destination with pages is a disclosure button (aria-expanded) that reveals its Page Items;          */
/* one without pages is a link.                                                                                  */
/* ---------------------------------------------------------------------------------------------------------- */
const drawerRow = (current: boolean) =>
  cx(
    'flex min-h-[max(var(--vc-size-48),var(--vc-input-target-min-size))] w-full cursor-pointer items-center gap-2 rounded-control px-3 text-left',
    'no-underline transition-colors duration-100 active:duration-0 focus-visible:focus-ring-inset focus-visible:outline-left-nav-panel-item',
    current
      ? 'type-heading-group text-left-nav-panel-item-current bg-left-nav-panel-item-current'
      : 'type-label-control text-left-nav-panel-item hover:bg-left-nav-panel-item-hover active:bg-left-nav-panel-item-pressed',
  );

interface DrawerRowCommon {
  icon: ReactNode;
  label: string;
  /** Current destination. A link gets aria-current="page"; a collapsed disclosure reads currentLabel. */
  current?: boolean;
}

export type DrawerRowProps =
  | (DrawerRowCommon & LinkProps & { href: string; expanded?: undefined; currentLabel?: undefined })
  | (DrawerRowCommon & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
      href?: undefined;
      /** Disclosure state: the row shows a chevron pointing right (collapsed) or down (expanded). */
      expanded: boolean;
      /** Read after the label when current, e.g. ", current section". */
      currentLabel?: string;
    });

export const DrawerRow = forwardRef<HTMLAnchorElement | HTMLButtonElement, DrawerRowProps>(function DrawerRow(props, ref) {
  const { icon, label, current = false, className } = props;
  const iconEl = (
    <span aria-hidden className={cx('inline-flex size-6 shrink-0 items-center justify-center', current ? 'icon-left-nav-rail-item-current' : 'icon-left-nav-rail-item')}>
      {icon}
    </span>
  );
  if (props.href !== undefined) {
    const { icon: _i, label: _l, current: _c, className: _cn, expanded: _e, currentLabel: _cl, ...rest } = props;
    return (
      <a ref={ref as React.Ref<HTMLAnchorElement>} aria-current={current ? 'page' : undefined} data-vc-component="left-nav-drawer-row" className={cx(drawerRow(current), className)} {...rest}>
        {iconEl}
        <span className="min-w-0 flex-1 break-words">{label}</span>
      </a>
    );
  }
  const { icon: _i, label: _l, current: _c, className: _cn, expanded, currentLabel = ', current section', type = 'button', ...rest } = props;
  // When expanded, the current Page Item inside carries the "current" state, so the row itself stays plain.
  const showCurrent = current && !expanded;
  return (
    <button ref={ref as React.Ref<HTMLButtonElement>} type={type} aria-expanded={expanded} data-vc-component="left-nav-drawer-row" className={cx(drawerRow(showCurrent), className)} {...rest}>
      {iconEl}
      <span className="min-w-0 flex-1 break-words">
        {label}
        {showCurrent ? <span className="sr-only">{currentLabel}</span> : null}
      </span>
      <span aria-hidden className={cx('inline-flex size-6 shrink-0 items-center justify-center transition-transform duration-180 motion-reduce:transition-none icon-left-nav-rail-item', expanded && 'rotate-90')}>
        <Glyph src={chevronRight} width={8} height={12} size={24} />
      </span>
    </button>
  );
});

/* ---------------------------------------------------------------------------------------------------------- */
/* Menu Button (781:15430): 44 × 44, radius/container. Opens the navigation drawer below 768 px.                 */
/* ---------------------------------------------------------------------------------------------------------- */
export interface MenuButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Whether the drawer is open (aria-expanded). */
  expanded: boolean;
  /** Default "Open navigation". */
  'aria-label'?: string;
}

export const MenuButton = forwardRef<HTMLButtonElement, MenuButtonProps>(function MenuButton(
  { expanded, type = 'button', className, 'aria-label': ariaLabel = 'Open navigation', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={ariaLabel}
      aria-expanded={expanded}
      aria-haspopup="dialog"
      data-vc-component="left-nav-menu-button"
      className={cx(
        'inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-container icon-left-nav-rail-item',
        'transition-colors duration-100 active:duration-0 hover:bg-left-nav-rail-item-hover active:bg-left-nav-rail-item-pressed',
        'focus-visible:focus-ring-inset focus-visible:outline-left-nav-rail-item',
        className,
      )}
      {...rest}
    >
      <Glyph src={menuIcon} width={18} height={12} size={24} />
    </button>
  );
});
