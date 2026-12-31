import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { AppText, Stepper, SwitchRow } from '@/components/common';
import { AlarmClock, Minus, Plus } from '@/components/common/icons';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';

import { setHabitReminder, type Habit } from '../slice';

const STEP = 15;
const DAY_MINUTES = 24 * 60;
const FIRST = 20 * 60;

export function HabitReminder({ habit }: { habit: Habit }) {
  const i18n = useI18n();
  const { t } = i18n;
  const dispatch = useAppDispatch();
  const enabled = useAppSelector((s) => s.notifications.enabled);
  const { id, remindAt } = habit;
  return (
    <View>
      <SwitchRow
        icon={AlarmClock}
        title={t('track.habitReminder')}
        subtitle={t('track.habitReminderBody')}
        value={enabled && remindAt !== null}
        onChange={(on) => {
          dispatch(setHabitReminder({ id, at: on ? (remindAt ?? FIRST) : null }));
          // Permission is asked for on the notifications page.
          if (on && !enabled) router.push('/settings/notifications');
        }}
        last
      />
      {enabled && remindAt !== null ? (
        <View style={styles.time}>
          <AppText variant="label" style={styles.flex}>
            {t('notify.time')}
          </AppText>
          <Stepper
            value={i18n.clock(remindAt)}
            decreaseIcon={Minus}
            increaseIcon={Plus}
            decreaseLabel={`${t('notify.time')}: ${t('common.decrease')}`}
            increaseLabel={`${t('notify.time')}: ${t('common.increase')}`}
            onChange={(by) => dispatch(setHabitReminder({ id, at: (remindAt + by * STEP + DAY_MINUTES) % DAY_MINUTES }))}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 }, time: { flexDirection: 'row', alignItems: 'center', gap: spacing.md } });
