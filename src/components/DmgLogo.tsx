import { cn } from '../lib/utils';

interface DmgLogoProps {
  className?: string;
}

/**
 * Geometric monochrome DMG architectural monogram.
 * Designed with clean uniform ribbon strokes and razor-cut terminal notches
 * so D, M, and G read crisply at navigation scale while inheriting `currentColor`.
 */
export function DmgLogo({ className }: DmgLogoProps) {
  return (
    <svg
      viewBox="0 0 92 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn('h-7 w-auto shrink-0', className)}
    >
      {/* D: precision vertical spine + architectural D-loop with subtle top-left bevel */}
      <path
        d="M5 7.5V24.5H13.5C18.9 24.5 22.8 20.9 22.8 16C22.8 11.1 18.9 7.5 13.5 7.5H7.2"
        stroke="currentColor"
        strokeWidth="3.1"
        strokeLinecap="square"
        strokeLinejoin="round"
      />
      <path
        d="M5 13.5H11"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="square"
      />

      {/* M: sharp geometric twin peaks with open base resonance */}
      <path
        d="M31.5 24.5V7.5L43 19.8L54.5 7.5V24.5"
        stroke="currentColor"
        strokeWidth="3.1"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />

      {/* G: calibrated circular arc with crisp architectural spur */}
      <path
        d="M83.2 10.6C81.2 8.5 78.2 7.3 74.6 7.3C68.6 7.3 64 11.1 64 16C64 20.9 68.6 24.7 74.6 24.7C79.8 24.7 83.8 21.8 84.3 17.5V16H74.8"
        stroke="currentColor"
        strokeWidth="3.1"
        strokeLinecap="square"
        strokeLinejoin="round"
      />

      {/* Subtle architectural terminal accent */}
      <rect x="85.8" y="22.1" width="2.8" height="2.8" rx="0.6" fill="currentColor" />
    </svg>
  );
}
