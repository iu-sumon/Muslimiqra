import { StyleSheet } from 'react-native';

import { DayBars } from '@/components/cards/DayBars';
import { Tiles } from '@/components/cards/Tiles';
import { AppText, Card, ChipRow, ProgressBar } from '@/components/common';
import { useToday } from '@/features/prayer/hooks';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';

import { setGoal } from '../slice';
import { tasbihStats } from '../stats';

const GOALS = [0, 100, 300, 500, 1000] as const;

/** The week at a glance, and a goal for each day. */
export function TasbihStats() {
  const i18n = useI18n();
  const { t, num } = i18n;
  const dispatch = useAppDispatch();
  const today = useToday();
  const { history, goal } = useAppSelector((s) => s.tasbih);
  const { week, total, best } = tasbihStats(history, today);
  const done = week[6]?.count ?? 0;
  return (
    <>
      <AppText variant="label">{t('track.goal')}</AppText>
      <ChipRow label={t('track.goal')} options={GOALS.map((value) => ({ value: value as number, label: value ? num(value) : t('track.goalOff') }))} value={goal} onChange={(n) => dispatch(setGoal(n))} />
      {goal ? (
        <>
          <ProgressBar value={done / goal} />
          <AppText variant="caption" color="textSecondary">
            {t('track.goalLine', { done, goal })}
          </AppText>
        </>
      ) : null}
      {total ? (
        <Card style={styles.card}>
          <AppText variant="title">{t('track.lastWeek')}</AppText>
          <DayBars
            format={i18n.decimal}
            bars={week.map(({ day, count }) => ({ key: day, label: i18n.weekday(day, true), value: count, spoken: `${i18n.dateShort(day)}: ${i18n.decimal(count)}`, strong: day === today }))}
          />
          <Tiles
            items={[
              { label: t('track.allTime'), value: i18n.decimal(total) },
              { label: t('track.bestDay'), value: i18n.decimal(best) },
            ]}
          />
        </Card>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.md, paddingHorizontal: 0 } });
