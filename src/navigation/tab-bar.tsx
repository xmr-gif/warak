import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  PanResponder,
  Platform,
  StyleSheet,
  View,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  type ViewStyle,
} from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { Bell, House, MessageCircle, Plus, Users } from 'lucide-react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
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

const BAR_HEIGHT = 68;
const BAR_PADDING_X = 8;
const PILL_HEIGHT = 54;
const SLOT_COUNT = 5;
const PLUS_SLOT = 2;
/** Ressort amorti : glisse vite sans rebond excessif. */
const SPRING = { damping: 22, stiffness: 260, mass: 0.8 };

/** Onglet (0..3) → emplacement (0..4) ; l'emplacement 2 est le bouton « + ». */
const routeToSlot = (routeIndex: number) => (routeIndex < PLUS_SLOT ? routeIndex : routeIndex + 1);
const slotToRoute = (slot: number): number | null =>
  slot === PLUS_SLOT ? null : slot < PLUS_SLOT ? slot : slot - 1;

function haptic(kind: 'select' | 'hold') {
  if (Platform.OS === 'web') return;
  if (kind === 'hold') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  else Haptics.selectionAsync().catch(() => {});
}

/** Espace à réserver en bas des écrans à onglets (la barre flotte au-dessus du contenu). */
export function useTabBarSpace() {
  const insets = useSafeAreaInsets();
  return BAR_HEIGHT + Math.max(insets.bottom, 12) + 16;
}

/**
 * Barre d'onglets flottante « Liquid Glass ».
 * Un seul gestionnaire de geste pilote toute la barre (pas de conflit entre
 * Pressable et PanResponder) : toucher, maintenir pour soulever la pilule,
 * glisser pour la faire suivre le doigt, relâcher pour changer d'onglet.
 */
export function TabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { palette } = useAppTheme();
  const { allClubs, memberships, unreadOf } = useClubs();
  const messagesUnread = memberships.some((id) => allClubs[id] && unreadOf(id, allClubs[id].unread) > 0);
  const hasUnreadNotifs = initialNotifications.some((n) => n.unread);

  const [slotWidth, setSlotWidth] = useState(0);
  const [hoveredRoute, setHoveredRoute] = useState<number | null>(null);
  const [plusPressed, setPlusPressed] = useState(false);

  // Valeurs toujours à jour pour le gestionnaire de geste (créé une seule fois).
  const barRef = useRef<ComponentRef<typeof View>>(null);
  const barLeft = useRef(0);
  const slotWidthRef = useRef(0);
  const activeIndexRef = useRef(state.index);
  const hoveredRef = useRef<number | null>(null);
  const startSlotRef = useRef<number | null>(null);
  const initialized = useRef(false);
  const navRef = useRef({ state, navigation });
  navRef.current = { state, navigation };
  activeIndexRef.current = state.index;

  const pillX = useSharedValue(0);
  const pillScale = useSharedValue(1);
  const glow = useSharedValue(0);

  // Suit l'onglet actif (changement par code, retour arrière…).
  useEffect(() => {
    if (slotWidth <= 0 || hoveredRef.current !== null) return;
    const target = routeToSlot(state.index) * slotWidth;
    if (!initialized.current) {
      pillX.value = target; // pas d'animation au premier affichage
      initialized.current = true;
    } else {
      pillX.value = withSpring(target, SPRING);
    }
  }, [state.index, slotWidth, pillX]);

  const measureBar = () => {
    barRef.current?.measureInWindow((x: number) => {
      barLeft.current = x;
    });
  };

  const handleLayout = (e: LayoutChangeEvent) => {
    const sw = (e.nativeEvent.layout.width - BAR_PADDING_X * 2) / SLOT_COUNT;
    slotWidthRef.current = sw;
    setSlotWidth(sw);
    measureBar();
  };

  const slotFromEvent = (evt: GestureResponderEvent) => {
    const sw = slotWidthRef.current;
    if (sw <= 0) return { slot: 0, relX: 0 };
    const relX = evt.nativeEvent.pageX - barLeft.current - BAR_PADDING_X;
    const slot = Math.max(0, Math.min(SLOT_COUNT - 1, Math.floor(relX / sw)));
    return { slot, relX };
  };

  const lift = () => {
    pillScale.value = withSpring(1.08, SPRING);
    glow.value = withTiming(1, { duration: 140 });
  };

  const settle = () => {
    pillScale.value = withSpring(1, SPRING);
    glow.value = withTiming(0, { duration: 200 });
  };

  const setHovered = (route: number | null) => {
    if (route === hoveredRef.current) return;
    hoveredRef.current = route;
    setHoveredRoute(route);
  };

  const finish = (commit: boolean) => {
    const sw = slotWidthRef.current;
    const startSlot = startSlotRef.current;
    const target = hoveredRef.current;
    startSlotRef.current = null;
    setPlusPressed(false);
    settle();

    if (commit && startSlot === PLUS_SLOT && target === null) {
      haptic('select');
      navRef.current.navigation.getParent()?.navigate('NouvellePublication');
    }

    const finalRoute = commit && target !== null ? target : activeIndexRef.current;
    pillX.value = withSpring(routeToSlot(finalRoute) * sw, SPRING);
    setHovered(null);

    if (commit && target !== null) {
      const { state: s, navigation: nav } = navRef.current;
      const route = s.routes[target];
      const event = nav.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
      if (s.index !== target && !event.defaultPrevented) nav.navigate(route.name, route.params);
    }
  };

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponderCapture: () => true,
      onMoveShouldSetPanResponderCapture: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (evt) => {
        measureBar();
        const { slot } = slotFromEvent(evt);
        startSlotRef.current = slot;
        const route = slotToRoute(slot);
        if (route === null) {
          setPlusPressed(true);
          return;
        }
        setHovered(route);
        pillX.value = withSpring(slot * slotWidthRef.current, SPRING);
        lift();
        haptic('hold');
      },
      onPanResponderMove: (evt) => {
        if (startSlotRef.current === PLUS_SLOT) {
          const { slot } = slotFromEvent(evt);
          setPlusPressed(slot === PLUS_SLOT);
          return;
        }
        const sw = slotWidthRef.current;
        const { slot, relX } = slotFromEvent(evt);
        // La pilule suit le doigt de façon continue (centrée sous le doigt).
        pillX.value = Math.max(0, Math.min(sw * (SLOT_COUNT - 1), relX - sw / 2));
        const route = slotToRoute(slot);
        if (route !== null && route !== hoveredRef.current) {
          setHovered(route);
          haptic('select');
        }
      },
      onPanResponderRelease: () => finish(true),
      onPanResponderTerminate: () => finish(false),
    }),
  ).current;

  const pillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: pillX.value }, { scale: pillScale.value }],
  }));
  const sheenStyle = useAnimatedStyle(() => ({ opacity: 0.6 + glow.value * 0.4 }));

  const renderTab = (index: number) => {
    const route = state.routes[index];
    const { label, icon: Icon } = tabs[route.name as keyof TabParamList];
    const highlighted = hoveredRoute !== null ? hoveredRoute === index : state.index === index;
    const color = highlighted ? palette.lavender : palette.ink3;
    const showDot =
      (route.name === 'Messages' && messagesUnread) || (route.name === 'Notifications' && hasUnreadNotifs);

    return (
      <View
        key={route.key}
        accessible
        accessibilityRole="tab"
        accessibilityState={{ selected: state.index === index }}
        accessibilityLabel={label}
        style={styles.slot}
      >
        <View>
          <Icon size={24} color={color} strokeWidth={highlighted ? 2.1 : 1.85} />
          {showDot ? <View style={styles.dot} /> : null}
        </View>
        <Text variant="tab" weight={highlighted ? 'semibold' : 'medium'} color={color} numberOfLines={1}>
          {label}
        </Text>
      </View>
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
      <View ref={barRef} onLayout={handleLayout} {...responder.panHandlers}>
        <Glass radius={34} strong style={styles.bar}>
          {slotWidth > 0 ? (
            <Animated.View
              pointerEvents="none"
              style={[
                styles.pill,
                {
                  width: slotWidth,
                  borderColor: palette.isDark ? 'rgba(255,255,255,0.26)' : 'rgba(255,255,255,0.9)',
                  backgroundColor: palette.isDark ? 'rgba(255,255,255,0.1)' : 'rgba(109,74,255,0.1)',
                },
                Platform.OS === 'web'
                  ? ({ backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' } as ViewStyle)
                  : null,
                pillStyle,
              ]}
            >
              {Platform.OS !== 'web' ? (
                <BlurView intensity={30} tint={palette.blurTint} style={StyleSheet.absoluteFill} />
              ) : null}
              <Animated.View style={[StyleSheet.absoluteFill, sheenStyle]}>
                <LinearGradient
                  colors={
                    palette.isDark
                      ? ['rgba(255,255,255,0.24)', 'rgba(255,255,255,0.05)', 'rgba(201,184,255,0.14)']
                      : ['rgba(255,255,255,0.8)', 'rgba(255,255,255,0.2)', 'rgba(109,74,255,0.12)']
                  }
                  locations={[0, 0.55, 1]}
                  style={StyleSheet.absoluteFill}
                />
              </Animated.View>
            </Animated.View>
          ) : null}

          {renderTab(0)}
          {renderTab(1)}

          <View
            style={styles.slot}
            accessible
            accessibilityRole="button"
            accessibilityLabel="Nouvelle publication"
          >
            <View
              style={[
                styles.plus,
                {
                  backgroundColor: palette.lavender,
                  opacity: plusPressed ? 0.85 : 1,
                  transform: [{ scale: plusPressed ? 0.93 : 1 }],
                },
              ]}
            >
              <Plus size={24} color={palette.onAccent} strokeWidth={2} />
            </View>
          </View>

          {renderTab(2)}
          {renderTab(3)}
        </Glass>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: BAR_HEIGHT,
    paddingHorizontal: BAR_PADDING_X,
    flexDirection: 'row',
    alignItems: 'center',
  },
  pill: {
    position: 'absolute',
    left: BAR_PADDING_X,
    top: (BAR_HEIGHT - PILL_HEIGHT) / 2,
    height: PILL_HEIGHT,
    borderRadius: PILL_HEIGHT / 2,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
  },
  slot: {
    flex: 1,
    height: PILL_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  dot: {
    position: 'absolute',
    top: -1,
    right: -4,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.like,
  },
  plus: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: shadows.accentGlow,
  },
});
