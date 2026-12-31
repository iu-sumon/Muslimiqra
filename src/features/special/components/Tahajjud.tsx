import { StyleSheet } from 'react-native';

import { AppText, Card, ChipRow } from '@/components/common';
import { ReminderSwitch } from '@/features/notifications/components/ReminderSwitch';
import { TAHAJJUD_BEFORE, updateNotifications } from '@/features/notifications/slice';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';

import type { Window } from '../windows';

const MINUTE = 60_000;

/** Wakes the person for the last part of the night, whose hours move with the seasons. */
export function Tahajjud({ lastThird }: { lastThird: Window }) {
  const i18n = useI18n();
  const { t } = i18n;
  const dispatch = useAppDispatch();
  const before = useAppSelector((s) => s.notifications.tahajjudBefore);
  const tz = useAppSelector((s) => s.prayer.location.tz);
  const at = before ? new Date(lastThird.to.getTime() - before * MINUTE) : lastThird.from;
  return (
    <Card style={styles.card}>
      <ReminderSwitch id="tahajjud" title={t('track.tahajjud')} subtitle={t('track.tahajjudBody')} last />
      <AppText variant="label">{t('track.tahajjudWhen')}</AppText>
      <ChipRow
        label={t('track.tahajjudWhen')}
        options={TAHAJJUD_BEFORE.map((n) => ({ value: n as number, label: n ? t('track.tahajjudMin', { n }) : t('track.tahajjudThird') }))}
        value={before}
        onChange={(n) => dispatch(updateNotifications({ tahajjudBefore: n }))}
      />
      <AppText variant="caption" color="textSecondary">
        {t('track.tahajjudNext', { time: i18n.timeWithPeriod(at, tz), n: Math.round((lastThird.to.getTime() - at.getTime()) / MINUTE) })}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.md, paddingTop: spacing.xs } });
