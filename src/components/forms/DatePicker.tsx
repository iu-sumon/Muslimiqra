import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, IconButton } from '@/components/common';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from '@/components/common/icons';
import { useI18n } from '@/i18n';
import { radius, spacing, useTheme } from '@/theme';
import { daysInMonth, makeDateKey, parseDateKey, weekdayOf, type DateKey } from '@/utils/date';

interface DatePickerProps {
  value: DateKey;
  onChange: (day: DateKey) => void;
  min?: DateKey;
  max?: DateKey;
}

/** One month at a time, with arrows for months and for years. */
export function DatePicker({ value, onChange, min, max }: DatePickerProps) {
  const i18n = useI18n();
  const { t, num } = i18n;
  const { colors } = useTheme();
  const [{ year, month }, setView] = useState(() => parseDateKey(value));
  const moved = (by: number) => {
    const index = year * 12 + month - 1 + by;
    return { year: Math.floor(index / 12), month: (index % 12) + 1, day: 1 };
  };
  const allowed = (by: number) => {
    const to = moved(by);
    return (!min || makeDateKey(to.year, to.month, 31) >= min) && (!max || makeDateKey(to.year, to.month, 1) <= max);
  };
  const arrow = (by: number, icon: typeof ChevronLeft, label: string) => <IconButton icon={icon} size={40} label={label} disabled={!allowed(by)} onPress={() => setView(moved(by))} />;
  return (
    <View>
      <View style={styles.head}>
        {arrow(-12, ChevronsLeft, t('track.previousYear'))}
        {arrow(-1, ChevronLeft, t('prayer.previousMonth'))}
        <AppText variant="title" align="center" style={styles.flex} accessibilityLiveRegion="polite">
          {i18n.monthName(month)} {num(year)}
        </AppText>
        {arrow(1, ChevronRight, t('prayer.nextMonth'))}
        {arrow(12, ChevronsRight, t('track.nextYear'))}
      </View>
      <View style={styles.grid}>
        {i18n.weekdaysShort.map((d) => (
          <AppText key={d} variant="caption" color="textSecondary" align="center" numberOfLines={1} maxFontSizeMultiplier={1.1} style={styles.cell}>
            {d}
          </AppText>
        ))}
        {Array.from({ length: weekdayOf(makeDateKey(year, month, 1)) }, (_, i) => (
          <View key={`blank${i}`} style={styles.cell} />
        ))}
        {Array.from({ length: daysInMonth(year, month) }, (_, i) => {
          const day = makeDateKey(year, month, i + 1);
          const on = day === value;
          const off = (!!min && day < min) || (!!max && day > max);
          return (
            <Pressable
              key={day}
              accessibilityRole="button"
              accessibilityLabel={i18n.date(day)}
              aria-selected={on}
              disabled={off}
              onPress={() => onChange(day)}
              style={[styles.cell, styles.day, on && { backgroundColor: colors.accent }, off && styles.off]}
            >
              <AppText variant="label" maxFontSizeMultiplier={1.2} style={{ color: on ? colors.onAccent : colors.text }}>
                {num(i + 1)}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  head: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  // Slightly under a seventh. Android rounds an exact seventh up, and the seventh day then wraps.
  cell: { width: '14.28%', alignItems: 'center' },
  day: { minHeight: 44, justifyContent: 'center', borderRadius: radius.md },
  off: { opacity: 0.3 },
});
