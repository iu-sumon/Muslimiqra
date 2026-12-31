import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, withTiming } from 'react-native-reanimated';

import { radius, useTheme } from '@/theme';

const WIDTH = 40;
const KNOB = 18;
const GAP = 3;

interface PrayerSwitchProps {
  label: string;
  value: boolean;
  disabled: boolean;
  onPress: () => void;
}

/** A switch small enough for five in a row, which the system's own is not. The whole width of its column can be pressed. */
export function PrayerSwitch({ label, value, disabled, onPress }: PrayerSwitchProps) {
  const { colors, isDark } = useTheme();
  const duration = useReducedMotion() ? 0 : 180;
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateX: withTiming(value ? WIDTH - KNOB - GAP * 2 : 0, { duration }) }],
  }));
  const off = isDark ? colors.textSecondary : colors.surface;
  return (
    <Pressable
      accessibilityRole="switch"
      aria-checked={value}
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.press, disabled && styles.disabled, pressed && styles.pressed]}
    >
      <View style={[styles.track, { backgroundColor: value ? colors.accent : colors.track }]}>
        <Animated.View style={[styles.knob, { backgroundColor: value ? colors.onAccent : off }, slide]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  press: { alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', minHeight: 44 },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.6 },
  track: { width: WIDTH, padding: GAP, borderRadius: radius.pill },
  knob: { width: KNOB, height: KNOB, borderRadius: KNOB / 2 },
});
