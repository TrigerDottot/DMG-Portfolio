import * as React from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import {
  Tabs as UiSdkTabs,
  TabsList as UiSdkTabsList,
  TabsPanel as UiSdkTabsPanel,
  TabsTab as UiSdkTabsTab,
} from '@ui-sdk/react/tabs';
import { useApp } from '../../context/AppContext';
import { cn } from '../../lib/utils';

export function Tabs({
  defaultValue,
  value,
  onValueChange,
  className,
  children,
}: React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root>) {
  const { uiEngine } = useApp();

  if (uiEngine === 'ui-sdk') {
    return (
      <UiSdkTabs
        defaultValue={defaultValue}
        value={value}
        onValueChange={(next) => {
          if (next) onValueChange?.(next);
        }}
        className={className}
      >
        {children}
      </UiSdkTabs>
    );
  }

  return (
    <TabsPrimitive.Root
      defaultValue={defaultValue}
      value={value}
      onValueChange={onValueChange}
      className={className}
    >
      {children}
    </TabsPrimitive.Root>
  );
}

export const TabsList = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => {
  const { uiEngine } = useApp();

  if (uiEngine === 'shadcn') {
    return (
      <TabsPrimitive.List
        ref={ref}
        className={cn(
          'inline-flex flex-wrap items-center gap-1 rounded-lg bg-muted p-1 text-muted-foreground',
          className
        )}
        {...props}
      />
    );
  }

  if (uiEngine === 'ui-sdk') {
    return (
      <UiSdkTabsList
        className={cn(
          'inline-flex flex-wrap items-center gap-1 rounded-lg border border-border bg-card p-1',
          className
        )}
      >
        {props.children}
      </UiSdkTabsList>
    );
  }

  return (
    <TabsPrimitive.List
      ref={ref}
      className={cn(
        'inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl surface-control-layer',
        className
      )}
      {...props}
    />
  );
});
TabsList.displayName = TabsPrimitive.List.displayName;

export const TabsTrigger = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, value, children, ...props }, ref) => {
  const { uiEngine } = useApp();

  if (uiEngine === 'shadcn') {
    return (
      <TabsPrimitive.Trigger
        ref={ref}
        value={value}
        className={cn(
          'inline-flex items-center justify-center whitespace-nowrap shrink-0 rounded-md px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-all duration-[180ms] ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-xs cursor-pointer',
          className
        )}
        {...props}
      >
        {children}
      </TabsPrimitive.Trigger>
    );
  }

  if (uiEngine === 'ui-sdk') {
    return (
      <UiSdkTabsTab
        value={value}
        className={cn(
          'inline-flex items-center justify-center whitespace-nowrap shrink-0 rounded-md px-3.5 py-1.5 text-xs sm:text-sm font-medium text-secondary-ink transition-all duration-[180ms] ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] hover:text-foreground data-[selected]:bg-foreground data-[selected]:text-background data-[active]:bg-foreground data-[active]:text-background cursor-pointer',
          className
        )}
      >
        {children}
      </UiSdkTabsTab>
    );
  }

  return (
    <TabsPrimitive.Trigger
      ref={ref}
      value={value}
      className={cn(
        'inline-flex items-center justify-center whitespace-nowrap shrink-0 rounded-xl px-4 py-2 text-xs sm:text-sm font-medium text-secondary-ink transition-all duration-[180ms] ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] hover:text-primary-ink data-[state=active]:crystal-cta cursor-pointer',
        className
      )}
      {...props}
    >
      {children}
    </TabsPrimitive.Trigger>
  );
});
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

export const TabsContent = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, value, children, ...props }, ref) => {
  const { uiEngine } = useApp();

  if (uiEngine === 'ui-sdk') {
    return (
      <UiSdkTabsPanel value={value} className={cn('tab-panel-motion mt-6 focus-visible:outline-none', className)}>
        {children}
      </UiSdkTabsPanel>
    );
  }

  return (
    <TabsPrimitive.Content
      ref={ref}
      value={value}
      className={cn('tab-panel-motion mt-6 focus-visible:outline-none', className)}
      {...props}
    >
      {children}
    </TabsPrimitive.Content>
  );
});
TabsContent.displayName = TabsPrimitive.Content.displayName;
