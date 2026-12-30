import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { radius, spacing, useTheme } from '@/theme';

import { AppText } from './AppText';
import type { LucideIcon } from './icons';

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  icon?: LucideIcon;
  kind?: 'filled' | 'soft';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function PrimaryButton({ label, onPress, icon: Icon, kind = 'filled', loading, disabled, style }: PrimaryButtonProps) {
  const { colors } = useTheme();
  const filled = kind === 'filled';
  const ink = filled ? colors.onAccent : colors.accentText;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!(disabled || loading), busy: !!loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: filled ? colors.accent : colors.accentSoft, opacity: disabled ? 0.5 : pressed ? 0.8 : 1 },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={ink} size="small" /> : Icon ? <Icon size={19} color={ink} /> : null}
      <AppText variant="title" style={{ color: ink, flexShrink: 1 }}>
        {label}
      </AppText>
    </Pressable>
  );
}

interface IconButtonProps {
  icon: LucideIcon;
  /** Read by screen readers. */
  label: string;
  onPress: () => void;
  size?: number;
  tone?: 'plain' | 'surface' | 'accent';
  /** Colour of a plain icon. */
  ink?: 'text' | 'accent';
  active?: boolean;
  disabled?: boolean;
}

export function IconButton({ icon: Icon, label, onPress, size = 44, tone = 'plain', ink: colour = 'text', active, disabled }: IconButtonProps) {
  const { colors } = useTheme();
  const background = tone === 'accent' ? colors.accent : tone === 'surface' ? colors.surface : 'transparent';
  const ink = tone === 'accent' ? colors.onAccent : active || colour === 'accent' ? colors.accentText : colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!active, disabled: !!disabled }}
      disabled={disabled}
      hitSlop={size < 44 ? (44 - size) / 2 : 0}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconButton,
        {
          width: size,
          height: size,
          backgroundColor: background,
          borderColor: tone === 'surface' ? colors.border : 'transparent',
          opacity: disabled ? 0.35 : pressed ? 0.6 : 1,
        },
      ]}
    >
      <Icon size={size * 0.46} color={ink} fill={active ? ink : 'none'} />
    </Pressable>
  );
}

interface StepperProps {
  value: string;
  onChange: (by: 1 | -1) => void;
  decreaseLabel: string;
  increaseLabel: string;
  canDecrease?: boolean;
  canIncrease?: boolean;
  decreaseIcon: LucideIcon;
  increaseIcon: LucideIcon;
}

export function Stepper(props: StepperProps) {
  const { colors } = useTheme();
  return (
    <View style={[styles.stepper, { backgroundColor: colors.elevated }]}>
      <IconButton icon={props.decreaseIcon} label={props.decreaseLabel} size={40} disabled={props.canDecrease === false} onPress={() => props.onChange(-1)} />
      <AppText variant="label" align="center" style={styles.stepperValue} accessibilityLiveRegion="polite">
        {props.value}
      </AppText>
      <IconButton icon={props.increaseIcon} label={props.increaseLabel} size={40} disabled={props.canIncrease === false} onPress={() => props.onChange(1)} />
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 54,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  iconButton: { borderRadius: radius.pill, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  stepper: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.pill },
  stepperValue: { minWidth: 56 },
});
