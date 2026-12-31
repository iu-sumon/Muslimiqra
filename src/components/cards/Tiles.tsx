import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common';
import { radius, spacing, useTheme } from '@/theme';

/** Short facts side by side inside a card. */
export function Tiles({ items }: { items: { label: string; value: string }[] }) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      {items.map((x) => (
        <View key={x.label} accessible accessibilityLabel={`${x.label}: ${x.value}`} style={[styles.tile, { backgroundColor: colors.elevated }]}>
          <AppText variant="title" align="center" numberOfLines={2} maxFontSizeMultiplier={1.2}>
            {x.value}
          </AppText>
          <AppText variant="caption" color="textSecondary" align="center" maxFontSizeMultiplier={1.15}>
            {x.label}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  tile: { flex: 1, borderRadius: radius.md, paddingVertical: spacing.sm, paddingHorizontal: spacing.xs, justifyContent: 'center' },
});
