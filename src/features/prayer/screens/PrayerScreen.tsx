import { Fragment, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Card, goBack, IconButton, ListRow, MAX_WIDTH, TAB_BAR_SPACE, usePullToRefresh } from '@/components/common';
import { ArrowLeft, Bell, Calculator, Calendar, ChevronLeft, ChevronRight, Pin } from '@/components/common/icons';
import { togglePrayerAlert } from '@/features/notifications/slice';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing, ThemeOverride, useTheme } from '@/theme';
import { addDays, weekdayOf, type DateKey } from '@/utils/date';
import { toHijri } from '@/utils/hijri';

import { JamaatCard } from '../components/JamaatCard';
import { MosqueScene } from '../components/MosqueScene';
import { PrayerDial } from '../components/PrayerDial';
import { PrayerRow, SunriseMark } from '../components/PrayerRow';
import { SHEET_EDGE, SheetEdge } from '../components/SheetEdge';
import { usePrayerMoment, useRefreshLocation } from '../hooks';
import { togglePrayed } from '../slice';
import { PRAYERS, type PrayerName } from '../types';
import { getDayTimes, getPrayerEnds } from '../utils/times';

export function PrayerScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  const { colors, brand } = useTheme();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const { location, calculation } = useAppSelector((s) => s.prayer);
  const moment = usePrayerMoment();
  const refreshControl = usePullToRefresh(useRefreshLocation());
  const [skyHeight, setSkyHeight] = useState(0);
  const [onSky, setOnSky] = useState(true);
  const nameOn = (p: PrayerName, day: DateKey) => t(p === 'dhuhr' && weekdayOf(day) === 5 ? 'prayer.jumuah' : `prayer.${p}`);

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      showsVerticalScrollIndicator={false}
      scrollEventThrottle={32}
      onScroll={(e) => setOnSky(e.nativeEvent.contentOffset.y < skyHeight - SHEET_EDGE - insets.top)}
      refreshControl={refreshControl}
      contentContainerStyle={{ paddingBottom: insets.bottom + TAB_BAR_SPACE }}
    >
      {/* The status bar suits the sky until it scrolls away, and then the page. */}
      {focused && onSky ? <StatusBar style={brand.skyIsDark ? 'light' : 'dark'} /> : null}
      <LinearGradient colors={brand.hero} style={[styles.sky, { paddingTop: insets.top }]} onLayout={(e) => setSkyHeight(e.nativeEvent.layout.height)}>
        <MosqueScene />
        <ThemeOverride mode="sky">
          <View style={styles.column}>
            <View style={styles.header}>
              <IconButton icon={ArrowLeft} tone="surface" label={t('common.back')} onPress={goBack} />
              <AppText variant="h2" align="center" accessibilityRole="header" numberOfLines={1} style={styles.flex}>
                {moment.current ? t('home.now', { name: nameOn(moment.current, moment.today) }) : t('home.forenoon')}
              </AppText>
              <View style={styles.balance} />
            </View>
            <PrayerDial nextName={nameOn(moment.next, moment.today)} />
          </View>
        </ThemeOverride>
        <SheetEdge />
      </LinearGradient>

      {/* Overlaps by a pixel, so no line of sky shows between the edge and the page. */}
      <View style={{ backgroundColor: colors.background, marginTop: -1 }}>
        <View style={[styles.column, styles.sheet]}>
          <Schedule nameOn={nameOn} />
          <JamaatCard />
          <Card style={styles.links}>
            <ListRow icon={Calendar} title={t('prayer.monthly')} onPress={() => router.push('/monthly')} />
            <ListRow icon={Bell} title={t('settings.notifications')} onPress={() => router.push('/settings/notifications')} />
            <ListRow icon={Pin} title={t('prayer.location')} value={i18n.pick(location)} onPress={() => router.push('/settings/location')} />
            <ListRow
              icon={Calculator}
              title={t('prayer.settings')}
              subtitle={t('prayer.methodNote', {
                method: t(`methods.${calculation.method}`),
                asr: t(calculation.asr === 'hanafi' ? 'prayer.hanafi' : 'prayer.shafiShort'),
              })}
              onPress={() => router.push('/settings/calculation')}
              last
            />
          </Card>
          <AppText variant="caption" color="textSecondary">
            {t('prayer.rangeNote')}
          </AppText>
          <AppText variant="caption" color="textSecondary">
            {t('prayer.verifyNote')}
          </AppText>
        </View>
      </View>
    </ScrollView>
  );
}

/** The five prayers of a day on a line, with arrows to other days. */
function Schedule({ nameOn }: { nameOn: (p: PrayerName, day: DateKey) => string }) {
  const i18n = useI18n();
  const { t } = i18n;
  const haptics = useHaptics();
  const dispatch = useAppDispatch();
  const { location, calculation } = useAppSelector((s) => s.prayer);
  const offset = useAppSelector((s) => s.settings.hijriOffset);
  const alerts = useAppSelector((s) => s.notifications);
  const { today } = usePrayerMoment();
  // The chosen day lapses at midnight, so the screen returns to the new today.
  const [browsed, setBrowsed] = useState({ from: today, shift: 0 });
  const shift = browsed.from === today ? browsed.shift : 0;
  const setShift = (next: number) => setBrowsed({ from: today, shift: next });

  const day = addDays(today, shift);
  const times = getDayTimes(location, calculation, day);
  const ends = getPrayerEnds(location, calculation, day);
  const done = useAppSelector((s) => s.prayer.log[day]);
  const now = new Date();
  // On narrow phones a range takes two lines. It breaks at the dash, and never inside a time.
  const clock = (date: Date) => i18n.timeWithPeriod(date, location.tz).replace(' ', '\u00A0');

  const mark = (prayer: PrayerName) => {
    if (done?.includes(prayer)) haptics.tap();
    else haptics.success();
    dispatch(togglePrayed({ date: day, prayer }));
  };
  const switchSound = (prayer: PrayerName) => {
    haptics.tap();
    // Reminders need permission first, which is asked for on their own page.
    if (alerts.enabled) dispatch(togglePrayerAlert(prayer));
    else router.push('/settings/notifications');
  };

  return (
    <View>
      <View style={styles.dayRow}>
        <IconButton icon={ChevronLeft} label={t('prayer.previousDay')} onPress={() => setShift(shift - 1)} />
        <Pressable accessibilityRole="button" accessibilityLabel={t('calendar.goToday')} onPress={() => setShift(0)} style={styles.flex}>
          <AppText variant="title" align="center">
            {shift === 0 ? t('common.today') : i18n.weekday(day)}, {i18n.dateShort(day)}
          </AppText>
          <AppText variant="caption" color="textSecondary" align="center">
            {i18n.hijri(toHijri(day, offset))}
          </AppText>
        </Pressable>
        <IconButton icon={ChevronRight} label={t('prayer.nextDay')} onPress={() => setShift(shift + 1)} />
      </View>
      {PRAYERS.map((p) => (
        <Fragment key={p}>
          <PrayerRow
            name={p}
            label={nameOn(p, day)}
            range={`${clock(times[p])} – ${clock(ends[p])}`}
            place={p === 'fajr' ? 'first' : p === 'isha' ? 'last' : undefined}
            active={times[p] <= now && now < ends[p]}
            prayed={!!done?.includes(p)}
            // A prayer can only be marked once its time has begun.
            onMark={times[p] <= now ? () => mark(p) : undefined}
            sound={alerts.enabled && alerts.prayers[p]}
            onSound={() => switchSound(p)}
          />
          {p === 'fajr' ? <SunriseMark label={t('prayer.sunrise')} time={clock(times.sunrise)} /> : null}
        </Fragment>
      ))}
      <AppText variant="caption" color="textSecondary" align="center" style={styles.hint}>
        {t('prayer.markHint')}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  column: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', paddingHorizontal: spacing.lg },
  sky: { paddingBottom: SHEET_EDGE + spacing.sm, overflow: 'hidden' },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 60 },
  // As wide as the back button, which keeps the title in the middle.
  balance: { width: 44 },
  sheet: { gap: spacing.lg },
  dayRow: { flexDirection: 'row', alignItems: 'center', paddingBottom: spacing.sm },
  hint: { paddingTop: spacing.sm },
  links: { paddingVertical: spacing.xs },
});
