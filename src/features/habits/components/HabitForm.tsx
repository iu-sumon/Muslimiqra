import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, PrimaryButton, Stepper } from '@/components/common';
import { Minus, Plus } from '@/components/common/icons';
import { TextField } from '@/components/forms/TextField';
import { useI18n } from '@/i18n';
import { radius, spacing, useTheme } from '@/theme';
import { clamp } from '@/utils/number';

import { HABIT_ICONS } from '../names';
import { EVERY_DAY, ICONS } from '../presets';
import { MAX_TARGET, type Habit } from '../slice';

export type HabitDetails = Pick<Habit, 'title' | 'icon' | 'days' | 'target'>;

/** Name, icon, days and target, for a new habit or an existing one. */
export function HabitForm({ start, onSave }: { start?: HabitDetails; onSave: (details: HabitDetails) => void }) {
  const { t, num, weekdaysShort } = useI18n();
  const { colors } = useTheme();
  const [value, setValue] = useState<HabitDetails>(start ?? { title: '', icon: 'star', days: EVERY_DAY, target: 1 });
  const [tried, setTried] = useState(false);
  const change = (part: Partial<HabitDetails>) => setValue({ ...value, ...part });
  const title = value.title.trim();
  const save = () => {
    setTried(true);
    if (title && value.days.length) onSave({ ...value, title });
  };
  return (
    <>
      <TextField
        label={t('habits.name')}
        placeholder={t('habits.nameHint')}
        value={value.title}
        maxLength={60}
        onChangeText={(text) => change({ title: text })}
        error={tried && !title ? t('habits.nameError') : undefined}
      />
      <View style={styles.group}>
        <AppText variant="label">{t('habits.icon')}</AppText>
        <View style={styles.wrap}>
          {ICONS.map((id, i) => {
            const Icon = HABIT_ICONS[id];
            const on = value.icon === id;
            return (
              <Pressable
                key={id}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                accessibilityLabel={t('habits.iconNumber', { n: i + 1 })}
                onPress={() => change({ icon: id })}
                style={[styles.icon, { backgroundColor: on ? colors.accent : colors.elevated }]}
              >
                <Icon size={20} color={on ? colors.onAccent : colors.text} />
              </Pressable>
            );
          })}
        </View>
      </View>
      <View style={styles.group}>
        <AppText variant="label">{t('habits.days')}</AppText>
        <View style={styles.week}>
          {EVERY_DAY.map((day) => {
            const on = value.days.includes(day);
            return (
              <Pressable
                key={day}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                accessibilityLabel={weekdaysShort[day]}
                onPress={() => change({ days: on ? value.days.filter((d) => d !== day) : [...value.days, day].sort() })}
                style={[styles.day, { backgroundColor: on ? colors.accent : colors.elevated }]}
              >
                <AppText variant="caption" align="center" numberOfLines={1} maxFontSizeMultiplier={1.1} style={{ color: on ? colors.onAccent : colors.text }}>
                  {weekdaysShort[day]}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        {tried && !value.days.length ? (
          <AppText variant="caption" color="danger" accessibilityLiveRegion="polite">
            {t('habits.daysError')}
          </AppText>
        ) : null}
      </View>
      <View style={styles.line}>
        <AppText variant="label" style={styles.flex}>
          {t('habits.target')}
        </AppText>
        <Stepper
          value={num(value.target)}
          onChange={(by) => change({ target: clamp(value.target + by, 1, MAX_TARGET) })}
          canDecrease={value.target > 1}
          canIncrease={value.target < MAX_TARGET}
          decreaseLabel={t('common.decrease')}
          increaseLabel={t('common.increase')}
          decreaseIcon={Minus}
          increaseIcon={Plus}
        />
      </View>
      <PrimaryButton label={t('common.save')} onPress={save} />
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  group: { gap: spacing.sm },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  icon: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  week: { flexDirection: 'row', gap: 4 },
  day: { flex: 1, minHeight: 44, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  line: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
});
