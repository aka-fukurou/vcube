import type { CSSProperties } from 'react';

/**
 * Draws one of the Figma icon files (packages/ui/src/assets, used unmodified) so it takes the surrounding
 * text color (it is a mask over `currentColor`). `paint-current` keeps it visible in forced-colors mode.
 *
 * Figma places Material icons in a 24 px frame and scales that frame to the slot size, so the glyph's
 * natural size is multiplied by `size / 24`. The mask is centered in the slot.
 */
export function Glyph({ src, width, height, size = 20, className }: { src: string; width: number; height: number; size?: number; className?: string }) {
  const k = size / 24;
  // Quoted: Vite may inline a small file as a data URI that contains single quotes.
  const url = `url("${src}")`;
  const style: CSSProperties = {
    width: size,
    height: size,
    maskImage: url,
    WebkitMaskImage: url,
    maskRepeat: 'no-repeat',
    WebkitMaskRepeat: 'no-repeat',
    maskPosition: 'center',
    WebkitMaskPosition: 'center',
    maskSize: `${width * k}px ${height * k}px`,
    WebkitMaskSize: `${width * k}px ${height * k}px`,
  };
  // `[&.hidden]:hidden` lets a caller hide the glyph with the `hidden` class without losing to the default display.
  return <span aria-hidden className={`inline-block shrink-0 paint-current [&.hidden]:hidden ${className ?? ''}`} style={style} />;
}
