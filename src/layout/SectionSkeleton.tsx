import * as React from 'react';
import { ScrollView, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

export interface SectionSkeletonProps {
  className?: string;
}

export function SectionSkeleton({ className }: SectionSkeletonProps) {
  return (
    <ScrollView
      className={cn('flex-1 bg-emerald-500/10', className)}
      contentContainerClassName="p-4 gap-4"
      showsVerticalScrollIndicator={false}
    >
      {/* Section Banner */}
      <View className="rounded-2xl bg-emerald-500/20 border-2 border-dashed border-emerald-500 p-4 gap-3">
        <View className="flex-row items-center justify-between">
          <Text className="text-xs font-bold uppercase tracking-wider text-emerald-300">
            Section — Hero
          </Text>
          <View className="h-5 w-16 rounded-full bg-emerald-400/50" />
        </View>
        <View className="h-24 w-full rounded-xl bg-emerald-400/40 border border-emerald-400/50" />
        <View className="flex-row gap-2">
          <View className="h-4 flex-1 rounded-md bg-emerald-400/50" />
          <View className="h-4 w-20 rounded-md bg-emerald-300/40" />
        </View>
      </View>

      {/* Section Cards Row */}
      <View className="rounded-2xl bg-amber-500/15 border-2 border-dashed border-amber-500 p-4 gap-3">
        <Text className="text-xs font-bold uppercase tracking-wider text-amber-300">
          Section — Cards
        </Text>
        <View className="flex-row gap-3">
          <View className="flex-1 h-28 rounded-xl bg-amber-400/40 border border-amber-400/50 p-3 justify-between">
            <View className="h-4 w-3/4 rounded-md bg-amber-300/60" />
            <View className="h-3 w-1/2 rounded-md bg-amber-300/40" />
          </View>
          <View className="flex-1 h-28 rounded-xl bg-amber-400/40 border border-amber-400/50 p-3 justify-between">
            <View className="h-4 w-3/4 rounded-md bg-amber-300/60" />
            <View className="h-3 w-1/2 rounded-md bg-amber-300/40" />
          </View>
        </View>
      </View>

      {/* Section List */}
      <View className="rounded-2xl bg-violet-500/15 border-2 border-dashed border-violet-500 p-4 gap-3">
        <Text className="text-xs font-bold uppercase tracking-wider text-violet-300">
          Section — List
        </Text>
        {[0, 1, 2].map((item) => (
          <View
            key={item}
            className="flex-row items-center gap-3 rounded-xl bg-violet-400/30 border border-violet-400/40 p-3"
          >
            <View className="h-10 w-10 rounded-lg bg-violet-400/60" />
            <View className="flex-1 gap-1.5">
              <View className="h-3.5 w-2/3 rounded-md bg-violet-300/60" />
              <View className="h-3 w-1/3 rounded-md bg-violet-300/40" />
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
