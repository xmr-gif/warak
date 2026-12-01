import { cn } from '@/lib/utils';
import * as SwitchPrimitive from '@rn-primitives/switch';
import * as React from 'react';
import { Platform } from 'react-native';

function Switch({
  className,
  ...props
}: SwitchPrimitive.RootProps & React.RefAttributes<SwitchPrimitive.RootRef>) {
  return (
    <SwitchPrimitive.Root
      className={cn(
        'flex h-[24px] w-[42px] shrink-0 flex-row items-center rounded-full border border-transparent p-0.5 shadow-sm transition-all',
        Platform.select({
          web: 'focus-visible:border-ring focus-visible:ring-ring/50 peer inline-flex outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed',
        }),
        props.checked ? 'bg-primary' : 'bg-[rgba(255,255,255,0.12)]',
        props.disabled && 'opacity-50',
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          'size-5 rounded-full transition-transform',
          props.checked
            ? 'translate-x-[18px] bg-[#1A1033]'
            : 'translate-x-0 bg-[#8F8BA8]'
        )}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
