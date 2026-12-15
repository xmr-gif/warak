import { Pressable, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Bell, House, MessageCircle, Plus, Users } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { IconComponent } from '@/components/button';
import { Glass } from '@/components/glass';
import { Text } from '@/components/text';
import { useClubs } from '@/data/clubs-store';
import { initialNotifications } from '@/data/mock';
import { useAppTheme } from '@/data/theme-store';
import { colors, shadows } from '@/theme';
import type { TabParamList } from './types';

const tabs: Record<keyof TabParamList, { label: string; icon: IconComponent }> = {
  Accueil: { label: 'Accueil', icon: House },
  Messages: { label: 'Messages', icon: MessageCircle },
  Clubs: { label: 'Clubs', icon: Users },
  Notifications: { label: 'Activité', icon: Bell },
};

/** Espace à réserver en bas des écrans à onglets (la barre flotte au-dessus du contenu). */
export function useTabBarSpace() {
  const insets = useSafeAreaInsets();
  return 68 + Math.max(insets.bottom, 12) + 16;
}

/** « Barre d'onglets · 92 avec zone sûre » : 4 onglets et le bouton « + » au centre. */
export function TabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { palette } = useAppTheme();
  const { allClubs, memberships, unreadOf } = useClubs();
  const messagesUnread = memberships.some((id) => allClubs[id] && unreadOf(id, allClubs[id].unread) > 0);
  const hasUnreadNotifs = initialNotifications.some((n) => n.unread);

  const renderTab = (index: number) => {
    const route = state.routes[index];
    const { label, icon: Icon } = tabs[route.name as keyof TabParamList];
    const focused = state.index === index;
    const color = focused ? palette.lavender : palette.ink3;
    const onPress = () => {
      const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
      if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
    };
    return (
      <Pressable
        key={route.key}
        accessibilityRole="tab"
        accessibilityState={{ selected: focused }}
        accessibilityLabel={label}
        onPress={onPress}
        style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.7 : 1 })}
      >
        <View
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            gap: 3,
            height: 54,
            borderRadius: 27,
            backgroundColor: focused ? palette.tabActivePill : 'transparent',
          }}
        >
          <View>
            <Icon size={24} color={color} strokeWidth={1.9} />
            {(route.name === 'Messages' && messagesUnread) || (route.name === 'Notifications' && hasUnreadNotifs) ? (
              <View
                style={{
                  position: 'absolute',
                  top: -1,
                  right: -4,
                  width: 9,
                  height: 9,
                  borderRadius: 5,
                  backgroundColor: colors.like,
                }}
              />
            ) : null}
          </View>
          <Text variant="tab" weight={focused ? 'semibold' : 'medium'} color={color} numberOfLines={1}>
            {label}
          </Text>
        </View>
      </Pressable>
    );
  };

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: Math.max(insets.left, 14),
        right: Math.max(insets.right, 14),
        bottom: Math.max(insets.bottom, 12),
      }}
    >
      <Glass radius={34} strong style={{ height: 68, paddingHorizontal: 8, flexDirection: 'row', alignItems: 'center' }}>
        {renderTab(0)}
        {renderTab(1)}
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Nouvelle publication"
            onPress={() => navigation.getParent()?.navigate('NouvellePublication')}
            style={({ pressed }) => ({
              width: 48,
              height: 48,
              borderRadius: 24,
              backgroundColor: palette.lavender,
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: shadows.accentGlow,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <Plus size={24} color={palette.onAccent} strokeWidth={2} />
          </Pressable>
        </View>
        {renderTab(2)}
        {renderTab(3)}
      </Glass>
    </View>
  );
}
