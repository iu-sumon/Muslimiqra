import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, PrimaryButton, Stepper } from '@/components/common';
import { Minus, Pencil, Plus, Trash } from '@/components/common/icons';
import { heatmapRows } from '@/features/insights/stats';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';
import type { DateKey } from '@/utils/date';

import { removeHabit, setDone, type Habit } from '../slice';
import { countOn, habitStats, isDone, isDue } from '../stats';

import { HabitReminder } from './HabitReminder';

const WEEKS = 5;
const CONFIRM_MS = 3000;

/** How a habit has been going, with the ways to change or delete it. */
export function HabitDetails({ habit, day, today, onEdit, onClose }: { habit: Habit; day: DateKey; today: DateKey; onEdit: () => void; onClose: () => void }) {
  const i18n = useI18n();
  const { t, num } = i18n;
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const log = useAppSelector((s) => s.habits.log);
  const excused = useAppSelector((s) => s.insights.excused);
  const [confirming, setConfirming] = useState(false);
  useEffect(() => {
    if (!confirming) return;
    const timer = setTimeout(() => setConfirming(false), CONFIRM_MS);
    return () => clearTimeout(timer);
  }, [confirming]);

  const { current, best, done, total } = habitStats(habit, log, excused, today);
  const count = countOn(log, habit.id, day);
  const rows = heatmapRows(today, WEEKS);
  const weeks = Array.from({ length: WEEKS }, (_, week) => rows.map((row) => row[week] ?? null));
  const facts = [
    { label: t('habits.current'), value: num(current) },
    { label: t('habits.best'), value: num(best) },
    { label: t('habits.month'), value: num(`${done}/${total}`) },
  ];
  return (
    <>
      <View style={styles.facts}>
        {facts.map((x) => (
          <View key={x.label} accessible style={[styles.fact, { backgroundColor: colors.elevated }]}>
            <AppText variant="h2" align="center" numberOfLines={1} maxFontSizeMultiplier={1.2}>
              {x.value}
            </AppText>
            <AppText variant="caption" color="textSecondary" align="center">
              {x.label}
            </AppText>
          </View>
        ))}
      </View>
      {habit.target > 1 && isDue(habit, day) ? (
        <View style={styles.line}>
          <AppText variant="label" style={styles.flex}>
            {day === today ? t('common.today') : i18n.dateShort(day)}
          </AppText>
          <Stepper
            value={t('habits.times', { done: count, target: habit.target })}
            onChange={(by) => dispatch(setDone({ id: habit.id, day, count: count + by }))}
            canDecrease={count > 0}
            canIncrease={count < habit.target}
            decreaseLabel={t('common.decrease')}
            increaseLabel={t('common.increase')}
            decreaseIcon={Minus}
            increaseIcon={Plus}
          />
        </View>
      ) : null}
      <View style={styles.group}>
        <AppText variant="label">{t('habits.weeks')}</AppText>
        <View style={styles.week}>
          {i18n.weekdaysShort.map((name) => (
            <AppText key={name} variant="caption" color="textSecondary" align="center" numberOfLines={1} maxFontSizeMultiplier={1.1} style={styles.flex}>
              {name}
            </AppText>
          ))}
        </View>
        {weeks.map((week, i) => (
          <View key={i} style={styles.week}>
            {week.map((d, j) => {
              if (!d) return <View key={j} style={styles.cell} />;
              const due = isDue(habit, d);
              const complete = due && isDone(log, habit, d);
              return (
                <View
                  key={j}
                  accessible
                  accessibilityLabel={`${i18n.date(d)}: ${t(complete ? 'habits.dayDone' : due ? 'habits.dayMissed' : 'habits.dayOff')}`}
                  style={[styles.cell, { backgroundColor: complete ? colors.accent : due ? colors.track : 'transparent', borderColor: d === today ? colors.text : due ? 'transparent' : colors.border }]}
                >
                  <AppText variant="caption" maxFontSizeMultiplier={1.1} style={{ color: complete ? colors.onAccent : due ? colors.text : colors.textSecondary }}>
                    {num(Number(d.slice(8)))}
                  </AppText>
                </View>
              );
            })}
          </View>
        ))}
        {excused.length ? (
          <AppText variant="caption" color="textSecondary">
            {t('habits.excused')}
          </AppText>
        ) : null}
      </View>
      <HabitReminder habit={habit} />
      <View style={styles.line}>
        <PrimaryButton kind="soft" icon={Pencil} label={t('habits.edit')} onPress={onEdit} style={styles.flex} />
        <PrimaryButton
          kind="soft"
          icon={Trash}
          label={t('habits.remove')}
          onPress={() => {
            if (!confirming) return setConfirming(true);
            onClose();
            dispatch(removeHabit(habit.id));
          }}
          style={styles.flex}
        />
      </View>
      {confirming ? (
        <AppText color="danger" align="center" accessibilityLiveRegion="polite">
          {t('habits.removeAgain')}
        </AppText>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  group: { gap: spacing.xs },
  facts: { flexDirection: 'row', gap: spacing.sm },
  fact: { flex: 1, borderRadius: radius.md, paddingVertical: spacing.md, paddingHorizontal: 4 },
  line: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  week: { flexDirection: 'row', gap: 4 },
  cell: { flex: 1, height: 34, borderRadius: radius.sm, borderWidth: 1.5, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
});
