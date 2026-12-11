import cubeArt from '../../assets/powered-by-cube.svg';
import { cx } from '../../utils/cx';
import { POWERED_BY_CUBE_WORD, POWERED_BY_LABEL_PATHS, POWERED_BY_VANTAGE_WORD } from './poweredByPaths';

/*
 * Powered by (Figma "Left Navigation/Powered by", 777:2815): the VantageCube attribution at the foot of the
 * Pages panel and the mobile drawer. Shown at 134 × 36 (70 % of the 204 × 54 master, decided in Phase 4).
 *
 * The wordmark colors come from left-nav/panel/powered-by/wordmark and …/wordmark-secondary, so Dark mode gets
 * the light variant (Gate 5) without a second asset. The cube is brand artwork and keeps its own colors.
 * The master uses the Luminosity blend mode; it is mirrored here.
 */
export interface PoweredByProps {
  /** Accessible name. Default "Powered by VantageCube". */
  label?: string;
  className?: string;
}

export function PoweredBy({ label = 'Powered by VantageCube', className }: PoweredByProps) {
  return (
    <svg
      role="img"
      aria-label={label}
      data-vc-component="powered-by"
      width="134"
      height="36"
      viewBox="0 0 204 54"
      fill="none"
      className={cx('block shrink-0 mix-blend-luminosity', className)}
    >
      <image href={cubeArt} x="0" y="8" width="34" height="39" />
      <g className="fill-[var(--vc-left-nav-panel-powered-by-wordmark)]">
        {POWERED_BY_LABEL_PATHS.map((d, i) => <path key={i} d={d} />)}
        <path d={POWERED_BY_CUBE_WORD} />
      </g>
      <path d={POWERED_BY_VANTAGE_WORD} className="fill-[var(--vc-left-nav-panel-powered-by-wordmark-secondary)]" />
    </svg>
  );
}
