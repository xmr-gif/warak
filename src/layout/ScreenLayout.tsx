import * as React from 'react';
import { View } from 'react-native';
import { cn } from '@/lib/utils';
import { HeaderSkeleton } from './HeaderSkeleton';
import { SectionSkeleton } from './SectionSkeleton';
import { NavbarSkeleton } from './NavbarSkeleton';

export interface ScreenLayoutProps {
  className?: string;
  header?: React.ReactNode;
  children?: React.ReactNode;
  navbar?: React.ReactNode;
}

/**
 * Full-screen layout skeleton with color-coded Header, Section, and Navbar slots.
 */
export function ScreenLayout({
  className,
  header,
  children,
  navbar,
}: ScreenLayoutProps) {
  return (
    <View className={cn('flex-1 bg-background', className)}>
      {header ?? <HeaderSkeleton />}
      <View className="flex-1">{children ?? <SectionSkeleton />}</View>
      {navbar ?? <NavbarSkeleton />}
    </View>
  );
}
