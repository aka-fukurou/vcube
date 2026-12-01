import {
  Children,
  forwardRef,
  isValidElement,
  useId,
  useMemo,
  useState,
  type ElementType,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cx } from '../utils/cx';
import { useIsomorphicLayoutEffect } from '../utils/useIsomorphicLayoutEffect';
import { CardContext, useCardContext } from './CardContext';
import styles from './Card.module.css';

export type CardAppearance = 'outlined' | 'elevated';
export type CardDensity = 'compact' | 'comfortable' | 'spacious';
export type CardElement = 'div' | 'article' | 'section' | 'li';
export type CardTitleElement = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
export type CardTitleSize = 'md' | 'lg';

/* ------------------------------------------------------------------ Card */

export interface CardProps extends HTMLAttributes<HTMLElement> {
  /** Element rendered for the root. Defaults to `div`. */
  as?: CardElement;
  /** Visual style. Defaults to `outlined`. */
  appearance?: CardAppearance;
  /** Optional density; sets `data-vc-density` on the root. Inherits from an ancestor if omitted. */
  density?: CardDensity;
}

const CardRoot = forwardRef<HTMLElement, CardProps>(function Card(
  { as = 'div', appearance = 'outlined', density, className, children, ...rest },
  ref,
) {
  const Component = as as ElementType;
  const [titleId, setTitleId] = useState<string | null>(null);
  const context = useMemo(() => ({ setTitleId }), []);

  // Only article / section get an auto label, and never over a consumer-supplied one.
  const labellable = as === 'article' || as === 'section';
  const hasConsumerLabel = rest['aria-label'] !== undefined;
  const labelledBy = rest['aria-labelledby'] ?? (labellable && !hasConsumerLabel ? titleId : null);

  return (
    <CardContext.Provider value={context}>
      <Component
        {...rest}
        ref={ref}
        className={cx(styles['root'], className)}
        data-appearance={appearance}
        data-vc-density={density}
        aria-labelledby={labelledBy ?? undefined}
      >
        {children}
      </Component>
    </CardContext.Provider>
  );
});
CardRoot.displayName = 'Card';

/* ------------------------------------------------------- Card.HeaderActions */

export type CardHeaderActionsProps = HTMLAttributes<HTMLDivElement>;

export const CardHeaderActions = forwardRef<HTMLDivElement, CardHeaderActionsProps>(
  function CardHeaderActions({ className, ...rest }, ref) {
    return <div {...rest} ref={ref} className={cx(styles['actions'], className)} />;
  },
);
CardHeaderActions.displayName = 'Card.HeaderActions';

/* ------------------------------------------------------------ Card.Header */

export interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {
  /** Draws a full-bleed 1px line under the header. Defaults to `false`. */
  divider?: boolean;
}

export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(function CardHeader(
  { divider = false, className, children, ...rest },
  ref,
) {
  // Title / Description go in a text column that fills the row; HeaderActions hug the end.
  const text: ReactNode[] = [];
  const actions: ReactNode[] = [];
  Children.toArray(children).forEach((child) => {
    if (isValidElement(child) && child.type === CardHeaderActions) actions.push(child);
    else text.push(child);
  });

  return (
    <div
      {...rest}
      ref={ref}
      className={cx(styles['header'], className)}
      data-divider={divider ? 'true' : 'false'}
    >
      {text.length > 0 && <div className={styles['text']}>{text}</div>}
      {actions}
    </div>
  );
});
CardHeader.displayName = 'Card.Header';

/* ------------------------------------------------------------- Card.Title */

export interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  /** Heading level. Defaults to `h3`. */
  as?: CardTitleElement;
  /** `md` uses the group heading style, `lg` the section heading style. Defaults to `md`. */
  size?: CardTitleSize;
}

export const CardTitle = forwardRef<HTMLHeadingElement, CardTitleProps>(function CardTitle(
  { as = 'h3', size = 'md', id, className, children, ...rest },
  ref,
) {
  const Component = as as ElementType;
  const generatedId = useId();
  const titleId = id ?? generatedId;
  const card = useCardContext();

  useIsomorphicLayoutEffect(() => {
    if (!card) return undefined;
    card.setTitleId(titleId);
    return () => card.setTitleId(null);
  }, [card, titleId]);

  return (
    <Component
      {...rest}
      ref={ref}
      id={titleId}
      className={cx(styles['title'], className)}
      data-size={size}
    >
      {children}
    </Component>
  );
});
CardTitle.displayName = 'Card.Title';

/* ------------------------------------------------------- Card.Description */

export type CardDescriptionProps = HTMLAttributes<HTMLParagraphElement>;

export const CardDescription = forwardRef<HTMLParagraphElement, CardDescriptionProps>(
  function CardDescription({ className, ...rest }, ref) {
    return <p {...rest} ref={ref} className={cx(styles['description'], className)} />;
  },
);
CardDescription.displayName = 'Card.Description';

/* -------------------------------------------------------------- Card.Body */

export type CardBodyProps = HTMLAttributes<HTMLDivElement>;

export const CardBody = forwardRef<HTMLDivElement, CardBodyProps>(function CardBody(
  { className, ...rest },
  ref,
) {
  return <div {...rest} ref={ref} className={cx(styles['body'], className)} />;
});
CardBody.displayName = 'Card.Body';

/* ----------------------------------------------------------- Card.Footer */

export interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {
  /** Draws a full-bleed 1px line above the footer. Defaults to `true`. */
  divider?: boolean;
}

export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(function CardFooter(
  { divider = true, className, ...rest },
  ref,
) {
  return (
    <div
      {...rest}
      ref={ref}
      className={cx(styles['footer'], className)}
      data-divider={divider ? 'true' : 'false'}
    />
  );
});
CardFooter.displayName = 'Card.Footer';

/* --------------------------------------------------------------- Compound */

export const Card = Object.assign(CardRoot, {
  Header: CardHeader,
  Title: CardTitle,
  Description: CardDescription,
  HeaderActions: CardHeaderActions,
  Body: CardBody,
  Footer: CardFooter,
});
