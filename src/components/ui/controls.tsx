import * as React from 'react';
import * as SwitchPrimitive from '@radix-ui/react-switch';
import { Input as UiSdkInput } from '@ui-sdk/react/input';
import { Switch as UiSdkSwitch, SwitchThumb as UiSdkSwitchThumb } from '@ui-sdk/react/switch';
import { Textarea as UiSdkTextarea } from '@ui-sdk/react/textarea';
import { useApp } from '../../context/AppContext';
import { cn } from '../../lib/utils';

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, value, onChange, ...props }, ref) => {
    const { uiEngine } = useApp();

    if (uiEngine === 'shadcn') {
      return (
        <input
          type={type}
          value={value}
          onChange={onChange}
          className={cn(
            'flex h-10 w-full rounded-md border border-input bg-background px-3.5 py-2 text-sm text-foreground shadow-xs placeholder:text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
            className
          )}
          ref={ref}
          {...props}
        />
      );
    }

    if (uiEngine === 'ui-sdk') {
      return (
        <UiSdkInput
          type={type}
          value={typeof value === 'string' || typeof value === 'number' ? String(value) : undefined}
          onValueChange={(nextValue) => {
            if (onChange) {
              const synthetic = {
                target: { value: nextValue },
                currentTarget: { value: nextValue },
              } as React.ChangeEvent<HTMLInputElement>;
              onChange(synthetic);
            }
          }}
          className={cn(
            'flex h-10 w-full rounded-lg border border-border bg-card px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
            className
          )}
          placeholder={props.placeholder}
          id={props.id}
          name={props.name}
          maxLength={props.maxLength}
          required={props.required}
          disabled={props.disabled}
          aria-label={props['aria-label']}
        />
      );
    }

    return (
      <input
        type={type}
        value={value}
        onChange={onChange}
        className={cn(
          'flex h-11 w-full rounded-xl border border-subtle-ink bg-[var(--surface-elevated)] px-4 py-2 text-sm text-primary-ink placeholder:text-muted-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, value, onChange, ...props }, ref) => {
  const { uiEngine } = useApp();

  if (uiEngine === 'shadcn') {
    return (
      <textarea
        value={value}
        onChange={onChange}
        className={cn(
          'flex min-h-[110px] w-full rounded-md border border-input bg-background px-3.5 py-2.5 text-sm text-foreground shadow-xs placeholder:text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }

  if (uiEngine === 'ui-sdk') {
    return (
      <UiSdkTextarea
        value={typeof value === 'string' || typeof value === 'number' ? String(value) : undefined}
        onValueChange={(nextValue) => {
          if (onChange) {
            const synthetic = {
              target: { value: nextValue },
              currentTarget: { value: nextValue },
            } as React.ChangeEvent<HTMLTextAreaElement>;
            onChange(synthetic);
          }
        }}
        className={cn(
          'flex min-h-[110px] w-full rounded-lg border border-border bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        placeholder={props.placeholder}
        id={props.id}
        name={props.name}
        maxLength={props.maxLength}
        required={props.required}
        disabled={props.disabled}
        aria-label={props['aria-label']}
      />
    );
  }

  return (
    <textarea
      value={value}
      onChange={onChange}
      className={cn(
        'flex min-h-[120px] w-full rounded-xl border border-subtle-ink bg-[var(--surface-elevated)] px-4 py-3 text-sm text-primary-ink placeholder:text-muted-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = 'Textarea';

export const Switch = React.forwardRef<
  React.ComponentRef<typeof SwitchPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>
>(({ className, checked, onCheckedChange, disabled, id, ...props }, ref) => {
  const { uiEngine } = useApp();

  if (uiEngine === 'shadcn') {
    return (
      <SwitchPrimitive.Root
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        id={id}
        className={cn(
          'group peer inline-flex h-5.5 w-10 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent bg-muted transition-colors duration-[200ms] ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=checked]:bg-primary disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        {...props}
        ref={ref}
      >
        <SwitchPrimitive.Thumb className="pointer-events-none block h-4 w-4 rounded-full bg-background shadow-sm ring-0 transition-transform duration-[200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-active:scale-x-110 data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0.5" />
      </SwitchPrimitive.Root>
    );
  }

  if (uiEngine === 'ui-sdk') {
    return (
      <UiSdkSwitch
        checked={checked}
        onCheckedChange={(next) => onCheckedChange?.(Boolean(next))}
        disabled={disabled}
        id={id}
        className={cn(
          'group inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border border-border bg-muted p-0.5 transition-colors duration-[200ms] ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[checked]:bg-foreground data-[checked]:border-foreground data-[disabled]:opacity-50',
          className
        )}
        aria-label={props['aria-label']}
      >
        <UiSdkSwitchThumb className="pointer-events-none block h-4.5 w-4.5 rounded-full bg-background shadow-xs transition-transform duration-[200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-active:scale-x-110 data-[checked]:translate-x-5" />
      </UiSdkSwitch>
    );
  }

  return (
    <SwitchPrimitive.Root
      checked={checked}
      onCheckedChange={onCheckedChange}
      disabled={disabled}
      id={id}
      className={cn(
        'group peer inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border border-subtle-ink bg-black/10 dark:bg-white/15 transition-colors duration-[200ms] ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] data-[state=checked]:bg-[var(--accent-primary)]',
        className
      )}
      {...props}
      ref={ref}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          'pointer-events-none block h-5 w-5 rounded-full bg-white shadow-sm ring-0 transition-transform duration-[200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-active:scale-x-110 data-[state=checked]:translate-x-6 data-[state=unchecked]:translate-x-1'
        )}
      />
    </SwitchPrimitive.Root>
  );
});
Switch.displayName = SwitchPrimitive.Root.displayName;
