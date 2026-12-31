import { StyleSheet } from 'react-native';

import { DayBars } from '@/components/cards/DayBars';
import { Tiles } from '@/components/cards/Tiles';
import { AppText, Card } from '@/components/common';
import { useToday } from '@/features/prayer/hooks';
import { useI18n } from '@/i18n';
import { useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';

import { hifzTotals, reviewForecast } from '../forecast';

/** What the coming week asks for, and how much is already learnt. */
export function Forecast() {
  const i18n = useI18n();
  const { t, num } = i18n;
  const today = useToday();
  const passages = useAppSelector((s) => s.hifz.passages);
  if (!passages.length) return null;
  const { verses, strong } = hifzTotals(passages);
  return (
    <Card style={styles.card}>
      <AppText variant="h2" accessibilityRole="header">
        {t('track.forecast')}
      </AppText>
      <DayBars
        format={num}
        bars={reviewForecast(passages, today).map(({ day, count }) => ({ key: day, label: i18n.weekday(day, true), value: count, spoken: t('track.reviewsOn', { date: i18n.dateShort(day), n: count }), strong: day === today }))}
      />
      <Tiles
        items={[
          { label: t('track.memorised'), value: num(verses) },
          { label: t('track.strongParts'), value: num(`${strong}/${passages.length}`) },
        ]}
      />
    </Card>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.md } });
