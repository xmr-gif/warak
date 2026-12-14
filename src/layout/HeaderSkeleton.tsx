import * as React from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

export interface HeaderSkeletonProps {
  className?: string;
}

export function HeaderSkeleton({ className }: HeaderSkeletonProps) {
  return (
    <View
      className={cn(
        'w-full bg-sky-500/20 border-b-2 border-sky-500 px-4 pt-12 pb-4',
        className
      )}
    >
      <View className="flex-row items-center justify-between">
        {/* Left: Avatar / Back button placeholder */}
        <View className="flex-row items-center gap-3">
          <View className="h-10 w-10 rounded-full bg-sky-400/60 border border-sky-300" />
          <View className="gap-1.5">
            <View className="h-4 w-28 rounded-md bg-sky-400/60" />
            <View className="h-3 w-20 rounded-md bg-sky-300/40" />
          </View>
        </View>

        {/* Center/Right label + action buttons */}
        <View className="flex-row items-center gap-2">
          <Text className="text-xs font-bold uppercase tracking-wider text-sky-300 mr-2">
            Header
          </Text>
          <View className="h-9 w-9 rounded-xl bg-sky-400/60 border border-sky-300" />
          <View className="h-9 w-9 rounded-xl bg-sky-400/60 border border-sky-300" />
        </View>
      </View>
    </View>
  );
}
