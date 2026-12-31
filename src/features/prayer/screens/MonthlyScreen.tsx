import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, IconButton, MAX_WIDTH, Screen } from '@/components/common';
import { ChevronLeft, ChevronRight, Share } from '@/components/common/icons';
import { useI18n } from '@/i18n';
import { shareText } from '@/services/share';
import { useAppSelector } from '@/store/hooks';
import { spacing, useTheme } from '@/theme';
import { daysInMonth, makeDateKey, parseDateKey, type DateKey } from '@/utils/date';

import { DayTimesSheet } from '../components/DayTimesSheet';
import { useToday } from '../hooks';
import { TIME_NAMES } from '../types';
import { getDayTimes } from '../utils/times';

export function MonthlyScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const today = useToday();
  const { location, calculation } = useAppSelector((s) => s.prayer);
  const [{ year, month }, setMonth] = useState(() => parseDateKey(today));

  const [open, setOpen] = useState<DateKey | null>(null);

  const move = (by: number) =>
    setMonth(({ year: y, month: m }) => {
      const index = y * 12 + (m - 1) + by;
      return { year: Math.floor(index / 12), month: (index % 12) + 1, day: 1 };
    });
  const title = `${i18n.monthName(month)} ${i18n.num(year)}`;
  const rows = Array.from({ length: daysInMonth(year, month) }, (_, i) => {
    const key = makeDateKey(year, month, i + 1);
    const times = getDayTimes(location, calculation, key);
    return { key, day: i18n.num(i + 1), times: TIME_NAMES.map((n) => i18n.time(times[n], location.tz)) };
  });
  const share = () =>
    shareText(
      [
        `${t('prayer.title')}: ${i18n.pick(location)}, ${title}`,
        ['', ...TIME_NAMES.map((n) => t(`prayer.${n}`))].join(' | '),
        ...rows.map((r) => [r.day, ...r.times].join(' | ')),
      ].join('\n'),
    );

  return (
    <Screen scroll={false} title={t('prayer.monthly')} subtitle={i18n.pick(location)} right={<IconButton icon={Share} tone="surface" label={t('common.share')} onPress={share} />}>
      <View style={styles.body}>
        <View style={styles.month}>
          <IconButton icon={ChevronLeft} label={t('prayer.previousMonth')} onPress={() => move(-1)} />
          <AppText variant="h2" align="center" style={styles.flex} accessibilityLiveRegion="polite">
            {title}
          </AppText>
          <IconButton icon={ChevronRight} label={t('prayer.nextMonth')} onPress={() => move(1)} />
        </View>
        <View style={[styles.row, styles.headRow, { borderBottomColor: colors.border }]}>
          <View style={styles.dayCell} />
          {TIME_NAMES.map((n) => (
            <AppText key={n} variant="caption" color="textSecondary" align="center" numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.1} style={styles.head}>
              {t(`prayer.${n}`)}
            </AppText>
          ))}
        </View>
        <AppText variant="caption" color="textSecondary" align="center" style={styles.hint}>
          {t('track.dayHint')}
        </AppText>
        <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + spacing.xl }}>
          {rows.map((r) => {
            const active = r.key === today;
            return (
              <Pressable key={r.key} accessibilityRole="button" accessibilityLabel={`${i18n.date(r.key)}, ${t('track.dayTimes')}`} onPress={() => setOpen(r.key)} style={[styles.row, active && { backgroundColor: colors.accent, borderRadius: 10 }]}>
                <AppText variant="label" align="center" maxFontSizeMultiplier={1.1} style={[styles.dayCell, { color: active ? colors.onAccent : colors.accentText }]}>
                  {r.day}
                </AppText>
                {r.times.map((time, i) => (
                  <AppText key={i} align="center" maxFontSizeMultiplier={1.1} style={[styles.cell, { color: active ? colors.onAccent : colors.text }]}>
                    {time}
                  </AppText>
                ))}
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
      <DayTimesSheet day={open} onClose={() => setOpen(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  body: { flex: 1, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', paddingHorizontal: spacing.md },
  month: { flexDirection: 'row', alignItems: 'center', paddingBottom: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 40 },
  hint: { paddingVertical: spacing.xs },
  headRow: { borderBottomWidth: 1 },
  dayCell: { width: 34 },
  head: { flex: 1, fontSize: 12 },
  cell: { flex: 1, fontSize: 14, fontVariant: ['tabular-nums'] },
});
