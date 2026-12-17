import { motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { getArchitectureMotion } from '../../lib/themeMotion';
import { cn } from '../../lib/utils';

export interface SegmentedTabItem<T extends string> {
  id: T;
  label: string;
}

interface GlassSegmentedTabsProps<T extends string> {
  items: SegmentedTabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  ariaLabel: string;
  embedded?: boolean;
  className?: string;
}

/**
 * Floating segmented control bar that morphs into a curved Liquid Glass
 * capsule track with an animated optical droplet indicator when Liquid Glass
 * is active, while keeping theme-native styling across the other architectures.
 */
export function GlassSegmentedTabs<T extends string>({
  items,
  value,
  onChange,
  layoutId,
  ariaLabel,
  embedded = false,
  className,
}: GlassSegmentedTabsProps<T>) {
  const { surfaceTheme } = useApp();
  const archMotion = getArchitectureMotion(surfaceTheme);
  const isLiquid = surfaceTheme === 'liquid-glass';
  const isM3 = surfaceTheme === 'm3-expressive';
  const isCrystal = surfaceTheme === 'expressive-crystal';

  return (
    <div
      className={cn(
        'inline-flex max-w-full overflow-hidden transition-all duration-[240ms] ease-[cubic-bezier(0.16,1,0.3,1)]',
        embedded
          ? 'p-0'
          : isLiquid
            ? 'p-1.5 rounded-full surface-control-layer liquid-lens-capsule'
            : isCrystal
              ? 'p-1.5 rounded-full surface-control-layer'
              : isM3
                ? 'p-1.5 rounded-3xl surface-control-layer'
                : 'p-1.5 rounded-2xl surface-control-layer',
        className
      )}
    >
      <div
        role="tablist"
        aria-label={ariaLabel}
        className={cn(
          'flex flex-nowrap items-center gap-1 overflow-x-auto overflow-y-hidden no-scrollbar',
          isLiquid || isCrystal ? 'rounded-full' : isM3 ? 'rounded-[1.125rem]' : 'rounded-xl'
        )}
      >
        {items.map((item) => {
          const active = item.id === value;
          const itemRadius = isLiquid || isCrystal
            ? 'rounded-full'
            : isM3
              ? active
                ? 'rounded-full'
                : 'rounded-2xl'
              : 'rounded-xl';

          return (
            <button
              key={item.id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => onChange(item.id)}
              className={cn(
                'relative z-10 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-[220ms] ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] cursor-pointer',
                itemRadius,
                isM3 && active ? 'px-4' : 'px-3.5',
                isM3 && !active && 'bg-[var(--surface-elevated)]/75',
                active
                  ? isLiquid
                    ? 'text-primary-ink'
                    : 'text-[var(--accent-primary-fg)]'
                  : 'text-secondary-ink hover:text-primary-ink'
              )}
            >
              {active && (
                <motion.span
                  layoutId={layoutId}
                  transition={archMotion.navIndicatorTransition}
                  className={cn(
                    'absolute inset-0 -z-10',
                    itemRadius,
                    isLiquid ? 'liquid-droplet-pill' : 'crystal-cta'
                  )}
                />
              )}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
