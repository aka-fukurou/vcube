import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import ellipsisVertical from '../../assets/ellipsis-vertical.svg';
import { cx } from '../../utils/cx';
import { portalScopeAttributes } from '../../theme/portalScope';
import { AvatarIdentity, type AvatarIdentityProps } from '../Avatar/AvatarIdentity';

/*
 * Action Menu: a three-dot trigger that opens a short menu of commands (Figma "Components / Menus").
 * Each item runs a command; none is a selectable option, so there is no check or selected state.
 *
 * Behavior follows the written spec in the Figma file:
 *  - trigger: <button aria-haspopup="menu" aria-expanded aria-controls>, 40 x 40, accessible name from `label`
 *  - menu: role="menu" labelled by the trigger, role="menuitem" items, roving focus (the item itself is focused)
 *  - Enter / Space / ArrowDown on the trigger open it and focus the first item
 *  - ArrowUp / ArrowDown move between items and stop at the ends (Figma leaves wrap-or-stop open: stop is used)
 *  - Home / End jump to the first / last item (standard menu pattern; not in the Figma spec)
 *  - Enter / Space run the focused item, close the menu and return focus to the trigger
 *  - Escape closes and returns focus to the trigger
 *  - Tab / Shift+Tab close the menu and continue in normal page order (no focus trap)
 *  - outside click closes without moving focus
 *  - the menu is portaled, opens below with trailing edges aligned, flips above when there is not
 *    enough room, and stays 16 px inside the viewport; it never changes the height of the row it is in
 *  - disabled items use aria-disabled and stay focusable
 */

const VIEWPORT_MARGIN = 16; // Figma: up to viewport minus 32 on narrow screens
const GAP = 4; // trigger-to-menu gap in the Figma frames

interface MenuContext {
  close: (returnFocus: boolean) => void;
  focusMove: (current: HTMLElement, to: 'next' | 'prev' | 'first' | 'last') => void;
}
const Ctx = createContext<MenuContext | null>(null);

/* ---------------------------------------------------------------- Item */

interface ItemBase {
  /** Optional 20 px leading icon (Figma "Show icon" + "Icon"). Hidden from assistive technology. */
  icon?: ReactNode;
  /** Figma "Interaction=Disabled". Uses aria-disabled, stays focusable, does nothing. */
  disabled?: boolean;
  /** Runs when the item is activated (click, Enter or Space). */
  onSelect?: () => void;
}
export type ActionMenuItemProps = ItemBase &
  (
    | ({ href?: undefined } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick' | 'disabled'>)
    | ({ href: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'onClick'>)
  );

const itemClass =
  'group flex min-h-[max(var(--vc-select-option-min-height),var(--vc-input-target-min-size))] w-full cursor-pointer items-center gap-2 rounded-small px-3 py-1 text-left no-underline select-none ' +
  'type-body-compact text-action-menu-item ' +
  'not-aria-disabled:hover:bg-action-menu-item-hover ' +
  'focus-visible:bg-action-menu-item-focused focus-visible:focus-ring-inset focus-visible:outline-action-menu-item ' +
  'aria-disabled:cursor-not-allowed aria-disabled:text-action-menu-item-disabled';
const iconClass = 'inline-flex size-5 shrink-0 items-center justify-center icon-action-menu-item group-aria-disabled:icon-action-menu-item-disabled';

export const ActionMenuItem = forwardRef<HTMLElement, ActionMenuItemProps>(function ActionMenuItem(
  { icon, disabled, onSelect, className, children, ...rest },
  ref,
) {
  const menu = useContext(Ctx);
  const activate = (e: ReactMouseEvent<HTMLElement>) => {
    if (disabled) { e.preventDefault(); return; }
    onSelect?.();
    // A link navigates away, so focus is not pulled back to the trigger.
    menu?.close(!('href' in rest && rest.href));
  };
  const onKeyDown = (e: ReactKeyboardEvent<HTMLElement>) => {
    if (!menu) return;
    const to = ({ ArrowDown: 'next', ArrowUp: 'prev', Home: 'first', End: 'last' } as const)[e.key as 'ArrowDown'];
    if (to) { e.preventDefault(); menu.focusMove(e.currentTarget, to); }
    if (e.key === ' ' && 'href' in rest && rest.href) { e.preventDefault(); e.currentTarget.click(); } // links activate with Enter only natively; menus also use Space
  };
  const content = (
    <>
      {icon ? <span aria-hidden className={iconClass}>{icon}</span> : null}
      <span className="min-w-0 flex-1 break-words">{children}</span>
    </>
  );
  const common = {
    role: 'menuitem' as const,
    tabIndex: -1,
    'data-vc-component': 'action-menu-item',
    'aria-disabled': disabled || undefined,
    className: cx(itemClass, className),
    onClick: activate,
    onKeyDown,
  };
  if ('href' in rest && rest.href) {
    return <a ref={ref as React.Ref<HTMLAnchorElement>} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)} {...common}>{content}</a>;
  }
  return <button ref={ref as React.Ref<HTMLButtonElement>} type="button" {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)} {...common}>{content}</button>;
});

/* ---------------------------------------------------------------- Menu */

/** What a custom trigger must spread onto its button (see `ActionMenuProps.trigger`). */
export interface ActionMenuTriggerProps {
  ref: (node: HTMLButtonElement | null) => void;
  id: string;
  'aria-haspopup': 'menu';
  'aria-expanded': boolean;
  'aria-controls': string | undefined;
  onClick: () => void;
  onKeyDown: (e: ReactKeyboardEvent<HTMLButtonElement>) => void;
  disabled?: boolean;
}

export interface ActionMenuProps {
  /** Accessible name of the trigger. Make it specific to the row, e.g. "More actions for transfer order TO-1042". */
  label: string;
  /** `ActionMenuItem` elements. Keep to six or fewer; labels short and verb-led. */
  children: ReactNode;
  /** Figma "State=Disabled". */
  disabled?: boolean;
  /**
   * Figma "Show identity header" (Action Menu/Surface): an Avatar with user info and a divider above the items, for
   * the account menu. Not an item: it is not focusable and does not take part in arrow-key movement. Size is "md".
   */
  identity?: Pick<AvatarIdentityProps, 'name' | 'secondary' | 'avatar'>;
  /**
   * Replaces the default "more actions" button, for example with an Avatar Button for the account menu:
   * `trigger={(p) => <AvatarButton {...p} name="Priya Raman" expanded={p['aria-expanded']} />}`. Spread every prop onto
   * a native button. `label` is then not used (the trigger names itself).
   */
  trigger?: (props: ActionMenuTriggerProps) => ReactNode;
  className?: string;
  /** Called when the menu opens or closes. */
  onOpenChange?: (open: boolean) => void;
}

type Placement = 'below' | 'above';

export const ActionMenu = forwardRef<HTMLButtonElement, ActionMenuProps>(function ActionMenu(
  { label, children, disabled, identity, trigger: renderTrigger, className, onOpenChange },
  forwardedRef,
) {
  const id = useId();
  const triggerId = `${id}-trigger`;
  const menuId = `${id}-menu`;
  const [open, setOpenState] = useState(false);
  const [pos, setPos] = useState<{ left: number; top: number; placement: Placement } | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const menu = useRef<HTMLDivElement | null>(null);
  const returnFocus = useRef(true);

  const setOpen = useCallback((next: boolean) => {
    setOpenState(next);
    onOpenChange?.(next);
  }, [onOpenChange]);

  const close = useCallback((restore: boolean) => {
    returnFocus.current = restore;
    setOpen(false);
  }, [setOpen]);

  const items = useCallback((): HTMLElement[] => (menu.current ? [...menu.current.querySelectorAll<HTMLElement>('[role="menuitem"]')] : []), []);
  const focusMove = useCallback((current: HTMLElement, to: 'next' | 'prev' | 'first' | 'last') => {
    const list = items();
    const i = list.indexOf(current);
    const target = to === 'first' ? list[0] : to === 'last' ? list[list.length - 1] : to === 'next' ? list[Math.min(i + 1, list.length - 1)] : list[Math.max(i - 1, 0)];
    target?.focus();
  }, [items]);

  /* Position: below with trailing edges aligned; flip above when there is no room; stay inside the viewport. */
  const reposition = useCallback(() => {
    const t = trigger.current;
    const m = menu.current;
    if (!t || !m) return;
    const r = t.getBoundingClientRect();
    const mw = m.offsetWidth;
    const mh = m.offsetHeight;
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const roomBelow = vh - r.bottom - GAP - VIEWPORT_MARGIN;
    const roomAbove = r.top - GAP - VIEWPORT_MARGIN;
    const placement: Placement = mh > roomBelow && roomAbove > roomBelow ? 'above' : 'below';
    const top = placement === 'below' ? r.bottom + GAP : r.top - GAP - mh;
    const left = Math.min(Math.max(r.right - mw, VIEWPORT_MARGIN), Math.max(vw - VIEWPORT_MARGIN - mw, VIEWPORT_MARGIN));
    setPos((p) => (p && p.left === left && p.top === top && p.placement === placement ? p : { left, top, placement }));
  }, []);

  useLayoutEffect(() => {
    if (!open) { setPos(null); return; }
    reposition();
  }, [open, reposition, children]);

  useEffect(() => {
    if (!open) return;
    window.addEventListener('resize', reposition);
    window.addEventListener('scroll', reposition, true);
    const onPointerDown = (e: PointerEvent) => {
      const n = e.target as Node;
      if (menu.current?.contains(n) || trigger.current?.contains(n)) return;
      close(false); // outside click dismisses without changing focus order
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('resize', reposition);
      window.removeEventListener('scroll', reposition, true);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open, reposition, close]);

  // Once positioned, move focus to the first item (the item itself is focused, not the container).
  useEffect(() => {
    if (open && pos) {
      const list = items();
      if (!list.some((n) => n === document.activeElement)) list[0]?.focus();
    }
  }, [open, pos, items]);

  // After closing, return focus to the trigger unless the close came from an outside click or a link.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !open && returnFocus.current) trigger.current?.focus();
    wasOpen.current = open;
    if (open) returnFocus.current = true;
  }, [open]);

  const onTriggerKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown' && !open) { e.preventDefault(); setOpen(true); }
    if (e.key === 'Escape' && open) { e.preventDefault(); close(true); }
  };

  const onMenuKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') { e.preventDefault(); close(true); }
    // Tab leaves in normal page order. The menu is portaled, so put focus back on the trigger first
    // and let the browser's Tab/Shift+Tab continue from there.
    if (e.key === 'Tab') { trigger.current?.focus(); close(false); }
  };

  // The portal sits outside every scope, so carry the nearest brand, appearance, density and input over.
  const scope = open ? portalScopeAttributes(trigger.current) : null;

  const setTrigger = (node: HTMLButtonElement | null) => {
    trigger.current = node;
    if (typeof forwardedRef === 'function') forwardedRef(node);
    else if (forwardedRef) forwardedRef.current = node;
  };

  const surface = open && scope
    ? createPortal(
        <div
          ref={menu}
          id={menuId}
          role="menu"
          aria-labelledby={triggerId}
          data-vc-component="action-menu-surface"
          data-placement={pos?.placement}
          {...scope}
          onKeyDown={onMenuKeyDown}
          style={{ position: 'fixed', left: pos?.left ?? 0, top: pos?.top ?? 0, visibility: pos ? 'visible' : 'hidden' }}
          className={
            'z-50 box-border flex w-[min(var(--vc-action-menu-surface-width),calc(100vw-2rem))] min-w-[var(--vc-action-menu-surface-min-width)] flex-col rounded-container border border-action-menu-surface bg-action-menu-surface p-1 shadow-overlay'
          }
        >
          {identity ? (
            <>
              <div role="presentation" data-vc-component="action-menu-identity" className="p-3">
                <AvatarIdentity size="md" {...identity} />
              </div>
              <div aria-hidden className="border-t border-subtle" />
            </>
          ) : null}
          <Ctx.Provider value={{ close, focusMove }}>{children}</Ctx.Provider>
        </div>,
        document.body,
      )
    : null;

  if (renderTrigger) {
    return (
      <>
        {renderTrigger({
          ref: setTrigger,
          id: triggerId,
          'aria-haspopup': 'menu',
          'aria-expanded': open,
          'aria-controls': open ? menuId : undefined,
          onClick: () => (open ? close(true) : setOpen(true)),
          onKeyDown: onTriggerKeyDown,
          disabled,
        })}
        {surface}
      </>
    );
  }

  return (
    <>
      <button
        ref={setTrigger}
        id={triggerId}
        type="button"
        data-vc-component="action-menu"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={label}
        disabled={disabled}
        onClick={() => (open ? close(true) : setOpen(true))}
        onKeyDown={onTriggerKeyDown}
        className={cx(
          'inline-flex size-[max(var(--vc-action-menu-trigger-size),var(--vc-input-target-min-size))] shrink-0 cursor-pointer items-center justify-center rounded-control border border-transparent text-icon-button ' +
            'transition-colors duration-100 focus-visible:focus-ring ' +
            'enabled:hover:border-action-menu-trigger-hover enabled:active:bg-icon-button-pressed enabled:active:text-icon-button-hover ' +
            'aria-expanded:bg-icon-button-hover aria-expanded:text-icon-button-hover ' +
            'disabled:cursor-not-allowed disabled:text-button-disabled',
          className,
        )}
      >
        {/* The Figma glyph file, drawn as a mask so it takes the token color (currentColor). */}
        <span
          aria-hidden
          className="size-5 paint-current"
          style={{
            maskImage: `url("${ellipsisVertical}")`, // quoted: Vite may inline the file as a data URI that contains single quotes
            WebkitMaskImage: `url("${ellipsisVertical}")`,
            maskRepeat: 'no-repeat',
            WebkitMaskRepeat: 'no-repeat',
            maskPosition: 'center',
            WebkitMaskPosition: 'center',
            maskSize: '3.33333px 13.3333px',
            WebkitMaskSize: '3.33333px 13.3333px',
          }}
        />
      </button>
      {surface}
    </>
  );
});
