import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useStore } from 'react-redux';

import { AppText, Card, ListRow, PrimaryButton, Screen } from '@/components/common';
import { Check, Database, History, Undo } from '@/components/common/icons';
import { useToday } from '@/features/prayer/hooks';
import { updateSettings } from '@/features/settings/slice';
import { useI18n, type TranslationKey } from '@/i18n';
import { pickBackupFile, saveBackupFile } from '@/services/backupFile';
import { restoreState, type RootState } from '@/store';
import { createBackup, readBackup } from '@/store/persist';
import { useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';
import { toEpochDay } from '@/utils/date';

/** After this many days a new backup is suggested. */
const OLD = 30;

type Status = { key: TranslationKey; error: boolean } | null;

export function BackupScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  const today = useToday();
  const lastBackup = useAppSelector((s) => s.settings.lastBackup);
  const age = lastBackup ? toEpochDay(today) - toEpochDay(lastBackup) : 0;
  const store = useStore<RootState>();
  const [status, setStatus] = useState<Status>(null);
  const [pending, setPending] = useState<ReturnType<typeof readBackup>>(null);

  const run = (task: () => Promise<Status>) => {
    setStatus(null);
    task().then(setStatus, () => setStatus({ key: 'backup.failed', error: true }));
  };
  const exportData = () =>
    run(async () => {
      await saveBackupFile(createBackup(store.getState()));
      store.dispatch(updateSettings({ lastBackup: today }));
      return { key: 'backup.exported', error: false };
    });
  const chooseFile = () =>
    run(async () => {
      const text = await pickBackupFile();
      if (text === null) return null;
      const data = readBackup(text);
      setPending(data);
      return data ? null : { key: 'backup.invalid', error: true };
    });
  const restore = () => {
    if (pending) store.dispatch(restoreState(pending));
    setPending(null);
    setStatus({ key: 'backup.restored', error: false });
  };

  return (
    <Screen title={t('settings.backup')}>
      <AppText color="textSecondary">{t('backup.body')}</AppText>
      <Card style={styles.last}>
        <ListRow
          icon={History}
          title={lastBackup ? t('track.lastBackup', { date: i18n.date(lastBackup) }) : t('track.neverBackup')}
          subtitle={age >= OLD ? t('track.oldBackup', { n: age }) : undefined}
          last
        />
      </Card>
      <Card style={styles.card}>
        <PrimaryButton icon={Database} label={t('backup.export')} onPress={exportData} />
        {pending ? (
          <PrimaryButton icon={Check} label={t('backup.confirm')} onPress={restore} />
        ) : (
          <PrimaryButton kind="soft" icon={Undo} label={t('backup.import')} onPress={chooseFile} />
        )}
        <AppText variant="caption" color="textSecondary">
          {t('backup.importNote')}
        </AppText>
        {status ? (
          <AppText variant="label" color={status.error ? 'danger' : 'accentText'} accessibilityLiveRegion="polite">
            {t(status.key)}
          </AppText>
        ) : null}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.md }, last: { paddingVertical: spacing.xs } });
