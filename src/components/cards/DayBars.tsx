import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common';
import { spacing, useTheme } from '@/theme';

export interface Bar {
  key: string;
  /** Under the bar. */
  label: string;
  value: number;
  /** Read out in place of the bar. */
  spoken: string;
  strong?: boolean;
}

const HEIGHT = 84;

/** One thin bar a day on a shared baseline. Only the highest and the marked bar carry a number, so the row stays readable. */
export function DayBars({ bars, format }: { bars: Bar[]; format: (n: number) => string }) {
  const { colors } = useTheme();
  const top = Math.max(1, ...bars.map((b) => b.value));
  const highest = bars.findIndex((b) => b.value === top);
  return (
    <View style={styles.row}>
      {bars.map((b, i) => (
        <View key={b.key} accessible accessibilityLabel={b.spoken} style={styles.day}>
          <View style={[styles.space, { borderBottomColor: colors.border }]}>
            {b.value > 0 && (i === highest || b.strong) ? (
              <AppText variant="caption" color="textSecondary" align="center" numberOfLines={1} maxFontSizeMultiplier={1.1} style={styles.number}>
                {format(b.value)}
              </AppText>
            ) : null}
            <View style={[styles.bar, { height: b.value ? Math.max(4, (b.value / top) * HEIGHT) : 0, backgroundColor: colors.accent, opacity: b.strong === false ? 0.5 : 1 }]} />
          </View>
          <AppText variant="caption" color={b.strong ? 'text' : 'textSecondary'} align="center" numberOfLines={1} maxFontSizeMultiplier={1.1} style={styles.label}>
            {b.label}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  day: { flex: 1, alignItems: 'center', gap: spacing.xs },
  space: { alignSelf: 'stretch', height: HEIGHT + 24, justifyContent: 'flex-end', alignItems: 'center', borderBottomWidth: 1 },
  bar: { width: 16, maxWidth: '70%', borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  // Wider than its column when it has to be, so a long number is not cut.
  number: { fontSize: 11, lineHeight: 18, marginHorizontal: -12 },
  label: { fontSize: 11, lineHeight: 18 },
});
