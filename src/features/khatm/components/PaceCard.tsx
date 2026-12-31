import { StyleSheet } from 'react-native';

import { DayBars } from '@/components/cards/DayBars';
import { Tiles } from '@/components/cards/Tiles';
import { AppText, Card } from '@/components/common';
import { lastDays } from '@/features/insights/stats';
import { useToday } from '@/features/prayer/hooks';
import { useI18n } from '@/i18n';
import { useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';

import { readingPace } from '../pace';

/** Pages read this week, and where that pace leads. */
export function PaceCard() {
  const i18n = useI18n();
  const { t, num } = i18n;
  const today = useToday();
  const khatm = useAppSelector((s) => s.khatm);
  const { average, finish, ahead } = readingPace(khatm, today);
  if (!finish) return null;
  return (
    <Card style={styles.card}>
      <AppText variant="h2" accessibilityRole="header">
        {t('track.pace')}
      </AppText>
      <DayBars
        format={num}
        bars={lastDays(today, 7).map((d) => ({ key: d, label: i18n.weekday(d, true), value: khatm.log[d] ?? 0, spoken: `${i18n.dateShort(d)}: ${t('ramadan.pages', { n: khatm.log[d] ?? 0 })}`, strong: d === today }))}
      />
      <Tiles
        items={[
          { label: t('track.paceAverage'), value: t('ramadan.pages', { n: average.toFixed(1).replace('.0', '') }) },
          { label: t('track.paceFinish'), value: i18n.dateShort(finish) },
        ]}
      />
      <AppText color="textSecondary">{ahead === 0 ? t('track.onTime') : t(ahead > 0 ? 'track.early' : 'track.behind', { n: Math.abs(ahead) })}</AppText>
    </Card>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.md } });
