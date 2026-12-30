import { useEffect, useState } from 'react';
import { AppState, Linking, Platform, StyleSheet, View } from 'react-native';

import { AppText, Card, ListRow, PrimaryButton, Screen, SectionHeader, SegmentedControl, Stepper, SwitchRow } from '@/components/common';
import { AlarmClock, Bell, Minus, Plus } from '@/components/common/icons';
import { PRAYERS } from '@/features/prayer/types';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';

import { hasExactAlarmPermission, notificationsSupported, requestExactAlarmPermission, requestNotificationPermission } from '../service';
import { REMINDERS, togglePrayerAlert, toggleReminder, updateNotifications } from '../slice';

const BEFORE = [0, 5, 10, 15, 30] as const;
const TIME_STEP = 30;
const DAY_MINUTES = 24 * 60;

export function NotificationsScreen() {
  const i18n = useI18n();
  const { t, num } = i18n;
  const dispatch = useAppDispatch();
  const state = useAppSelector((s) => s.notifications);
  const [denied, setDenied] = useState(false);
  const [exact, setExact] = useState(true);

  // Permission may change in the system settings while this screen is open.
  useEffect(() => {
    const check = () => void hasExactAlarmPermission().then(setExact, () => undefined);
    check();
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'active') check();
    });
    return () => subscription.remove();
  }, []);

  const setEnabled = async (enabled: boolean) => {
    const granted = !enabled || (await requestNotificationPermission().catch(() => false));
    setDenied(!granted);
    if (granted) dispatch(updateNotifications({ enabled }));
  };

  const timeRow = (key: 'quranAt' | 'duaAt') => (
    <View style={styles.time}>
      <AppText variant="caption" color="textSecondary" style={styles.flex}>
        {t('notify.time')}
      </AppText>
      <Stepper
        value={i18n.clock(state[key])}
        decreaseIcon={Minus}
        increaseIcon={Plus}
        decreaseLabel={`${t('notify.time')}: ${t('common.decrease')}`}
        increaseLabel={`${t('notify.time')}: ${t('common.increase')}`}
        onChange={(by) => dispatch(updateNotifications({ [key]: (state[key] + by * TIME_STEP + DAY_MINUTES) % DAY_MINUTES }))}
      />
    </View>
  );

  return (
    <Screen title={t('settings.notifications')}>
      <Card style={styles.list}>
        <SwitchRow icon={Bell} title={t('notify.master')} subtitle={t('notify.masterBody')} value={state.enabled} onChange={(v) => void setEnabled(v)} last />
        {denied ? (
          <View style={styles.denied}>
            <AppText variant="caption" color="danger" accessibilityLiveRegion="polite">
              {t(notificationsSupported ? 'notify.denied' : 'notify.unsupported')}
            </AppText>
            {notificationsSupported ? <PrimaryButton kind="soft" label={t('notify.openSettings')} onPress={() => void Linking.openSettings()} /> : null}
          </View>
        ) : null}
      </Card>

      {state.enabled ? (
        <>
          {Platform.OS === 'android' && !exact ? (
            <Card style={styles.list}>
              <ListRow
                icon={AlarmClock}
                title={t('notify.exact')}
                subtitle={t('notify.exactBody')}
                onPress={() => void requestExactAlarmPermission().then(setExact, () => undefined)}
                last
              />
            </Card>
          ) : null}

          <SectionHeader title={t('notify.prayers')} />
          <Card style={styles.list}>
            {PRAYERS.map((p, i) => (
              <SwitchRow key={p} title={t(`prayer.${p}`)} value={state.prayers[p]} onChange={() => dispatch(togglePrayerAlert(p))} last={i === PRAYERS.length - 1} />
            ))}
          </Card>
          <AppText variant="title">{t('notify.before')}</AppText>
          <SegmentedControl
            label={t('notify.before')}
            options={BEFORE.map((value) => ({ value: value as number, label: value ? num(value) : t('notify.beforeOff') }))}
            value={state.before}
            onChange={(before) => dispatch(updateNotifications({ before }))}
          />

          <SectionHeader title={t('notify.others')} />
          <Card style={styles.list}>
            {REMINDERS.map((r, i) => (
              <View key={r}>
                <SwitchRow title={t(`notify.${r}`)} value={state.reminders[r]} onChange={() => dispatch(toggleReminder(r))} last={i === REMINDERS.length - 1} />
                {r === 'quran' && state.reminders.quran ? timeRow('quranAt') : null}
                {r === 'dua' && state.reminders.dua ? timeRow('duaAt') : null}
              </View>
            ))}
          </Card>
          <AppText variant="caption" color="textSecondary">
            {t('notify.windowNote')}
          </AppText>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { paddingVertical: spacing.xs },
  time: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm },
  denied: { gap: spacing.md, paddingBottom: spacing.md },
});
