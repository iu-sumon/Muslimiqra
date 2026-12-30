import { useState, type ComponentType } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PrayerSummary, PrayerToday } from '@/components/cards/PrayerTimeCard';
import { AppText, IconButton, MAX_WIDTH, PrimaryButton, TAB_BAR_SPACE } from '@/components/common';
import { Bell, Pin, Sliders, User } from '@/components/common/icons';
import { MosqueScene } from '@/features/prayer/components/MosqueScene';
import { useToday } from '@/features/prayer/hooks';
import type { HomeSection } from '@/features/settings/slice';
import { useI18n } from '@/i18n';
import { useAppSelector } from '@/store/hooks';
import { spacing, ThemeOverride, useTheme } from '@/theme';
import { toHijri } from '@/utils/hijri';
import { firstLetter } from '@/utils/text';

import { ForbiddenTimes } from '../components/ForbiddenTimes';
import { MainMenu } from '../components/MainMenu';
import { ContinueReading, DailyAmal, DailyInspiration, FeaturedArticles, PrayerConsistency, RecentlyViewed, Shortcuts } from '../components/sections';

const SECTIONS: Record<HomeSection, ComponentType> = {
  forbidden: ForbiddenTimes,
  amal: DailyAmal,
  shortcuts: Shortcuts,
  continue: ContinueReading,
  inspiration: DailyInspiration,
  consistency: PrayerConsistency,
  recent: RecentlyViewed,
  articles: FeaturedArticles,
};

/** How far the menu reaches up into the sky. */
const OVERLAP = 124;

export function HomeScreen() {
  const { t } = useI18n();
  const { colors, brand } = useTheme();
  const insets = useSafeAreaInsets();
  const order = useAppSelector((s) => s.settings.homeOrder);
  const hidden = useAppSelector((s) => s.settings.homeHidden);
  const focused = useIsFocused();
  const [skyHeight, setSkyHeight] = useState(0);
  const [onSky, setOnSky] = useState(true);
  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      showsVerticalScrollIndicator={false}
      scrollEventThrottle={32}
      onScroll={(e) => setOnSky(e.nativeEvent.contentOffset.y < skyHeight - OVERLAP - insets.top)}
      contentContainerStyle={{ paddingBottom: insets.bottom + TAB_BAR_SPACE }}
    >
      {/* The status bar suits the sky until it scrolls away, and then the page. */}
      {focused && onSky ? <StatusBar style={brand.skyIsDark ? 'light' : 'dark'} /> : null}
      <LinearGradient colors={brand.hero} style={[styles.sky, { paddingTop: insets.top + spacing.md }]} onLayout={(e) => setSkyHeight(e.nativeEvent.layout.height)}>
        <MosqueScene />
        <ThemeOverride mode="sky">
          <View style={styles.column}>
            <HomeHeader />
            <PrayerSummary />
          </View>
        </ThemeOverride>
      </LinearGradient>
      <View style={[styles.column, styles.body]}>
        <MainMenu />
        <PrayerToday />
        {order.map((id) => {
          const Section = SECTIONS[id];
          return hidden.includes(id) ? null : <Section key={id} />;
        })}
        <PrimaryButton kind="soft" icon={Sliders} label={t('home.customize')} onPress={() => router.push('/settings/home')} />
      </View>
    </ScrollView>
  );
}

function HomeHeader() {
  const i18n = useI18n();
  const { t } = i18n;
  const { colors } = useTheme();
  const today = useToday();
  const name = useAppSelector((s) => s.settings.name);
  const offset = useAppSelector((s) => s.settings.hijriOffset);
  const place = i18n.pick(useAppSelector((s) => s.prayer.location));
  return (
    <View style={styles.header}>
      <View style={styles.flex}>
        <AppText variant="h2" accessibilityRole="header">
          {name ? t('home.greetingName', { name }) : t('home.greeting')}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {i18n.hijri(toHijri(today, offset))}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {i18n.weekday(today)}, {i18n.date(today)}
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${t('home.changeLocation')}, ${place}`}
          hitSlop={8}
          onPress={() => router.push('/settings/location')}
          style={({ pressed }) => [styles.place, pressed && styles.pressed]}
        >
          <Pin size={14} color={colors.text} />
          <AppText variant="label" numberOfLines={1} style={styles.shrink}>
            {place}
          </AppText>
        </Pressable>
      </View>
      <IconButton icon={Bell} tone="surface" label={t('home.notifications')} onPress={() => router.push('/settings/notifications')} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('home.profile')}
        onPress={() => router.navigate('/profile')}
        style={[styles.avatar, { backgroundColor: colors.accent }]}
      >
        {name ? (
          <AppText variant="title" maxFontSizeMultiplier={1.2} style={{ color: colors.onAccent }}>
            {firstLetter(name)}
          </AppText>
        ) : (
          <User size={20} color={colors.onAccent} />
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  shrink: { flexShrink: 1 },
  pressed: { opacity: 0.6 },
  sky: { borderBottomLeftRadius: 20, borderBottomRightRadius: 20, paddingBottom: OVERLAP + spacing.xl, overflow: 'hidden' },
  column: { paddingHorizontal: spacing.lg, gap: spacing.md, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  body: { marginTop: -OVERLAP, gap: spacing.xxl },
  place: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 4 },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
