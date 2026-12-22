import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from '@ui-sdk/react/segmented-control';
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
 * Floating segmented control bar that adapts across all 4 surface architectures
 * AND switches live between Original Crystal (Motion), shadcn/ui New York, and
 * Vercel @ui-sdk/react SegmentedControl primitives.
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
  const { surfaceTheme, uiEngine } = useApp();
  const archMotion = getArchitectureMotion(surfaceTheme);
  const isLiquid = surfaceTheme === 'liquid-glass';
  const isM3 = surfaceTheme === 'm3-expressive';
  const isCrystal = surfaceTheme === 'expressive-crystal';

  if (uiEngine === 'ui-sdk') {
    return (
      <SegmentedControl<T>
        value={value}
        onValueChange={(next) => {
          if (next) onChange(next);
        }}
        aria-label={ariaLabel}
        className={cn(
          'relative inline-flex max-w-full flex-nowrap items-center gap-0.5 overflow-x-auto overflow-y-hidden no-scrollbar rounded-lg border border-border bg-card p-1',
          className
        )}
      >
        <SegmentedControlIndicator className="ui-sdk-seg-indicator pointer-events-none rounded-md bg-foreground transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]" />
        {items.map((item) => {
          const active = item.id === value;
          return (
            <SegmentedControlItem
              key={item.id}
              value={item.id}
              className={cn(
                'relative z-10 px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 rounded-md transition-all duration-[180ms] ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] cursor-pointer',
                active
                  ? 'text-background'
                  : 'text-secondary-ink hover:text-foreground'
              )}
            >
              {item.label}
            </SegmentedControlItem>
          );
        })}
      </SegmentedControl>
    );
  }

  if (uiEngine === 'shadcn') {
    return (
      <div
        className={cn(
          'inline-flex max-w-full overflow-hidden rounded-lg bg-muted p-1 border border-border',
          className
        )}
      >
        <div
          role="tablist"
          aria-label={ariaLabel}
          className="flex flex-nowrap items-center gap-1 overflow-x-auto overflow-y-hidden no-scrollbar"
        >
          {items.map((item) => {
            const active = item.id === value;
            return (
              <button
                key={item.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => onChange(item.id)}
                className={cn(
                  'relative px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 rounded-md transition-all duration-[180ms] ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] cursor-pointer',
                  active
                    ? 'bg-background text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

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
          const itemRadius =
            isLiquid || isCrystal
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
