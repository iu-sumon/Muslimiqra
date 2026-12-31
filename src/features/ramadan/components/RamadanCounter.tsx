import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { AppText } from '@/components/common';
import { getDayTimes } from '@/features/prayer/utils/times';
import { useNow } from '@/hooks/useTicker';
import { useI18n } from '@/i18n';
import { useAppSelector } from '@/store/hooks';
import { radius, spacing, ThemeOverride, useTheme } from '@/theme';

import { splitDays, type RamadanMonth } from '../utils/month';
import { Lanterns } from './Lanterns';

/** Counts down to Fajr of the first fast. */
export function RamadanCounter({ month }: { month: RamadanMonth }) {
  const i18n = useI18n();
  const { t } = i18n;
  const { brand } = useTheme();
  const { location, calculation } = useAppSelector((s) => s.prayer);
  const first = month.days[0]!;
  return (
    <LinearGradient colors={brand.hero} style={styles.panel}>
      <Lanterns color={brand.gilt} />
      <ThemeOverride mode="sky">
        <AppText variant="h1" align="center" style={{ color: brand.gilt }}>
          {t('ramadan.name', { year: month.year })}
        </AppText>
        <AppText variant="label" align="center">
          {t('ramadan.firstFastIn')}
        </AppText>
        <Clock to={getDayTimes(location, calculation, first).fajr} />
        <AppText variant="caption" color="textSecondary" align="center">
          {t('ramadan.firstFast', { date: `${i18n.weekday(first)}, ${i18n.date(first)}` })}
        </AppText>
      </ThemeOverride>
    </LinearGradient>
  );
}

function Clock({ to }: { to: Date }) {
  const { t, num } = useI18n();
  const { colors, brand } = useTheme();
  const narrow = useWindowDimensions().width < 365;
  const left = splitDays(to.getTime() - useNow().getTime());
  const pad = (n: number) => num(String(n).padStart(2, '0'));
  const parts = [
    { label: t('ramadan.dayUnit'), value: left.days },
    { label: t('common.hourShort'), value: left.hours },
    { label: t('common.minuteShort'), value: left.minutes },
    { label: t('common.secondShort'), value: left.seconds },
  ];
  // Seconds are left out when read aloud, because they are stale by then.
  const spoken = parts.slice(0, 3).map((p) => `${num(p.value)} ${p.label}`).join(' ');
  return (
    <View accessible accessibilityRole="timer" accessibilityLabel={`${t('ramadan.firstFastIn')} ${spoken}`} style={styles.clock}>
      {parts.map((p) => (
        <View key={p.label} style={[styles.box, { backgroundColor: brand.pill, borderColor: colors.track }]}>
          <AppText variant="h1" align="center" numberOfLines={1} maxFontSizeMultiplier={1.15} style={[styles.digits, narrow && styles.small]}>
            {pad(p.value)}
          </AppText>
          <AppText variant="caption" color="textSecondary" align="center" numberOfLines={1} maxFontSizeMultiplier={1.15}>
            {p.label}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderRadius: radius.xl, paddingTop: spacing.xxl, paddingBottom: spacing.xl, paddingHorizontal: spacing.lg, gap: spacing.sm, overflow: 'hidden' },
  clock: { flexDirection: 'row', gap: spacing.sm, paddingVertical: spacing.md },
  box: { flex: 1, borderRadius: radius.lg, borderWidth: 1, paddingVertical: spacing.md },
  digits: { fontVariant: ['tabular-nums'] },
  small: { fontSize: 24, lineHeight: 34 },
});
