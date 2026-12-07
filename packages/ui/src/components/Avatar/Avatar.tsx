import { forwardRef, useLayoutEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import personIcon from '../../assets/person.svg';
import autoAwesomeIcon from '../../assets/auto-awesome.svg';
import { cx } from '../../utils/cx';
import { Glyph } from '../../utils/Glyph';
import { deriveInitials, graphemes, identityHue, type IdentityHue } from './initials';

/*
 * Avatar (Figma "Components / Avatar → Avatar", set 840:136; documentation "Documentation / Standard / Avatar"):
 * a round identity mark for a person or an AI agent. Not interactive: wrap it in Avatar Button to make it a control.
 *
 *  - size: xs 24, sm 32 (default), md 40, lg 48, xl 64. Density never changes it.
 *  - fallback order: image → initials → person icon. While an image loads, or if it fails, the initials show at once.
 *  - initials: `initials` wins, else derived from `name` (first and last word; ONE character for CJK and similar).
 *    Fit rule (Gate 5): at xs show only the first character when the rendered initials are wider than 20 px, at sm
 *    when wider than 26 px. It measures the rendered text, so it follows the font.
 *  - colour: Neutral by default (a single person: header, table, menus). `identityColor="auto"` tints the initials
 *    (teal, violet, magenta, forest) from `colorKey`, for places where several people appear together.
 *    The tint is decorative and never means status, role or team.
 *  - AI: `identity="ai"` is icon-only (info tint, sparkle). It never has a face, photo or initials, and it must be
 *    labelled with the text "AI" wherever it is shown with a name (AvatarIdentity `ai`, PersonCell `ai`).
 *  - accessibility: decorative when a visible name sits next to it (`decorative`); otherwise role="img" named by `name`.
 */
export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface AvatarProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Display name: the source of the initials and of the accessible name. */
  name?: string;
  /** Image URL. Falls back to initials, then the person icon, while loading or on error. */
  src?: string;
  /** Explicit override. One character for CJK unless a short form is given. */
  initials?: string;
  /** Figma "Identity". Default "person". "ai" is icon-only. */
  identity?: 'person' | 'ai';
  /** Figma "Size". Default "sm". */
  size?: AvatarSize;
  /** True when a visible name is adjacent: the avatar is hidden from assistive technology. */
  decorative?: boolean;
  /** "none" (default) is Neutral. "auto" tints initials from `colorKey` (multi-person contexts only). */
  identityColor?: 'none' | 'auto';
  /** An immutable key (a user ID). Required for a stable tint when identityColor is "auto"; falls back to `name`. */
  colorKey?: string;
  /** Accessible name when `name` is not given (for example a translated "User"). */
  label?: string;
}

export const AVATAR_SIZE_PX: Record<AvatarSize, number> = { xs: 24, sm: 32, md: 40, lg: 48, xl: 64 };

const box: Record<AvatarSize, string> = {
  xs: 'size-[var(--vc-size-24)]',
  sm: 'size-[var(--vc-size-32)]',
  md: 'size-[var(--vc-size-40)]',
  lg: 'size-[var(--vc-size-48)]',
  xl: 'size-[var(--vc-size-64)]',
};
/** Initials type per size: Label/Status, Label/Control, Heading/Group, Label/Control Large, Title/Page Compact. */
export const avatarText: Record<AvatarSize, string> = {
  xs: 'type-label-status',
  sm: 'type-label-control',
  md: 'type-heading-group',
  lg: 'type-label-control-large',
  xl: 'type-title-page-compact',
};
/** The glyph is 16 / 20 / 24 / 24 / 32 px inside the disc. */
const glyphSize: Record<AvatarSize, number> = { xs: 16, sm: 20, md: 24, lg: 24, xl: 32 };
const tint: Record<IdentityHue, string> = {
  teal: 'bg-identity-teal text-identity-teal',
  violet: 'bg-identity-violet text-identity-violet',
  magenta: 'bg-identity-magenta text-identity-magenta',
  forest: 'bg-identity-forest text-identity-forest',
};
const neutral = 'bg-surface-subtle text-secondary';
/** Initials wider than this (px) are cut to the first character. xs 20, sm 26; larger sizes never shorten. */
const fitLimit: Partial<Record<AvatarSize, number>> = { xs: 20, sm: 26 };

/** The disc shared by Avatar and the group overflow chip. */
export const avatarDisc = (size: AvatarSize, tone: string, extra?: string) =>
  cx(
    'relative box-border inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-pill',
    box[size],
    tone,
    // Forced colors removes fills: keep the disc visible with a real border.
    'forced-colors:border forced-colors:border-[CanvasText]',
    extra,
  );

export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  { name, src, initials, identity = 'person', size = 'sm', decorative = false, identityColor = 'none', colorKey, label, className, ...rest },
  ref,
) {
  const ai = identity === 'ai';
  const [status, setStatus] = useState<{ src?: string; state: 'loading' | 'loaded' | 'error' }>({ src, state: 'loading' });
  const state = status.src === src ? status.state : 'loading';
  const showImage = !ai && Boolean(src) && state !== 'error';
  const imageReady = showImage && state === 'loaded';

  const full = ai ? '' : (initials ?? deriveInitials(name)).trim();
  const key = `${full}|${size}`;
  const [shortKey, setShortKey] = useState<string | null>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const limit = fitLimit[size];
  useLayoutEffect(() => {
    const el = textRef.current;
    if (!el || !limit || shortKey === key || graphemes(full).length < 2) return;
    if (el.getBoundingClientRect().width > limit) setShortKey(key);
  }, [full, key, limit, shortKey, imageReady]);
  const text = shortKey === key ? (graphemes(full)[0] ?? '') : full;

  const content: 'image' | 'initials' | 'icon' = ai ? 'icon' : imageReady ? 'image' : text ? 'initials' : 'icon';
  const hue = !ai && identityColor === 'auto' && content === 'initials' ? identityHue(colorKey ?? name ?? full) : null;
  const tone = ai ? 'bg-status-info border border-status-info' : hue ? tint[hue] : neutral;
  const accessibleName = name ?? label ?? (ai ? 'AI' : 'User');

  let inner: ReactNode;
  if (content === 'initials') {
    inner = <span ref={textRef} className={cx('whitespace-nowrap', avatarText[size])}>{text}</span>;
  } else if (content === 'icon') {
    inner = (
      <span className={ai ? 'icon-status-info inline-flex' : 'inline-flex'}>
        {ai
          ? <Glyph src={autoAwesomeIcon} width={22} height={22} size={glyphSize[size]} />
          : <Glyph src={personIcon} width={16} height={16} size={glyphSize[size]} />}
      </span>
    );
  }

  return (
    <span
      ref={ref}
      {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': accessibleName })}
      data-vc-component="avatar"
      data-size={size}
      data-identity={identity}
      data-content={content}
      data-color={hue ?? (ai ? 'ai' : 'neutral')}
      className={cx(
        avatarDisc(size, tone),
        // An image avatar keeps a hairline so a pale photo does not dissolve into the surface.
        showImage && imageReady && 'border border-subtle',
        className,
      )}
      {...rest}
    >
      {inner}
      {showImage ? (
        <img
          src={src}
          alt=""
          draggable={false}
          loading="lazy"
          decoding="async"
          onLoad={() => setStatus({ src, state: 'loaded' })}
          onError={() => setStatus({ src, state: 'error' })}
          className={cx('absolute inset-0 size-full object-cover', !imageReady && 'opacity-0')}
        />
      ) : null}
    </span>
  );
});
