import { createContext, forwardRef, useContext, useId, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';

/*
 * Card (Figma "Components / Cards → Card", set 215:80): a static, token-bound container for grouping related
 * content. Fixed foundation, optional structure, flexible content.
 *
 *  - Appearance: outlined (default; color/surface/default + 1px color/border/subtle) or elevated
 *    (color/surface/raised + Elevation/Raised; its dividers use color/border/on-raised so they stay visible in Dark).
 *  - Structure: Card.Header and Card.Footer are optional; Card.Body is the only required region.
 *  - Spacing: every region pads itself and the gap between any two regions is exactly one density/card/padding,
 *    with or without a divider. A region you leave out takes all of its spacing (and its divider) with it.
 *  - Density is not a prop: padding and gaps follow data-vc-density (Compact 12 / Comfortable 16 / Spacious 24).
 *  - Width comes from the parent layout; height hugs the content. Radius is radius/large (16px).
 *  - The base Card is not interactive: no hover, selected or disabled states. Clickable or selectable cards are
 *    separate patterns built on top. Put a real link or button inside instead of making the whole card clickable.
 *  - Headings: Card.Title renders h3 by default; set `as` to fit the page outline (style never implies level).
 *    When the card is a landmark (`as="section"` or `as="article"`), it is named by its title automatically.
 */

export type CardAppearance = 'outlined' | 'elevated';
type CardCtx = { appearance: CardAppearance; titleId: string };
const Ctx = createContext<CardCtx>({ appearance: 'outlined', titleId: '' });

const pad = 'px-[var(--vc-density-card-padding)]';
const dividerLine = (appearance: CardAppearance) =>
  cx('block h-[var(--vc-border-width-default)] w-full', appearance === 'elevated' ? 'bg-[var(--vc-color-border-on-raised)]' : 'bg-[var(--vc-color-border-subtle)]');

export interface CardProps extends HTMLAttributes<HTMLElement> {
  /** Figma "Appearance". Outlined is the default; Elevated is for a surface lifted off the canvas. */
  appearance?: CardAppearance;
  /** The element. `section` or `article` makes the card a named landmark (named by Card.Title). */
  as?: 'div' | 'section' | 'article' | 'li';
}

const CardRoot = forwardRef<HTMLElement, CardProps>(function Card({ appearance = 'outlined', as: Tag = 'div', className, children, ...rest }, ref) {
  const titleId = useId();
  const landmark = Tag === 'section' || Tag === 'article';
  return (
    <Ctx.Provider value={{ appearance, titleId }}>
      <Tag
        ref={ref as never}
        data-vc-component="card"
        data-appearance={appearance}
        aria-labelledby={landmark && !rest['aria-label'] && !rest['aria-labelledby'] ? titleId : undefined}
        className={cx(
          'flex min-w-0 flex-col rounded-large text-primary',
          // The elevated card keeps a transparent border so the outline survives forced-colors mode and both
          // appearances have the same box size.
          appearance === 'elevated' ? 'border border-transparent bg-surface-raised shadow-raised' : 'border border-subtle bg-surface',
          className,
        )}
        {...rest}
      >
        {children}
      </Tag>
    </Ctx.Provider>
  );
});

export interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {
  /** Figma "Header divider": a line between the header and the body. */
  divider?: boolean;
}
/** Optional header: title, description and actions. Owns its top and side padding. */
const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(function CardHeader({ divider = false, className, children, ...rest }, ref) {
  const { appearance } = useContext(Ctx);
  return (
    <div ref={ref} data-vc-part="card-header" className={cx('flex flex-col', className)} {...rest}>
      <div className={cx('flex items-start gap-[var(--vc-density-card-gap)] pt-[var(--vc-density-card-padding)]', pad)}>{children}</div>
      {divider ? <span aria-hidden data-vc-part="card-divider" className="block pt-[var(--vc-density-card-padding)]"><span className={dividerLine(appearance)} /></span> : null}
    </div>
  );
});

export interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  /** Figma "Title size": md = Heading/Group 14/20 (dashboards, dense grids); lg = Heading/Section 18/24 (standalone or detail cards). Don't mix in one grid. */
  size?: 'md' | 'lg';
  /** Heading level for the page outline. Default h3. */
  as?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  /** Optional description under the title (Body/Compact, text/secondary). */
  description?: ReactNode;
}
/**
 * Title (and optional description) for the header. Takes the free space and wraps naturally; actions sit after it.
 * Card.Description can also be used on its own inside the text column.
 */
const CardTitle = forwardRef<HTMLHeadingElement, CardTitleProps>(function CardTitle({ size = 'md', as: H = 'h3', description, className, children, id, ...rest }, ref) {
  const { titleId } = useContext(Ctx);
  return (
    <div data-vc-part="card-title" className="flex min-w-0 flex-1 flex-col gap-1">
      <H ref={ref} id={id ?? titleId} className={cx('break-words', size === 'lg' ? 'type-heading-section' : 'type-heading-group', 'text-primary', className)} {...rest}>
        {children}
      </H>
      {description ? <CardDescription>{description}</CardDescription> : null}
    </div>
  );
});

const CardDescription = forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(function CardDescription({ className, ...rest }, ref) {
  return <p ref={ref} data-vc-part="card-description" className={cx('break-words type-body-compact text-secondary', className)} {...rest} />;
});

/** Header actions slot: Action Menu, Icon Button or Button, top-aligned with the title. */
const CardHeaderActions = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function CardHeaderActions({ className, ...rest }, ref) {
  return <div ref={ref} data-vc-part="card-header-actions" className={cx('flex shrink-0 items-start gap-1', className)} {...rest} />;
});

/** The only required region. Pads all four sides; the gap between its children is density/card/gap. */
const CardBody = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function CardBody({ className, ...rest }, ref) {
  return <div ref={ref} data-vc-part="card-body" className={cx('flex min-w-0 flex-col gap-[var(--vc-density-card-gap)] p-[var(--vc-density-card-padding)]', className)} {...rest} />;
});

export interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {
  /** Figma "Footer divider", on by default. */
  divider?: boolean;
}
/** Optional footer: a wrapping row (buttons, links, pagination, metadata). Owns its side and bottom padding. */
const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(function CardFooter({ divider = true, className, children, ...rest }, ref) {
  const { appearance } = useContext(Ctx);
  return (
    <div ref={ref} data-vc-part="card-footer" className="flex flex-col">
      {divider ? <span aria-hidden data-vc-part="card-divider" className="block pb-[var(--vc-density-card-padding)]"><span className={dividerLine(appearance)} /></span> : null}
      <div className={cx('flex flex-wrap items-center gap-[var(--vc-density-layout-component-gap)] pb-[var(--vc-density-card-padding)]', pad, className)} {...rest}>
        {children}
      </div>
    </div>
  );
});

/** Card with its regions: Card.Header, Card.Title, Card.Description, Card.HeaderActions, Card.Body, Card.Footer. */
export const Card = Object.assign(CardRoot, {
  Header: CardHeader,
  Title: CardTitle,
  Description: CardDescription,
  HeaderActions: CardHeaderActions,
  Body: CardBody,
  Footer: CardFooter,
});
