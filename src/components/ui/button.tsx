import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { Button as UiSdkButton } from '@ui-sdk/react/button';
import { cva, type VariantProps } from 'class-variance-authority';
import { useApp } from '../../context/AppContext';
import { cn } from '../../lib/utils';

const customButtonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 text-sm font-semibold transition-all duration-[220ms] ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.97] cursor-pointer',
  {
    variants: {
      variant: {
        crystal: 'crystal-cta rounded-full',
        secondary:
          'border border-subtle-ink bg-[var(--surface-elevated)] text-primary-ink hover:bg-accent-soft rounded-full',
        outline:
          'border border-subtle-ink bg-transparent text-primary-ink hover:bg-accent-soft rounded-full',
        ghost:
          'bg-transparent text-secondary-ink hover:text-primary-ink hover:bg-accent-soft rounded-xl',
        destructive: 'bg-rose-600 text-white hover:bg-rose-700 rounded-full',
      },
      size: {
        default: 'h-10 px-5 py-2',
        sm: 'h-9 px-4 text-xs',
        lg: 'h-11 px-6 text-sm',
        icon: 'h-10 w-10 rounded-full',
      },
    },
    defaultVariants: {
      variant: 'crystal',
      size: 'default',
    },
  }
);

const shadcnButtonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-md text-sm font-medium shadow-xs transition-all duration-[180ms] ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
  {
    variants: {
      variant: {
        crystal: 'bg-primary text-primary-foreground hover:opacity-90 border border-transparent',
        secondary: 'bg-secondary text-secondary-foreground border border-border hover:opacity-90',
        outline: 'border border-border bg-background text-foreground hover:bg-accent hover:text-accent-foreground',
        ghost: 'shadow-none bg-transparent text-muted-foreground hover:bg-accent hover:text-accent-foreground',
        destructive: 'bg-rose-600 text-white hover:bg-rose-700',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-8.5 px-3 text-xs',
        lg: 'h-11 px-6 text-sm',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'crystal',
      size: 'default',
    },
  }
);

const uiSdkButtonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-lg text-sm font-medium transition-all duration-[180ms] ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[pending]:opacity-75 active:scale-[0.97] cursor-pointer',
  {
    variants: {
      variant: {
        crystal:
          'bg-foreground text-background hover:opacity-90 border border-foreground shadow-xs',
        secondary:
          'border border-border bg-card text-foreground hover:bg-accent',
        outline:
          'border border-border bg-transparent text-foreground hover:bg-accent',
        ghost:
          'bg-transparent text-secondary-ink hover:text-foreground hover:bg-accent',
        destructive: 'bg-rose-600 text-white hover:bg-rose-700 border border-rose-700',
      },
      size: {
        default: 'h-9.5 px-4 py-2',
        sm: 'h-8 px-3 text-xs',
        lg: 'h-10.5 px-5 text-sm',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'crystal',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof customButtonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, onClick, type = 'button', ...props }, ref) => {
    const { uiEngine } = useApp();

    if (uiEngine === 'shadcn') {
      const Comp = asChild ? Slot : 'button';
      return (
        <Comp
          type={asChild ? undefined : type}
          onClick={onClick}
          className={cn(shadcnButtonVariants({ variant, size, className }))}
          ref={ref}
          {...props}
        />
      );
    }

    if (uiEngine === 'ui-sdk' && !asChild) {
      return (
        <UiSdkButton
          type={type}
          disabled={props.disabled}
          className={cn(uiSdkButtonVariants({ variant, size, className }))}
          onClick={(e) => {
            onClick?.(e as unknown as React.MouseEvent<HTMLButtonElement>);
          }}
          aria-label={props['aria-label']}
          title={props.title}
          id={props.id}
          name={props.name}
          value={props.value}
        >
          {props.children}
        </UiSdkButton>
      );
    }

    if (uiEngine === 'ui-sdk' && asChild) {
      return (
        <Slot
          className={cn(uiSdkButtonVariants({ variant, size, className }))}
          ref={ref}
          {...props}
        />
      );
    }

    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        type={asChild ? undefined : type}
        onClick={onClick}
        className={cn(customButtonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
