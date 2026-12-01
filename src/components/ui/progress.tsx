import { cn } from '@/lib/utils';
import * as ProgressPrimitive from '@rn-primitives/progress';
import * as React from 'react';
import { View } from 'react-native';

function Progress({
  className,
  value,
  indicatorClassName,
  ...props
}: ProgressPrimitive.RootProps &
  React.RefAttributes<ProgressPrimitive.RootRef> & {
    indicatorClassName?: string;
  }) {
  return (
    <ProgressPrimitive.Root
      className={cn('bg-primary/20 relative h-2 w-full overflow-hidden rounded-full', className)}
      {...props}
    >
      <Indicator value={value} className={indicatorClassName} />
    </ProgressPrimitive.Root>
  );
}

export { Progress };

function Indicator({ value, className }: { value: number | undefined | null; className?: string }) {
  const clamped = Math.max(0, Math.min(100, value ?? 0));
  return (
    <ProgressPrimitive.Indicator asChild>
      <View
        className={cn('bg-primary h-full rounded-full', className)}
        style={{ width: `${clamped}%` }}
      />
    </ProgressPrimitive.Indicator>
  );
}
