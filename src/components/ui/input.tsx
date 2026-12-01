import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { Platform, TextInput, type TextInputProps } from 'react-native';

const inputVariants = cva(
  cn(
    'text-foreground flex h-14 w-full min-w-0 flex-row items-center rounded-[18px] border px-4 py-1 text-[15px] leading-5',
    Platform.select({
      web: 'placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]',
      native: 'placeholder:text-[#8F8BA8]',
    })
  ),
  {
    variants: {
      variant: {
        default: 'border-input bg-card',
        error: 'border-destructive bg-card',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

type InputProps = TextInputProps & VariantProps<typeof inputVariants>;

function Input({ className, variant, ...props }: InputProps) {
  return (
    <TextInput
      placeholderTextColor="#8F8BA8"
      selectionColor="#C9B8FF"
      cursorColor="#C9B8FF"
      keyboardAppearance="dark"
      className={cn(
        inputVariants({ variant }),
        props.editable === false && 'opacity-50',
        className
      )}
      {...props}
    />
  );
}

export { Input, inputVariants };
export type { InputProps };
