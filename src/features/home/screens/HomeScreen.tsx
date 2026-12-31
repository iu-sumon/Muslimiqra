import { useState, type ComponentType } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PrayerSummary, PrayerToday } from '@/components/cards/PrayerTimeCard';
import { MAX_WIDTH, PrimaryButton, TAB_BAR_SPACE } from '@/components/common';
import { Sliders } from '@/components/common/icons';
import { DailyAmal } from '@/features/amal/components/DailyAmal';
import { TodayHabits } from '@/features/habits/components/TodayHabits';
import { MyProgress } from '@/features/insights/components/MyProgress';
import { MosqueScene } from '@/features/prayer/components/MosqueScene';
import type { HomeSection } from '@/features/settings/slice';
import { useForbiddenNow } from '@/features/special/useForbiddenNow';
import { useI18n } from '@/i18n';
import { useAppSelector } from '@/store/hooks';
import { forbiddenBrand, ForbiddenTheme, spacing, ThemeOverride, useTheme } from '@/theme';

import { ForbiddenTimes } from '../components/ForbiddenTimes';
import { ForbiddenToast } from '../components/ForbiddenToast';
import { HomeHeader } from '../components/HomeHeader';
import { MainMenu } from '../components/MainMenu';
import { ContinueReading, DailyInspiration, FeaturedArticles, PrayerConsistency, RecentlyViewed, Shortcuts } from '../components/sections';

const SECTIONS: Record<HomeSection, ComponentType> = {
  forbidden: ForbiddenTimes,
  amal: DailyAmal,
  habits: TodayHabits,
  shortcuts: Shortcuts,
  continue: ContinueReading,
  progress: MyProgress,
  inspiration: DailyInspiration,
  consistency: PrayerConsistency,
  recent: RecentlyViewed,
  articles: FeaturedArticles,
};

/** How far the menu reaches up into the sky. */
const OVERLAP = 124;

export function HomeScreen() {
  const { t } = useI18n();
  const { colors, brand: usual } = useTheme();
  const forbidden = useForbiddenNow();
  const brand = forbidden ? forbiddenBrand : usual;
  const insets = useSafeAreaInsets();
  const order = useAppSelector((s) => s.settings.homeOrder);
  const hidden = useAppSelector((s) => s.settings.homeHidden);
  const focused = useIsFocused();
  const [skyHeight, setSkyHeight] = useState(0);
  const [onSky, setOnSky] = useState(true);
  return (
    <View style={styles.fill}>
      <ScrollView
        style={{ backgroundColor: colors.background }}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={32}
        onScroll={(e) => setOnSky(e.nativeEvent.contentOffset.y < skyHeight - OVERLAP - insets.top)}
        contentContainerStyle={{ paddingBottom: insets.bottom + TAB_BAR_SPACE }}
      >
        {/* The status bar suits the sky until it scrolls away, and then the page. */}
        {focused && onSky ? <StatusBar style={brand.skyIsDark ? 'light' : 'dark'} /> : null}
        <ForbiddenTheme on={!!forbidden}>
          <LinearGradient colors={brand.hero} style={[styles.sky, { paddingTop: insets.top + spacing.md }]} onLayout={(e) => setSkyHeight(e.nativeEvent.layout.height)}>
            <MosqueScene />
            <View style={styles.column}>
              <HomeHeader />
              <ThemeOverride mode="sky">
                <PrayerSummary />
              </ThemeOverride>
            </View>
          </LinearGradient>
        </ForbiddenTheme>
        <View style={[styles.column, styles.body]}>
          <ForbiddenTheme on={!!forbidden}>
            <MainMenu />
          </ForbiddenTheme>
          <PrayerToday />
          {order.map((id) => {
            const Section = SECTIONS[id];
            return hidden.includes(id) ? null : <Section key={id} />;
          })}
          <PrimaryButton kind="soft" icon={Sliders} label={t('home.customize')} onPress={() => router.push('/settings/home')} />
        </View>
      </ScrollView>
      <ForbiddenToast active={forbidden} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  sky: { borderBottomLeftRadius: 20, borderBottomRightRadius: 20, paddingBottom: OVERLAP + spacing.xl, overflow: 'hidden' },
  column: { paddingHorizontal: spacing.lg, gap: spacing.md, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  body: { marginTop: -OVERLAP, gap: spacing.xxl },
});
