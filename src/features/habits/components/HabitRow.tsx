import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common';
import { Check, Plus } from '@/components/common/icons';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';
import type { DateKey } from '@/utils/date';

import { HABIT_ICONS, habitName } from '../names';
import { setDone, type Habit } from '../slice';
import { afterTap, countOn, habitStats } from '../stats';

interface HabitRowProps {
  habit: Habit;
  day: DateKey;
  today: DateKey;
  /** Opens the details. */
  onOpen: () => void;
  last?: boolean;
}

/** A habit with a button that counts it for one day. */
export const HabitRow = memo(function HabitRow({ habit, day, today, onOpen, last }: HabitRowProps) {
  const i18n = useI18n();
  const { t, num } = i18n;
  const { colors } = useTheme();
  const haptics = useHaptics();
  const dispatch = useAppDispatch();
  const log = useAppSelector((s) => s.habits.log);
  const excused = useAppSelector((s) => s.insights.excused);
  const name = habitName(habit, i18n);
  const count = countOn(log, habit.id, day);
  const done = count >= habit.target;
  const { current } = habitStats(habit, log, excused, today);
  const Icon = HABIT_ICONS[habit.icon];
  const details = [habit.target > 1 && t('habits.times', { done: count, target: habit.target }), current > 1 && t('habits.streak', { n: current })].filter(Boolean).join(' · ');

  return (
    <View style={[styles.row, !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={details ? `${name}, ${details}` : name} onPress={onOpen} style={({ pressed }) => [styles.main, pressed && styles.pressed]}>
        <View style={[styles.icon, { backgroundColor: colors.accentSoft }]}>
          <Icon size={20} color={colors.accentText} />
        </View>
        <View style={styles.flex}>
          <AppText variant="label">{name}</AppText>
          {details ? (
            <AppText variant="caption" color="textSecondary">
              {details}
            </AppText>
          ) : null}
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: done }}
        accessibilityLabel={t(done ? 'habits.clearDay' : habit.target > 1 ? 'habits.addOne' : 'habits.markDone', { name })}
        hitSlop={6}
        onPress={() => {
          const next = afterTap(log, habit, day);
          if (next === habit.target) haptics.success();
          else haptics.tap();
          dispatch(setDone({ id: habit.id, day, count: next }));
        }}
        style={({ pressed }) => [styles.mark, { borderColor: done ? colors.accent : colors.textSecondary, backgroundColor: done ? colors.accent : count ? colors.accentSoft : 'transparent' }, pressed && styles.pressed]}
      >
        {done ? (
          <Check size={20} color={colors.onAccent} strokeWidth={3} />
        ) : count ? (
          <AppText variant="label" color="accentText" maxFontSizeMultiplier={1.2}>
            {num(count)}
          </AppText>
        ) : habit.target > 1 ? (
          <Plus size={18} color={colors.textSecondary} />
        ) : null}
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 64, paddingVertical: spacing.sm },
  icon: { width: 40, height: 40, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  mark: { width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
});
