import * as React from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

export interface NavbarSkeletonProps {
  className?: string;
}

export function NavbarSkeleton({ className }: NavbarSkeletonProps) {
  return (
    <View
      className={cn(
        'w-full bg-rose-500/20 border-t-2 border-rose-500 px-4 pt-3 pb-7',
        className
      )}
    >
      <Text className="text-[10px] font-bold uppercase tracking-wider text-rose-300 text-center mb-2">
        Navbar
      </Text>
      <View className="flex-row items-center justify-around">
        {[0, 1, 2, 3].map((tab) => (
          <View key={tab} className="items-center gap-1.5">
            <View
              className={cn(
                'h-7 w-7 rounded-lg border',
                tab === 0
                  ? 'bg-rose-400/80 border-rose-200'
                  : 'bg-rose-400/40 border-rose-400/50'
              )}
            />
            <View
              className={cn(
                'h-2.5 w-10 rounded-full',
                tab === 0 ? 'bg-rose-300/80' : 'bg-rose-300/40'
              )}
            />
          </View>
        ))}
      </View>
    </View>
  );
}
