import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import {
  Dialog as UiSdkDialog,
  DialogBackdrop as UiSdkDialogBackdrop,
  DialogClose as UiSdkDialogClose,
  DialogContent as UiSdkDialogContent,
  DialogDescription as UiSdkDialogDescription,
  DialogTitle as UiSdkDialogTitle,
  DialogViewport as UiSdkDialogViewport,
} from '@ui-sdk/react/dialog';
import { X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { cn } from '../../lib/utils';

export function Dialog({
  open,
  onOpenChange,
  children,
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}) {
  const { uiEngine } = useApp();

  if (uiEngine === 'ui-sdk') {
    return (
      <UiSdkDialog open={open} onOpenChange={(next) => onOpenChange?.(Boolean(next))}>
        {children}
      </UiSdkDialog>
    );
  }

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      {children}
    </DialogPrimitive.Root>
  );
}

export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogPortal = DialogPrimitive.Portal;
export const DialogClose = DialogPrimitive.Close;

export const DialogOverlay = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      'print-hide fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-sm transition-opacity duration-[220ms] ease-[cubic-bezier(0.16,1,0.3,1)]',
      className
    )}
    {...props}
  />
));
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName;

export const DialogContent = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({ className, children, ...props }, ref) => {
  const { uiEngine } = useApp();

  if (uiEngine === 'ui-sdk') {
    return (
      <>
        <UiSdkDialogBackdrop className="print-hide fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px]" />
        <UiSdkDialogViewport className="fixed inset-0 z-50 flex items-center justify-center p-4 print:static print:block print:p-0">
          <UiSdkDialogContent
            className={cn(
              'relative w-full max-w-2xl rounded-xl border border-border bg-card text-foreground shadow-2xl flex flex-col max-h-[88vh] overflow-hidden p-0 focus:outline-none print:max-h-none print:overflow-visible print:border-0 print:shadow-none print:rounded-none',
              className
            )}
          >
            <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain p-6 sm:p-8 print:overflow-visible print:p-0">
              {children}
            </div>
            <UiSdkDialogClose
              className="print-hide absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-secondary-ink hover:text-foreground transition-colors cursor-pointer"
              aria-label="Close dialog"
            >
              <X className="h-4 w-4" />
            </UiSdkDialogClose>
          </UiSdkDialogContent>
        </UiSdkDialogViewport>
      </>
    );
  }

  if (uiEngine === 'shadcn') {
    return (
      <DialogPortal>
        <DialogOverlay className="bg-black/60 backdrop-blur-[1px] data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          ref={ref}
          className={cn(
            'fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-lg border border-border bg-card text-card-foreground shadow-xl flex flex-col max-h-[88vh] overflow-hidden p-0 focus:outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 print:static print:translate-x-0 print:translate-y-0 print:max-h-none print:w-full print:overflow-visible print:border-0 print:shadow-none print:rounded-none',
            className
          )}
          {...props}
        >
          <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain p-6 sm:p-8 print:overflow-visible print:p-0">
            {children}
          </div>
          <DialogPrimitive.Close
            className="print-hide absolute right-4 top-4 z-10 inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-background text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPortal>
    );
  }

  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        ref={ref}
        className={cn(
          'fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 surface-panel flex flex-col max-h-[88vh] overflow-hidden p-0 focus:outline-none transition-all duration-[240ms] ease-[cubic-bezier(0.16,1,0.3,1)] print:static print:translate-x-0 print:translate-y-0 print:max-h-none print:w-full print:overflow-visible print:border-0 print:shadow-none print:rounded-none',
          className
        )}
        {...props}
      >
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain p-6 sm:p-8 print:overflow-visible print:p-0">
          {children}
        </div>
        <DialogPrimitive.Close
          className="print-hide absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full surface-control-layer text-secondary-ink hover:text-primary-ink transition-colors cursor-pointer"
          aria-label="Close dialog"
        >
          <X className="h-4 w-4" />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPortal>
  );
});
DialogContent.displayName = DialogPrimitive.Content.displayName;

export const DialogHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('flex flex-col space-y-1.5 text-left pr-10', className)} {...props} />
);

export const DialogTitle = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => {
  const { uiEngine } = useApp();

  if (uiEngine === 'ui-sdk') {
    return (
      <UiSdkDialogTitle
        className={cn('font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground', className)}
      >
        {props.children}
      </UiSdkDialogTitle>
    );
  }

  return (
    <DialogPrimitive.Title
      ref={ref}
      className={cn('font-display text-xl sm:text-2xl font-bold tracking-tight text-primary-ink', className)}
      {...props}
    />
  );
});
DialogTitle.displayName = DialogPrimitive.Title.displayName;

export const DialogDescription = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => {
  const { uiEngine } = useApp();

  if (uiEngine === 'ui-sdk') {
    return (
      <UiSdkDialogDescription className={cn('text-sm text-secondary-ink leading-relaxed', className)}>
        {props.children}
      </UiSdkDialogDescription>
    );
  }

  return (
    <DialogPrimitive.Description
      ref={ref}
      className={cn('text-sm text-secondary-ink leading-relaxed', className)}
      {...props}
    />
  );
});
DialogDescription.displayName = DialogPrimitive.Description.displayName;
