import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';

import { AppText, Card } from '@/components/common';
import { Digits, spokenDuration } from '@/components/common/Countdown';
import { ChevronRight, CloudMoon, CloudSun, Sun, Sunrise, Sunset, type LucideIcon } from '@/components/common/icons';
import { DayArc } from '@/features/prayer/components/DayArc';
import { usePrayerMoment } from '@/features/prayer/hooks';
import { togglePrayed } from '@/features/prayer/slice';
import { PRAYERS, type PrayerName } from '@/features/prayer/types';
import { getCountdown, getDayTimes, getPrayerEnds } from '@/features/prayer/utils/times';
import { useHaptics } from '@/hooks/useHaptics';
import { useNow } from '@/hooks/useTicker';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fonts, radius, spacing, useTheme } from '@/theme';
import { addDays, splitDuration, weekdayOf, type DateKey } from '@/utils/date';

import { PrayerSwitch } from './PrayerSwitch';

function useNames(day: DateKey) {
  const { t } = useI18n();
  return (p: PrayerName) => t(p === 'dhuhr' && weekdayOf(day) === 5 ? 'prayer.jumuah' : `prayer.${p}`);
}

/** The sun's path, and how long until the prayer whose time it is ends, or until the next one starts. Sits on the coloured panel of Home. */
export function PrayerSummary() {
  const { colors, brand } = useTheme();
  const i18n = useI18n();
  const { t } = i18n;
  const tz = useAppSelector((s) => s.prayer.location.tz);
  const moment = usePrayerMoment();
  const name = useNames(moment.today);
  const { prayer, ends, at } = getCountdown(moment);
  const title = t(ends ? 'home.endsIn' : 'home.startsIn', { name: name(prayer) });
  const clock = t(ends ? 'home.endsAt' : 'home.startsAt', { time: i18n.timeWithPeriod(at, tz) });
  return (
    <DayArc times={moment.times} marked={prayer} nameOf={name}>
      <TimeLeft to={at} title={title} clock={clock} />
      <View aria-hidden style={[styles.clock, { borderColor: colors.track, backgroundColor: brand.pill }]}>
        <AppText variant="label" numberOfLines={1} maxFontSizeMultiplier={1.2}>
          {clock}
        </AppText>
      </View>
    </DayArc>
  );
}

function TimeLeft({ to, title, clock }: { to: Date; title: string; clock: string }) {
  const { gilt } = useTheme().brand;
  // The path curves in closer on narrow phones.
  const narrow = useWindowDimensions().width < 365;
  const { t, num } = useI18n();
  const now = useNow();
  const { hours, minutes, seconds } = splitDuration(to.getTime() - now.getTime());
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    <View accessible accessibilityRole="timer" accessibilityLabel={`${title} ${spokenDuration(hours, minutes, t, num)}. ${clock}`} style={styles.left}>
      <AppText variant="title" align="center" maxFontSizeMultiplier={1.15} style={[styles.phrase, narrow && styles.small]}>
        {title}
      </AppText>
      <Digits variant="h2" ink={gilt} size={narrow ? 21 : 27} value={`${pad(hours)}:${pad(minutes)}:${pad(seconds)}`} />
    </View>
  );
}

const ICONS: Record<PrayerName, LucideIcon> = { fajr: Sunrise, dhuhr: Sun, asr: CloudSun, maghrib: Sunset, isha: CloudMoon };

/** The five prayers side by side along the day: when each begins and ends, and a switch to mark it prayed. */
export function PrayerToday() {
  const { colors } = useTheme();
  const i18n = useI18n();
  const { t, num } = i18n;
  const haptics = useHaptics();
  const dispatch = useAppDispatch();
  const { location, calculation } = useAppSelector((s) => s.prayer);
  const { current, nextIsTomorrow, today } = usePrayerMoment();
  const narrow = useWindowDimensions().width < 365;
  // Between midnight and Fajr it is still last night's Isha, so the card stays on that day.
  const day = current === 'isha' && !nextIsTomorrow ? addDays(today, -1) : today;
  const name = useNames(day);
  const times = getDayTimes(location, calculation, day);
  const ends = getPrayerEnds(location, calculation, day);
  const done = useAppSelector((s) => s.prayer.log[day]);
  // After sunrise there is no current prayer, and the last one that began is Fajr.
  const reached = PRAYERS.indexOf(current ?? 'fajr');
  const clock = (date: Date) => i18n.timeWithPeriod(date, location.tz);
  /** Two digits for the hour, so all the times are equally wide. */
  const short = (date: Date) => {
    const time = i18n.time(date, location.tz);
    return time.indexOf(':') < 2 ? num(0) + time : time;
  };
  const line = (shown: boolean, lit: boolean) => (
    <View style={[styles.line, shown && { backgroundColor: lit ? colors.accent : colors.track }]} />
  );

  return (
    <Card style={styles.today}>
      <View style={styles.top}>
        <View style={styles.shrink}>
          <AppText variant="title" accessibilityRole="header">
            {current ? t('home.now', { name: name(current) }) : t('home.forenoon')}
          </AppText>
          <AppText variant="caption" color="textSecondary">
            {t('home.prayedCount', { done: num(done?.length ?? 0), total: num(PRAYERS.length) })}
          </AppText>
        </View>
        <Pressable accessibilityRole="button" hitSlop={10} onPress={() => router.navigate('/prayer')} style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
          <AppText variant="label" color="accentText" numberOfLines={1}>
            {t('home.schedule')}
          </AppText>
          <ChevronRight size={17} color={colors.accentText} />
        </Pressable>
      </View>
      <View style={styles.prayers}>
        {PRAYERS.map((p, i) => {
          const Icon = ICONS[p];
          const active = p === current;
          const begun = i <= reached;
          const prayed = !!done?.includes(p);
          return (
            <View key={p} style={styles.prayer}>
              <View style={styles.path}>
                {line(i > 0, begun)}
                <Icon size={24} strokeWidth={active ? 2.2 : 1.8} color={begun ? colors.accentText : colors.textSecondary} fill={active ? colors.accentText : 'none'} />
                {line(i < PRAYERS.length - 1, i < reached)}
              </View>
              <View
                accessible
                aria-selected={active}
                accessibilityLabel={`${name(p)}, ${clock(times[p])} – ${clock(ends[p])}`}
                style={[styles.time, active && { backgroundColor: colors.accentSoft }]}
              >
                <AppText variant="label" numberOfLines={1} maxFontSizeMultiplier={1.15} style={[narrow && styles.small, active && { color: colors.accentText }]}>
                  {name(p)}
                </AppText>
                <AppText variant="label" numberOfLines={1} maxFontSizeMultiplier={1.15} style={styles.digits}>
                  {short(times[p])}
                </AppText>
                <AppText variant="caption" color="textSecondary" numberOfLines={1} maxFontSizeMultiplier={1.15} style={styles.end}>
                  - {short(ends[p])}
                </AppText>
              </View>
              <PrayerSwitch
                label={t('prayer.prayed', { name: name(p) })}
                value={prayed}
                // A prayer can only be marked once its time has begun.
                disabled={!begun}
                onPress={() => {
                  if (prayed) haptics.tap();
                  else haptics.success();
                  dispatch(togglePrayed({ date: day, prayer: p }));
                }}
              />
            </View>
          );
        })}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  left: { alignItems: 'center' },
  phrase: { fontSize: 15, lineHeight: 24 },
  clock: {
    justifyContent: 'center',
    minHeight: 32,
    marginTop: 4,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  today: { gap: spacing.lg },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  link: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  shrink: { flexShrink: 1 },
  pressed: { opacity: 0.6 },
  prayers: { flexDirection: 'row' },
  prayer: { flex: 1, alignItems: 'center' },
  // Lines on both sides of each icon, which join into one across the card.
  path: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch', gap: 5, marginBottom: spacing.sm },
  line: { flex: 1, height: 2 },
  time: { alignSelf: 'stretch', alignItems: 'center', marginHorizontal: 1, borderRadius: radius.md, paddingVertical: spacing.sm },
  digits: { fontFamily: fonts.semibold, fontVariant: ['tabular-nums'] },
  end: { fontVariant: ['tabular-nums'] },
  small: { fontSize: 12 },
});
