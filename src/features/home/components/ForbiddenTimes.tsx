import { memo } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';

import { AppText, Card } from '@/components/common';
import { spokenDuration } from '@/components/common/Countdown';
import { ChevronRight, Warning } from '@/components/common/icons';
import { PrayerGlyph } from '@/features/prayer/components/PrayerGlyph';
import type { PrayerName } from '@/features/prayer/types';
import { getForbiddenTimes, isWithin, type ForbiddenName } from '@/features/special/windows';
import { useNow } from '@/hooks/useTicker';
import { useI18n } from '@/i18n';
import { useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';

/** The drawing of the sun that suits each time. */
const GLYPHS: Record<ForbiddenName, PrayerName> = { sunrise: 'fajr', zenith: 'dhuhr', sunset: 'maghrib' };

/** The three times of the day when prayer is forbidden, with a warning while one of them lasts. */
export const ForbiddenTimes = memo(function ForbiddenTimes() {
  const i18n = useI18n();
  const { t, num } = i18n;
  const { colors } = useTheme();
  const { location, calculation } = useAppSelector((s) => s.prayer);
  const { width, fontScale } = useWindowDimensions();
  // On a narrow screen, or with large text, all three ranges take two lines instead of only the longest.
  const dash = width / Math.min(fontScale, 1.3) < 350 ? ' –\n' : ' – ';
  // Every time here falls on a whole minute.
  const now = useNow(60_000);
  const times = getForbiddenTimes(location, calculation, now);
  const active = times.find((x) => isWithin(x, now));
  const next = times.find((x) => x.from > now);
  const minutes = next ? Math.ceil((next.from.getTime() - now.getTime()) / 60_000) : 0;
  const wait = minutes < 60 ? `${num(minutes)} ${t('common.minuteShort')}` : spokenDuration(Math.floor(minutes / 60), minutes % 60, t, num);

  return (
    <Card style={styles.card}>
      <View style={styles.top}>
        <AppText variant="title" accessibilityRole="header" style={styles.shrink}>
          {t('home.forbidden')}
        </AppText>
        <Pressable accessibilityRole="button" accessibilityHint={t('special.title')} hitSlop={10} onPress={() => router.push('/special-times')} style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
          <AppText variant="label" color="accentText" numberOfLines={1}>
            {t('home.forbiddenMore')}
          </AppText>
          <ChevronRight size={17} color={colors.accentText} />
        </Pressable>
      </View>

      {active ? (
        <View accessible accessibilityLiveRegion="polite" style={[styles.alert, { backgroundColor: colors.dangerSoft }]}>
          <Warning size={20} color={colors.danger} />
          <View style={styles.flex}>
            <AppText variant="label" color="danger">
              {t('home.forbiddenNow', { time: i18n.timeWithPeriod(active.to, location.tz) })}
            </AppText>
            {active.name === 'sunset' ? (
              <>
                <AppText variant="caption">{t('special.sunsetBody')}</AppText>
                <AppText variant="caption" color="textSecondary">
                  {t('special.sunsetRef')}
                </AppText>
              </>
            ) : null}
          </View>
        </View>
      ) : next ? (
        <AppText variant="caption" color="textSecondary">
          {t('home.forbiddenNext', { name: t(`special.${next.name}`), time: wait })}
        </AppText>
      ) : null}

      <View style={styles.row}>
        {times.map((x) => {
          const on = x === active;
          return (
            <View
              key={x.name}
              accessible
              accessibilityLabel={`${t(`special.${x.name}`)}: ${t('special.range', { from: i18n.timeWithPeriod(x.from, location.tz), to: i18n.timeWithPeriod(x.to, location.tz) })}`}
              style={[styles.tile, { backgroundColor: on ? colors.dangerSoft : colors.elevated, borderColor: on ? colors.danger : 'transparent' }]}
            >
              <PrayerGlyph name={GLYPHS[x.name]} size={34} horizon={colors.accentText} />
              <AppText variant="caption" align="center" maxFontSizeMultiplier={1.3} style={styles.grow}>
                {t(`special.${x.name}`)}
              </AppText>
              <AppText variant="label" align="center" maxFontSizeMultiplier={1.3} style={[styles.digits, { color: on ? colors.danger : colors.text }]}>
                {i18n.time(x.from, location.tz) + dash + i18n.time(x.to, location.tz)}
              </AppText>
            </View>
          );
        })}
      </View>
      <AppText variant="caption" color="textSecondary">
        {t('home.forbiddenNote')}
      </AppText>
    </Card>
  );
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  shrink: { flexShrink: 1 },
  pressed: { opacity: 0.6 },
  card: { gap: spacing.md },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  link: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  alert: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, borderRadius: radius.md, padding: spacing.md },
  row: { flexDirection: 'row', gap: spacing.sm },
  tile: { flex: 1, alignItems: 'center', gap: 2, borderRadius: radius.md, borderWidth: 1.5, paddingVertical: spacing.md },
  // Keeps the three ranges in line when one name takes two lines.
  grow: { flexGrow: 1, paddingHorizontal: 4 },
  digits: { fontVariant: ['tabular-nums'] },
});
