import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

interface CrystalIconTileProps {
  children: ReactNode;
  tone?: 'teal' | 'coral';
  size?: 'sm' | 'md';
  className?: string;
}

/**
 * AetherFiles-inspired frosted crystal squircle icon container that adapts
 * cleanly across Frosted Glass, Liquid Glass, and Material 3 Expressive.
 */
export function CrystalIconTile({
  children,
  tone = 'teal',
  size = 'md',
  className,
}: CrystalIconTileProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'crystal-icon-tile inline-flex shrink-0 items-center justify-center transition-all duration-[240ms] ease-[cubic-bezier(0.16,1,0.3,1)]',
        size === 'sm' ? 'h-8 w-8' : 'h-10 w-10',
        tone === 'coral' && 'crystal-icon-tile-coral',
        className
      )}
    >
      {children}
    </span>
  );
}
