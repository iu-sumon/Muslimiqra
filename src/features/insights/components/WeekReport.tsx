import { StyleSheet, View } from 'react-native';

import { AppText, Card, PrimaryButton } from '@/components/common';
import { Share } from '@/components/common/icons';
import { useToday } from '@/features/prayer/hooks';
import { useI18n } from '@/i18n';
import { shareText } from '@/services/share';
import { useAppSelector } from '@/store/hooks';
import { spacing, useTheme } from '@/theme';
import { addDays } from '@/utils/date';

import { weeklyReport } from '../report';

/** This week beside the last one, with a summary to share if the person wants to. */
export function WeekReport() {
  const i18n = useI18n();
  const { t } = i18n;
  const { colors } = useTheme();
  const today = useToday();
  const prayer = useAppSelector((s) => s.prayer);
  const tasbih = useAppSelector((s) => s.tasbih);
  const amal = useAppSelector((s) => s.amal);
  const khatm = useAppSelector((s) => s.khatm);
  const habits = useAppSelector((s) => s.habits);
  const rows = weeklyReport({ prayer, tasbih, amal, khatm, habits }, today);
  const share = () => {
    const lines = rows.map((r) => `${t(`track.report_${r.key}`)}: ${i18n.decimal(r.now)}`);
    shareText([t('track.reportTitle'), `${i18n.dateShort(addDays(today, -6))} – ${i18n.date(today)}`, '', ...lines].join('\n'));
  };
  return (
    <Card style={styles.card}>
      <View>
        <AppText variant="title" accessibilityRole="header">
          {t('track.reportTitle')}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {t('track.reportBody')}
        </AppText>
      </View>
      {rows.map((r) => {
        const change = r.now - r.before;
        const name = t(`track.report_${r.key}`);
        const words = change === 0 ? t('track.same') : t(change > 0 ? 'track.more' : 'track.less', { n: i18n.decimal(Math.abs(change)) });
        return (
          <View key={r.key} accessible accessibilityLabel={`${name}: ${i18n.decimal(r.now)}, ${words}`} style={styles.row}>
            <AppText variant="label" style={styles.flex}>
              {name}
            </AppText>
            <AppText variant="title">{i18n.decimal(r.now)}</AppText>
            <AppText variant="caption" align="right" style={[styles.change, { color: change > 0 ? colors.accentText : colors.textSecondary }]}>
              {words}
            </AppText>
          </View>
        );
      })}
      <PrimaryButton kind="soft" icon={Share} label={t('track.shareReport')} onPress={share} />
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 32 },
  change: { minWidth: 84 },
});
