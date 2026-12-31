import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { AppText, Card, ProgressBar, SectionHeader } from '@/components/common';
import { useToday } from '@/features/prayer/hooks';
import { useI18n } from '@/i18n';
import { useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';

import { dayProgress } from '../stats';
import { HabitRow } from './HabitRow';

const SHOWN = 5;

/** Today's habits on Home. Nothing until there is a habit for today. */
export const TodayHabits = memo(function TodayHabits() {
  const { t } = useI18n();
  const today = useToday();
  const { list, log } = useAppSelector((s) => s.habits);
  const { due, done } = dayProgress(list, log, today);
  if (!due.length) return null;
  const open = () => router.push('/habits');
  return (
    <Card style={styles.card}>
      <View>
        <SectionHeader title={t('habits.home')} action={t('common.seeAll')} onAction={open} />
        <AppText variant="caption" color="textSecondary">
          {t('habits.progress', { done, total: due.length })}
        </AppText>
      </View>
      <ProgressBar value={done / due.length} />
      <View>
        {due.slice(0, SHOWN).map((h, i, all) => (
          <HabitRow key={h.id} habit={h} day={today} today={today} onOpen={open} last={i === all.length - 1} />
        ))}
      </View>
    </Card>
  );
});

const styles = StyleSheet.create({ card: { gap: spacing.md, paddingTop: spacing.sm, paddingBottom: spacing.sm } });
