import cube from '../assets/vantagecube-cube.svg';
import wordmark from '../assets/vantagecube-wordmark.svg';

/*
 * Specimen artwork for the Logo Container.
 *
 * VantageCubeLogo is the real wordmark, drawn from the two vector layers exported from Figma
 * (`faces` and `Union` in the "vantagecube logo" asset) and placed exactly where Figma places them.
 * Its colors are part of the file and never change with the theme.
 *
 * The other two marks are neutral placeholders drawn for this manual, not customer artwork:
 * a wide 3.78:1 "customer" logo and a 1:1 square mark (Figma's TEST ONLY mark, which is not an
 * approved asset). They use primitive color variables, which have a single mode, so like a real
 * logo they do not change with the theme.
 */

/** 198.99 x 31.11 px at its intrinsic size; ratio 6.40:1. */
export function VantageCubeLogo() {
  return (
    <span data-vc-part="vantagecube-logo" className="relative block aspect-[198.991/31.109] h-full">
      {/* Each layer sits in a box placed by percentage insets (as in Figma); the image fills that box. */}
      <span data-layer="cube" className="absolute block inset-[0_87.97%_0_0]">
        <img alt="" src={cube} className="absolute block max-w-none inset-0 size-full" />
      </span>
      <span data-layer="wordmark" className="absolute block inset-[17.17%_0_2.56%_15.62%]">
        <img alt="" src={wordmark} className="absolute block max-w-none inset-0 size-full" />
      </span>
    </span>
  );
}

/** Placeholder customer logo, ratio 3.78:1 (about 121 x 32). */
export function SampleCustomerLogo() {
  return (
    <svg aria-hidden viewBox="0 0 121 32" className="block h-full w-auto" fill="none">
      <rect width="32" height="32" rx="6" fill="var(--vc-color-teal-600)" />
      <circle cx="16" cy="16" r="6" fill="var(--vc-color-white)" />
      <rect x="42" y="6" width="79" height="8" rx="4" fill="var(--vc-color-teal-800)" />
      <rect x="42" y="20" width="52" height="6" rx="3" fill="var(--vc-color-teal-500)" />
    </svg>
  );
}

/** Placeholder square mark, ratio 1:1. Stands in for the compact mark that does not exist yet. */
export function SquareMark() {
  return (
    <svg aria-hidden viewBox="0 0 32 32" className="block h-full w-auto" fill="none">
      <rect width="32" height="32" rx="6" fill="var(--vc-color-violet-600)" />
      <path d="M8 22V10l8 8 8-8v12" stroke="var(--vc-color-white)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
