import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/common';
import { Book, Clock, Discover, Home, User, type LucideIcon } from '@/components/common/icons';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n, type TranslationKey } from '@/i18n';
import { fade, fonts, spacing, useTheme } from '@/theme';

import { BarGlass } from './BarGlass';
import { BAR_HEIGHT, RESTING, RISE } from './glass';

/**
 * The order in the bar, with Home in the raised circle. The navigator keeps Home as its first route,
 * so the app still opens there and Android's back button still returns to it.
 */
const TABS: { name: string; icon: LucideIcon; label: TranslationKey; centre?: boolean }[] = [
  { name: 'prayer', icon: Clock, label: 'nav.prayer' },
  { name: 'quran', icon: Book, label: 'nav.quran' },
  { name: 'index', icon: Home, label: 'nav.home', centre: true },
  { name: 'discover', icon: Discover, label: 'nav.discover' },
  { name: 'profile', icon: User, label: 'nav.profile' },
];

const CIRCLE = 52;
const CENTRE_WIDTH = 66;

/** 0 while the tab is resting, 1 while it is open. */
function useOpen(focused: boolean) {
  const reduced = useReducedMotion();
  const open = useSharedValue(focused ? 1 : 0);
  useEffect(() => {
    open.set(withTiming(focused ? 1 : 0, { duration: reduced ? 0 : 200 }));
  }, [open, focused, reduced]);
  return open;
}

function useCrossfade(open: SharedValue<number>) {
  const resting = useAnimatedStyle(() => ({ opacity: 1 - open.get() }));
  const opened = useAnimatedStyle(() => ({ opacity: open.get(), transform: [{ scale: 0.8 + 0.2 * open.get() }] }));
  return { resting, opened };
}

/** An outline while resting; solid, with its inner lines cut out in the bar's colour, while open. */
function SideTab({ icon: Icon, label, focused }: { icon: LucideIcon; label: string; focused: boolean }) {
  const { bar } = useTheme().brand;
  const { resting, opened } = useCrossfade(useOpen(focused));
  return (
    <>
      <View style={styles.icon}>
        <Animated.View style={[styles.layer, resting]}>
          <Icon size={21} color={fade(bar.ink, RESTING)} strokeWidth={1.8} />
        </Animated.View>
        <Animated.View style={[styles.layer, opened]}>
          <Icon size={24} color={bar.cut} fill={bar.ink} strokeWidth={1.1} />
        </Animated.View>
      </View>
      <AppText maxFontSizeMultiplier={1.1} numberOfLines={1} style={[styles.label, { color: focused ? bar.ink : fade(bar.ink, RESTING) }, focused && styles.openLabel]}>
        {label}
      </AppText>
    </>
  );
}

/** Glass while resting; solid while its tab is open. */
function CentreTab({ icon: Icon, focused }: { icon: LucideIcon; focused: boolean }) {
  const { bar } = useTheme().brand;
  const { resting, opened } = useCrossfade(useOpen(focused));
  return (
    <View style={styles.circle}>
      <LinearGradient colors={bar.disc} start={{ x: 0.15, y: 0 }} end={{ x: 0.85, y: 1 }} style={[styles.disc, styles.glassDisc]}>
        <Animated.View style={resting}>
          <Icon size={24} color={bar.onDisc} strokeWidth={2} />
        </Animated.View>
      </LinearGradient>
      <Animated.View style={[styles.disc, { backgroundColor: bar.open }, opened]}>
        <Icon size={24} color={bar.onOpen} fill={fade(bar.onOpen, 0.18)} strokeWidth={2.2} />
      </Animated.View>
    </View>
  );
}

export function CustomTabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const { t } = useI18n();
  const haptics = useHaptics();
  const insets = useSafeAreaInsets();
  const [width, setWidth] = useState(0);
  const below = Math.max(insets.bottom, spacing.xs);
  const height = RISE + BAR_HEIGHT + below;

  return (
    <View style={styles.wrap}>
      <View style={[styles.bar, { height }]} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 ? <BarGlass width={width} height={height} /> : null}
        {/* Catches touches that miss a tab, so they never reach the page underneath. */}
        <View style={styles.body} />
        <View accessibilityRole="tablist" style={styles.row}>
          {TABS.map((tab) => {
            const index = state.routes.findIndex((r) => r.name === tab.name);
            const route = state.routes[index];
            if (!route) return null;
            const focused = state.index === index;
            const onPress = () => {
              const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (focused || event.defaultPrevented) return;
              haptics.select();
              navigateToTab(route.key);
            };
            return (
              <Pressable
                key={route.key}
                accessibilityRole="tab"
                aria-selected={focused}
                accessibilityLabel={t(tab.label)}
                onPress={onPress}
                style={tab.centre ? styles.centre : styles.tab}
              >
                {tab.centre ? <CentreTab icon={tab.icon} focused={focused} /> : <SideTab icon={tab.icon} label={t(tab.label)} focused={focused} />}
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Touches beside the hump go to the page behind it.
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', pointerEvents: 'box-none' },
  bar: { width: '100%', maxWidth: 520, pointerEvents: 'box-none' },
  body: { position: 'absolute', top: RISE, left: 0, right: 0, bottom: 0 },
  row: { height: RISE + BAR_HEIGHT, flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: spacing.xs, pointerEvents: 'box-none' },
  tab: { flex: 1, height: BAR_HEIGHT, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 3 },
  icon: { width: 24, height: 24 },
  layer: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 12, lineHeight: 21 },
  openLabel: { fontFamily: fonts.semibold },
  centre: { width: CENTRE_WIDTH, height: RISE + BAR_HEIGHT, alignItems: 'center', paddingTop: 12 },
  circle: { width: CIRCLE, height: CIRCLE, borderRadius: CIRCLE / 2, boxShadow: '0 6px 12px rgba(8,14,44,0.42)' },
  disc: { ...StyleSheet.absoluteFill, borderRadius: CIRCLE / 2, alignItems: 'center', justifyContent: 'center' },
  // A lit rim, brighter at the top, like the edge of the bar.
  glassDisc: { borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)', borderTopColor: 'rgba(255,255,255,0.5)' },
});
