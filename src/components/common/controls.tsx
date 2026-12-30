import { Platform, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';

import { radius, spacing, useTheme } from '@/theme';

import { AppText } from './AppText';
import { Check, type LucideIcon } from './icons';
import { ListRow } from './layout';

export interface Option<T> {
  value: T;
  label: string;
}

interface SegmentedProps<T> {
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
  label?: string;
}

export function SegmentedControl<T extends string | number>({ options, value, onChange, label }: SegmentedProps<T>) {
  const { colors } = useTheme();
  return (
    <View accessibilityRole="tablist" accessibilityLabel={label} style={[styles.segments, { backgroundColor: colors.elevated }]}>
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(o.value)}
            style={[styles.segment, selected && { backgroundColor: colors.raised, boxShadow: '0 1px 4px rgba(10,20,60,0.16)' }]}
          >
            <AppText variant="label" align="center" numberOfLines={1} style={{ color: selected ? colors.text : colors.textSecondary }}>
              {o.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Horizontally scrolling choices, for sets too long for a segmented control. */
export function ChipRow<T extends string | number>({ options, value, onChange, label }: SegmentedProps<T>) {
  const { colors } = useTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityLabel={label} style={styles.chipRow} contentContainerStyle={styles.chips}>
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(o.value)}
            style={[
              styles.chip,
              { backgroundColor: selected ? colors.accent : colors.surface, borderColor: selected ? colors.accent : colors.border },
            ]}
          >
            <AppText variant="label" style={{ color: selected ? colors.onAccent : colors.text }}>
              {o.label}
            </AppText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

interface SwitchRowProps {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  value: boolean;
  onChange: (value: boolean) => void;
  last?: boolean;
}

interface ToggleProps {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}

export function Toggle({ label, value, onChange }: ToggleProps) {
  const { colors } = useTheme();
  // React Native Web ignores thumbColor while the switch is on.
  const web = Platform.OS === 'web' ? { activeThumbColor: colors.onAccent } : null;
  return (
    <Switch
      accessibilityLabel={label}
      value={value}
      onValueChange={onChange}
      trackColor={{ true: colors.accent, false: colors.track }}
      thumbColor={value ? colors.onAccent : colors.textSecondary}
      ios_backgroundColor={colors.track}
      {...web}
    />
  );
}

export function SwitchRow({ value, onChange, ...row }: SwitchRowProps) {
  return (
    <ListRow
      {...row}
      right={
        <Toggle label={row.title} value={value} onChange={onChange} />
      }
    />
  );
}

export function RadioList<T extends string | number>({ options, value, onChange }: SegmentedProps<T>) {
  const { colors } = useTheme();
  return (
    <View accessibilityRole="radiogroup">
      {options.map((o, i) => (
        <ListRow
          key={o.value}
          title={o.label}
          selected={o.value === value}
          onPress={() => onChange(o.value)}
          last={i === options.length - 1}
          right={o.value === value ? <Check size={20} color={colors.accentText} /> : <View style={styles.checkSpace} />}
        />
      ))}
    </View>
  );
}

export function Checkbox({ checked, size = 26 }: { checked: boolean; size?: number }) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.checkbox,
        {
          width: size,
          height: size,
          borderColor: checked ? colors.accent : colors.textSecondary,
          backgroundColor: checked ? colors.accent : 'transparent',
        },
      ]}
    >
      {checked ? <Check size={size * 0.62} color={colors.onAccent} strokeWidth={3} /> : null}
    </View>
  );
}

export function ProgressBar({ value, height = 8 }: { value: number; height?: number }) {
  const { colors } = useTheme();
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      style={{ height, borderRadius: height / 2, backgroundColor: colors.track, overflow: 'hidden' }}
    >
      <View style={{ width: `${percent}%`, height, borderRadius: height / 2, backgroundColor: colors.accent }} />
    </View>
  );
}

const styles = StyleSheet.create({
  segments: { flexDirection: 'row', borderRadius: radius.md, padding: 4 },
  segment: { flex: 1, minHeight: 40, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  // A horizontal ScrollView otherwise grows to fill a flex column.
  chipRow: { flexGrow: 0, flexShrink: 0 },
  chips: { gap: spacing.sm, paddingRight: spacing.lg },
  chip: { minHeight: 42, justifyContent: 'center', paddingHorizontal: spacing.lg, borderRadius: radius.pill, borderWidth: 1 },
  checkSpace: { width: 20 },
  checkbox: { borderRadius: radius.pill, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
});
