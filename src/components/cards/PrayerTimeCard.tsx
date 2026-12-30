import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { AppText, Card } from '@/components/common';
import { Digits, spokenDuration } from '@/components/common/Countdown';
import { Check, ChevronRight } from '@/components/common/icons';
import { DayArc } from '@/features/prayer/components/DayArc';
import { usePrayerMoment } from '@/features/prayer/hooks';
import { togglePrayed } from '@/features/prayer/slice';
import { PRAYERS, type PrayerName } from '@/features/prayer/types';
import { useHaptics } from '@/hooks/useHaptics';
import { useNow } from '@/hooks/useTicker';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fonts, radius, spacing, useTheme } from '@/theme';
import { addDays, splitDuration, weekdayOf } from '@/utils/date';

function useNames() {
  const { t } = useI18n();
  const { today } = usePrayerMoment();
  return (p: PrayerName) => t(p === 'dhuhr' && weekdayOf(today) === 5 ? 'prayer.jumuah' : `prayer.${p}`);
}

/** The sun's path with the next prayer inside it. Sits on the blue sky of Home. */
export function PrayerSummary() {
  const { gilt } = useTheme().brand;
  const i18n = useI18n();
  const { t } = i18n;
  const tz = useAppSelector((s) => s.prayer.location.tz);
  const { times, next, nextAt } = usePrayerMoment();
  const name = useNames();
  return (
    <DayArc times={times} next={next} nameOf={name}>
      <View accessible accessibilityLabel={`${t('home.next')}: ${name(next)}, ${i18n.timeWithPeriod(nextAt, tz)}`} style={styles.next}>
        <AppText variant="label" maxFontSizeMultiplier={1.2}>
          {t('home.next')}
        </AppText>
        <AppText variant="h1" numberOfLines={1} maxFontSizeMultiplier={1.2} style={styles.nextName}>
          {name(next)}
        </AppText>
        <AppText variant="h2" numberOfLines={1} maxFontSizeMultiplier={1.2} style={[styles.nextTime, { color: gilt }]}>
          {i18n.timeWithPeriod(nextAt, tz)}
        </AppText>
      </View>
      <Remaining to={nextAt} />
    </DayArc>
  );
}

function Remaining({ to }: { to: Date }) {
  const { colors, brand } = useTheme();
  const { t, num } = useI18n();
  const now = useNow();
  const { hours, minutes, seconds } = splitDuration(to.getTime() - now.getTime());
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    <View accessible accessibilityRole="timer" accessibilityLabel={`${t('home.remaining')} ${spokenDuration(hours, minutes, t, num)}`} style={[styles.remaining, { borderColor: colors.track, backgroundColor: brand.pill }]}>
      <AppText variant="caption" maxFontSizeMultiplier={1.2}>
        {t('home.remaining')}
      </AppText>
      <Digits variant="label" ink={brand.gilt} size={16} value={`${pad(hours)}:${pad(minutes)}:${pad(seconds)}`} />
    </View>
  );
}

/** All five times, plus the two things people open the app for: marking a prayer and seeing the schedule. */
export function PrayerToday() {
  const { colors } = useTheme();
  const i18n = useI18n();
  const { t } = i18n;
  const haptics = useHaptics();
  const dispatch = useAppDispatch();
  const tz = useAppSelector((s) => s.prayer.location.tz);
  const { times, current, next, nextAt, nextIsTomorrow, today } = usePrayerMoment();
  const name = useNames();
  // Between midnight and Fajr it is still last night's Isha.
  // After sunrise there is no current prayer, so Fajr can still be ticked.
  const target = current ?? 'fajr';
  const day = current === 'isha' && !nextIsTomorrow ? addDays(today, -1) : today;
  const prayed = useAppSelector((s) => !!s.prayer.log[day]?.includes(target));

  return (
    <Card style={styles.today}>
      <View style={styles.top}>
        <AppText variant="title" accessibilityRole="header" style={styles.shrink}>
          {current ? t('home.now', { name: name(current) }) : t('home.forenoon')}
        </AppText>
        <Pressable accessibilityRole="button" hitSlop={10} onPress={() => router.navigate('/prayer')} style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
          <AppText variant="label" color="accentText" numberOfLines={1}>
            {t('home.schedule')}
          </AppText>
          <ChevronRight size={17} color={colors.accentText} />
        </Pressable>
      </View>
      <View style={styles.times}>
        {PRAYERS.map((p) => {
          const active = p === next;
          // After Isha the next prayer is tomorrow's Fajr, which can be a minute apart from today's.
          const time = active ? nextAt : times[p];
          return (
            <View
              key={p}
              accessible
              accessibilityLabel={`${name(p)} ${i18n.timeWithPeriod(time, tz)}`}
              style={[styles.time, active && { backgroundColor: colors.accent }]}
            >
              <AppText variant="caption" numberOfLines={1} maxFontSizeMultiplier={1.25} style={{ color: active ? colors.onAccent : colors.textSecondary }}>
                {name(p)}
              </AppText>
              <AppText variant="title" numberOfLines={1} maxFontSizeMultiplier={1.25} style={[styles.digits, { color: active ? colors.onAccent : colors.text }]}>
                {i18n.time(time, tz)}
              </AppText>
            </View>
          );
        })}
      </View>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: prayed }}
        accessibilityLabel={t('prayer.prayed', { name: name(target) })}
        onPress={() => {
          if (prayed) haptics.tap();
          else haptics.success();
          dispatch(togglePrayed({ date: day, prayer: target }));
        }}
        style={({ pressed }) => [styles.mark, { backgroundColor: prayed ? colors.accent : colors.accentSoft }, pressed && styles.pressed]}
      >
        <Check size={18} strokeWidth={2.6} color={prayed ? colors.onAccent : colors.accentText} />
        <AppText variant="label" numberOfLines={1} style={[styles.shrink, { color: prayed ? colors.onAccent : colors.accentText }]}>
          {t(prayed ? 'home.marked' : 'home.mark', { name: name(target) })}
        </AppText>
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  // The lines are as tall as Bangla needs, so they are drawn closer together.
  next: { alignItems: 'center' },
  nextName: { fontFamily: fonts.bold, fontSize: 30, marginVertical: -5 },
  nextTime: { fontSize: 20 },
  remaining: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 32,
    marginTop: 4,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  today: { gap: spacing.md },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  link: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  shrink: { flexShrink: 1 },
  pressed: { opacity: 0.6 },
  times: { flexDirection: 'row' },
  time: { flex: 1, alignItems: 'center', borderRadius: radius.md, paddingVertical: spacing.sm },
  digits: { fontVariant: ['tabular-nums'] },
  mark: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 48, borderRadius: radius.pill, paddingHorizontal: spacing.lg },
});
