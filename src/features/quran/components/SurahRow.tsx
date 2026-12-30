import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, ArabicText } from '@/components/common';
import { palette, spacing, useTheme } from '@/theme';

interface SurahRowProps {
  /** Shown in the diamond, already in the interface's digits. */
  badge: string;
  title: string;
  subtitle: string;
  arabic?: string;
  selected?: boolean;
  onPress: () => void;
}

export const SurahRow = memo(function SurahRow({ badge, title, subtitle, arabic, selected, onPress }: SurahRowProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      aria-selected={selected}
      onPress={onPress}
      style={({ pressed }) => [styles.row, { borderBottomColor: colors.border, opacity: pressed ? 0.6 : 1 }]}
    >
      <View style={styles.badge}>
        <View style={[styles.diamond, selected && { backgroundColor: colors.accentSoft }]} />
        <AppText variant="caption" maxFontSizeMultiplier={1.1} style={[styles.number, { fontSize: badge.length > 2 ? 11 : 13 }]}>
          {badge}
        </AppText>
      </View>
      <View style={styles.flex}>
        <AppText variant="title" color={selected ? 'accentText' : 'text'}>
          {title}
        </AppText>
        <AppText variant="caption" color="textSecondary" numberOfLines={2}>
          {subtitle}
        </AppText>
      </View>
      {arabic ? (
        <ArabicText size={23} style={styles.arabic}>
          {arabic}
        </ArabicText>
      ) : null}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 74, borderBottomWidth: StyleSheet.hairlineWidth },
  badge: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center' },
  diamond: { position: 'absolute', width: 31, height: 31, borderRadius: 4, borderWidth: 1.5, borderColor: palette.brass, transform: [{ rotate: '45deg' }] },
  number: { lineHeight: 20 },
  // Amiri Quran sets its letters low in the line.
  arabic: { lineHeight: 46, marginTop: -8 },
});
