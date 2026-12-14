import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';

/*
 * Logo Container (Figma "Components / Branding"): a logo slot for two placements.
 *
 *  - header: leading-aligned artwork inside ONE home link. The link is the first tab stop in the header,
 *    at least 44 x 44, with a keyboard-only focus ring. The artwork is scaled to 32 px high.
 *  - card: static, centered artwork in an 88 px logo area (space/6 above and below a 40 px logo).
 *    No link, no hover, no tab stop. If the whole card is clickable, the card owns that interaction.
 *
 * The artwork is a swap slot: pass any element, or a URL string. It is scaled to the placement height at
 * its own aspect ratio and never stretched or cropped; the header limits it to 208 x 32 px and the card
 * to 264 x 40 px (logo-container/* tokens). Artwork that is wider than about 6.5:1 does not fit in the
 * header: use a compact mark.
 *
 * The container colors follow the theme; the artwork never does. On dark surfaces, turn `backing` on to
 * put the logo on a white plate until an approved dark-surface asset exists.
 *
 * Accessible name (from the Figma React handoff):
 *  - header: the link is named "<brandName> home" (aria-label) and the image inside has alt="".
 *  - card: if the logo identifies the company, give it alt text (`logoAlt`); if nearby text already
 *    names the company, leave `logoAlt` empty.
 */

interface CommonProps {
  /**
   * The artwork (Figma "Logo" instance swap). A string is used as an image URL; pass an element for
   * anything else (inline SVG, a composed mark). Elements are sized to the slot height.
   */
  logo: ReactNode;
  /** Figma "Backing surface": a white plate behind the artwork for dark surfaces. */
  backing?: boolean;
  className?: string;
}

export interface HeaderLogoContainerProps extends CommonProps {
  placement?: 'header';
  /** The company name, used for the link's accessible name "<brandName> home". Must match the branded app. */
  brandName: string;
  /** Where the logo goes: the branded app's real home. */
  homeHref: string;
}

export interface CardLogoContainerProps extends CommonProps {
  placement: 'card';
  /** Alt text for the logo image when `logo` is a URL string. Empty when nearby text already names the company. */
  logoAlt?: string;
}

export type LogoContainerProps = HeaderLogoContainerProps | CardLogoContainerProps;

// Elements passed as artwork fill the slot height and keep their ratio. They never shrink in width: a flex
// container that squeezes the logo would distort it. If it does not fit, the container overflows; use a compact mark.
// The backing plate is not artwork: it is sized by its own insets (6 px sideways, 4 px up and down), so it is left out.
const slotChildren = '[&>*:not([data-vc-part=backing])]:h-full [&>*:not([data-vc-part=backing])]:w-auto [&>*:not([data-vc-part=backing])]:shrink-0';

export function LogoContainer(props: LogoContainerProps) {
  const { logo, backing = false, className } = props;
  const isCard = props.placement === 'card';

  const art = typeof logo === 'string'
    ? <img src={logo} alt={isCard ? (props as CardLogoContainerProps).logoAlt ?? '' : ''} className="h-full w-auto" />
    : logo;

  // The plate sits behind the artwork and extends 6 px sideways and 4 px up and down (Figma "Backing").
  const slot = (
    <span
      className={cx(
        'relative isolate flex shrink-0 items-center justify-center',
        isCard
          ? 'h-[var(--vc-logo-container-card-artwork-max-height)] max-w-[var(--vc-logo-container-card-artwork-max-width)]'
          : 'h-[var(--vc-logo-container-header-artwork-max-height)] max-w-[var(--vc-logo-container-header-artwork-max-width)]',
        slotChildren,
      )}
    >
      {backing ? <span aria-hidden data-vc-part="backing" className="absolute -inset-x-1.5 -inset-y-1 -z-10 rounded-small bg-logo-container-backing" /> : null}
      {art}
    </span>
  );

  if (isCard) {
    return (
      <div data-vc-component="logo-container" data-placement="card" className={cx('flex w-full items-center justify-center bg-surface p-6', className)}>
        {slot}
      </div>
    );
  }

  const { brandName, homeHref } = props as HeaderLogoContainerProps;
  return (
    <div data-vc-component="logo-container" data-placement="header" className={cx('flex items-start bg-surface', className)}>
      <a
        href={homeHref}
        aria-label={`${brandName} home`}
        data-vc-part="home-link"
        className="inline-flex min-h-[var(--vc-logo-container-link-min-size)] min-w-[var(--vc-logo-container-link-min-size)] cursor-pointer items-center rounded-control px-2 py-1 focus-visible:focus-ring"
      >
        {slot}
      </a>
    </div>
  );
}
