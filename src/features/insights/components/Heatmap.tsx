import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common';
import { PRAYERS } from '@/features/prayer/types';
import { useI18n } from '@/i18n';
import { useAppSelector } from '@/store/hooks';
import { spacing, useTheme } from '@/theme';
import type { DateKey } from '@/utils/date';

import { heatmapRows } from '../stats';

const WEEKS = 12;

export function Heatmap({ today, onSelect }: { today: DateKey; onSelect: (day: DateKey) => void }) {
  const i18n = useI18n();
  const { t } = i18n;
  const { colors, isDark, brand } = useTheme();
  const steps = brand.heat[isDark ? 'dark' : 'light'];
  const log = useAppSelector((s) => s.prayer.log);
  const excused = useAppSelector((s) => s.insights.excused);
  return (
    <View style={styles.wrap}>
      <View>
        {heatmapRows(today, WEEKS).map((row, weekday) => (
          <View key={weekday} style={styles.row}>
            <AppText variant="caption" color="textSecondary" numberOfLines={1} maxFontSizeMultiplier={1.1} style={styles.weekday}>
              {i18n.weekdaysShort[weekday]}
            </AppText>
            {row.map((day, week) => {
              if (!day) return <View key={week} style={styles.slot} />;
              const done = log[day]?.length ?? 0;
              const isExcused = excused.includes(day);
              return (
                <Pressable
                  key={week}
                  accessibilityRole="button"
                  accessibilityLabel={`${i18n.date(day)}: ${isExcused ? t('insights.excused') : t('insights.ofFive', { n: done })}`}
                  onPress={() => onSelect(day)}
                  style={styles.slot}
                >
                  <View
                    style={[
                      styles.cell,
                      isExcused ? { borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.textSecondary } : { backgroundColor: steps[done] },
                      day === today && !isExcused && { borderWidth: 2, borderColor: colors.text },
                    ]}
                  />
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
      <View style={styles.legend}>
        <AppText variant="caption" color="textSecondary">
          {i18n.num(0)}
        </AppText>
        {steps.map((c) => (
          <View key={c} style={[styles.key, { backgroundColor: c }]} />
        ))}
        <AppText variant="caption" color="textSecondary">
          {t('insights.legend', { n: PRAYERS.length })}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center' },
  weekday: { width: 40 },
  slot: { flex: 1, height: 26, padding: 1.5 },
  cell: { flex: 1, borderRadius: 5 },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  key: { width: 14, height: 14, borderRadius: 4 },
});
