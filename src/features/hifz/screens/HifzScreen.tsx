import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { router } from 'expo-router';

import { AppText, BottomSheet, Card, EmptyState, ListRow, PrimaryButton, Screen } from '@/components/common';
import { Brain, Plus } from '@/components/common/icons';
import { getSurahMeta } from '@/content';
import { useToday } from '@/features/prayer/hooks';
import { useI18n } from '@/i18n';
import { useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';
import { toEpochDay } from '@/utils/date';

import { AddPassage } from '../components/AddPassage';
import { Forecast } from '../components/Forecast';
import { INTERVALS } from '../slice';

export function HifzScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  const today = useToday();
  const passages = useAppSelector((s) => s.hifz.passages);
  const [adding, setAdding] = useState(false);
  const sorted = [...passages].sort((a, b) => a.due.localeCompare(b.due) || a.surah - b.surah || a.from - b.from);
  const due = passages.filter((p) => p.due <= today).length;

  return (
    <Screen title={t('hifz.title')} subtitle={passages.length ? (due ? t('hifz.dueCount', { n: due }) : t('hifz.nothingDue')) : undefined}>
      {passages.length ? (
        <Card style={styles.list}>
          {sorted.map((p, i) => {
            const days = toEpochDay(p.due) - toEpochDay(today);
            return (
              <ListRow
                key={p.id}
                title={t('hifz.passage', { surah: i18n.pick(getSurahMeta(p.surah)), from: p.from, to: p.to })}
                subtitle={p.last === null ? t('hifz.notStarted') : t('hifz.strength', { n: p.level + 1, total: INTERVALS.length })}
                value={days <= 0 ? t('hifz.dueNow') : days === 1 ? t('common.tomorrow') : t('common.inDays', { n: days })}
                onPress={() => router.push(`/hifz/${p.id}`)}
                last={i === sorted.length - 1}
              />
            );
          })}
        </Card>
      ) : (
        <EmptyState icon={Brain} title={t('hifz.emptyTitle')} body={t('hifz.empty')} />
      )}
      <PrimaryButton icon={Plus} label={t('hifz.addPassage')} onPress={() => setAdding(true)} />
      <Forecast />
      <Card style={styles.note}>
        <AppText color="textSecondary">{t('hifz.how')}</AppText>
        <AppText>{t('hifz.hadith')}</AppText>
        <AppText variant="caption" color="textSecondary">
          {t('hifz.hadithRef')}
        </AppText>
      </Card>
      <BottomSheet visible={adding} onClose={() => setAdding(false)} title={t('hifz.addPassage')}>
        {adding ? <AddPassage onDone={() => setAdding(false)} /> : null}
      </BottomSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({ list: { paddingVertical: spacing.xs }, note: { gap: spacing.sm } });
