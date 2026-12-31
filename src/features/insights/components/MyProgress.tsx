import { memo, useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { AppText, Card } from '@/components/common';
import { Book, Chart, ChevronRight, Flame, Hands, RepeatAll, type LucideIcon } from '@/components/common/icons';
import { useToday } from '@/features/prayer/hooks';
import { useI18n } from '@/i18n';
import { useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';

import { weeklyReport } from '../report';
import { streaks } from '../stats';

const WEEK = { amal: Hands, dhikr: RepeatAll, pages: Book } as const;
const WEEK_KEYS = Object.keys(WEEK) as (keyof typeof WEEK)[];

/** The main figures of "My progress" on Home. The whole card opens that page. */
export const MyProgress = memo(function MyProgress() {
  const i18n = useI18n();
  const { t } = i18n;
  const { colors } = useTheme();
  const today = useToday();
  const prayer = useAppSelector((s) => s.prayer);
  const excused = useAppSelector((s) => s.insights.excused);
  const tasbih = useAppSelector((s) => s.tasbih);
  const amal = useAppSelector((s) => s.amal);
  const khatm = useAppSelector((s) => s.khatm);
  const habits = useAppSelector((s) => s.habits);
  const streak = useMemo(() => streaks(prayer.log, excused, today), [prayer.log, excused, today]);
  const week = useMemo(
    () => Object.fromEntries(weeklyReport({ prayer, tasbih, amal, khatm, habits }, today).map((r) => [r.key, i18n.decimal(r.now)])),
    [prayer, tasbih, amal, khatm, habits, today, i18n],
  );
  const current = t('common.days', { n: streak.current });
  const best = `${t('insights.best')}: ${t('common.days', { n: streak.best })}`;
  // Six digits do not fit a small phone at the usual size. All three change together, so they still match.
  const long = WEEK_KEYS.some((k) => (week[k]?.length ?? 0) > 6);
  const spoken = [t('insights.title'), `${t('insights.streak')}: ${current}`, best, t('insights.week'), ...WEEK_KEYS.map((k) => `${t(`insights.${k}`)}: ${week[k]}`)].join(', ');

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={spoken} onPress={() => router.push('/insights')} style={({ pressed }) => pressed && styles.pressed}>
      <Card style={styles.card}>
        <View style={styles.row}>
          <IconChip icon={Chart} />
          <View style={styles.flex}>
            <AppText variant="h2">{t('insights.title')}</AppText>
            <AppText variant="caption" color="textSecondary">
              {t('insights.short')}
            </AppText>
          </View>
          <ChevronRight size={22} color={colors.textSecondary} />
        </View>
        <View style={[styles.row, styles.streak, { backgroundColor: colors.accentSoft }]}>
          <Flame size={26} color={colors.accentText} />
          <View style={styles.flex}>
            <AppText variant="label">{t('insights.streak')}</AppText>
            <AppText variant="caption" color="textSecondary">
              {best}
            </AppText>
          </View>
          <AppText variant="h2" color="accentText">
            {current}
          </AppText>
        </View>
        <View style={styles.week}>
          <AppText variant="caption" color="textSecondary">
            {t('insights.week')}
          </AppText>
          <View style={styles.tiles}>
            {WEEK_KEYS.map((key) => {
              const Icon = WEEK[key];
              return (
                <View key={key} style={[styles.tile, { backgroundColor: colors.elevated }]}>
                  <Icon size={18} color={colors.accentText} />
                  <AppText variant={long ? 'label' : 'title'} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.3}>
                    {week[key]}
                  </AppText>
                  <AppText variant="caption" align="center" color="textSecondary">
                    {t(`insights.${key}`)}
                  </AppText>
                </View>
              );
            })}
          </View>
        </View>
      </Card>
    </Pressable>
  );
});

function IconChip({ icon: Icon }: { icon: LucideIcon }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.chip, { backgroundColor: colors.accent }]}>
      <Icon size={22} color={colors.onAccent} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.8 },
  card: { gap: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  chip: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  streak: { borderRadius: radius.lg, padding: spacing.md },
  week: { gap: spacing.sm },
  tiles: { flexDirection: 'row', gap: spacing.sm },
  tile: { flex: 1, borderRadius: radius.lg, paddingVertical: spacing.md, paddingHorizontal: spacing.sm, gap: 2, alignItems: 'center' },
});
