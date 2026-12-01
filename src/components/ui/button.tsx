import { TextClassContext } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { ActivityIndicator, Platform, Pressable } from 'react-native';

const buttonVariants = cva(
  cn(
    'group shrink-0 flex-row items-center justify-center gap-2 shadow-none',
    Platform.select({
      web: "focus-visible:border-ring focus-visible:ring-ring/50 outline-none transition-all focus-visible:ring-[3px] disabled:pointer-events-none [&_svg:not([class*='size-'])]:size-5 [&_svg]:pointer-events-none [&_svg]:shrink-0",
    })
  ),
  {
    variants: {
      variant: {
        default: 'bg-primary active:bg-[#BBA7FF] shadow-sm',
        secondary:
          'bg-[rgba(255,255,255,0.07)] border border-[rgba(255,255,255,0.14)] active:bg-[rgba(255,255,255,0.12)]',
        outline:
          'border border-primary bg-transparent active:bg-primary/10',
        surface:
          'bg-card border border-border active:bg-[rgba(255,255,255,0.08)]',
        ghost: 'bg-transparent active:bg-[rgba(255,255,255,0.06)]',
        destructive: 'bg-destructive active:bg-destructive/90',
        link: 'bg-transparent',
      },
      size: {
        default: 'h-14 px-6 rounded-[18px]',
        sm: 'h-10 px-4 rounded-[14px] gap-1.5',
        md: 'h-11 px-4.5 rounded-[14px] gap-2',
        lg: 'h-14 px-8 rounded-[18px]',
        icon: 'h-11 w-11 rounded-full items-center justify-center',
        pill: 'h-11 px-5 rounded-full gap-1.5',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

const buttonTextVariants = cva(
  cn(
    'text-base font-semibold',
    Platform.select({ web: 'pointer-events-none transition-colors' })
  ),
  {
    variants: {
      variant: {
        default: 'text-primary-foreground',
        secondary: 'text-foreground',
        outline: 'text-primary',
        surface: 'text-foreground',
        ghost: 'text-foreground',
        destructive: 'text-primary-foreground',
        link: 'text-primary underline',
      },
      size: {
        default: 'text-[16px]',
        sm: 'text-[14px]',
        md: 'text-[14px]',
        lg: 'text-[16px]',
        icon: 'text-[15px]',
        pill: 'text-[13px]',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

type ButtonProps = React.ComponentProps<typeof Pressable> &
  React.RefAttributes<typeof Pressable> &
  VariantProps<typeof buttonVariants> & {
    loading?: boolean;
  };

function Button({ className, variant, size, loading, disabled, children, ...props }: ButtonProps) {
  const isDisabled = Boolean(disabled || loading);
  const spinnerColor = variant === 'default' || variant === 'destructive' ? '#1A1033' : '#F4F2FB';

  return (
    <TextClassContext.Provider value={buttonTextVariants({ variant, size })}>
      <Pressable
        className={cn(isDisabled && 'opacity-50', buttonVariants({ variant, size }), className)}
        role="button"
        disabled={isDisabled}
        accessibilityState={{ disabled: isDisabled, busy: Boolean(loading) }}
        {...props}
      >
        {loading ? <ActivityIndicator color={spinnerColor} /> : children}
      </Pressable>
    </TextClassContext.Provider>
  );
}

export { Button, buttonTextVariants, buttonVariants };
export type { ButtonProps };
