import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { AppText } from '@/components/common';
import { useI18n } from '@/i18n';
import { counterColors, radius, spacing, useTheme } from '@/theme';

import { getRound } from '../round';

interface CounterProps {
  count: number;
  /** 0 means counting without a target. */
  target: number;
  size: number;
  label: string;
  onPress: () => void;
}

/** A large button inside a ring with one part for every count of the round. The whole card can be tapped. */
export function Counter({ count, target, size, label, onPress }: CounterProps) {
  const { t, num } = useI18n();
  const { colors, isDark } = useTheme();
  const reduced = useReducedMotion();
  const warm = counterColors[isDark ? 'dark' : 'light'];
  const { done, left, rounds, parts, filled } = getRound(count, target);
  const shown = target ? done : count;
  const digits = String(shown).length;
  const fontSize = size * (digits > 4 ? 0.17 : digits > 3 ? 0.21 : 0.29);
  const disc = size * 0.74;

  const press = useSharedValue(1);
  const pushed = useAnimatedStyle(() => ({ transform: [{ scale: press.get() }] }));
  const push = (to: number, duration: number) => {
    if (!reduced) press.set(withTiming(to, { duration }));
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('tasbih.countLabel', { name: label, count })}
      accessibilityHint={t('tasbih.tapToCount')}
      onPress={onPress}
      onPressIn={() => push(0.95, 60)}
      onPressOut={() => push(1, 140)}
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
    >
      <View style={[styles.center, styles.still, { width: size, height: size }]}>
        <Ring size={size} parts={parts} filled={filled} track={warm.track} from={warm.from} to={warm.to} />
        <Animated.View style={[styles.center, { width: disc, height: disc, borderRadius: disc / 2, backgroundColor: isDark ? colors.elevated : colors.raised, boxShadow: warm.shadow }, pushed]}>
          <AppText variant="display" allowFontScaling={false} style={[styles.digits, { fontSize, lineHeight: fontSize * 1.3, color: target && !left ? warm.to : colors.text }]}>
            {num(shown)}
          </AppText>
          <AppText variant="label" color="textSecondary" maxFontSizeMultiplier={1.2}>
            {target ? num(`/ ${target}`) : t('tasbih.tapToCount')}
          </AppText>
        </Animated.View>
      </View>
      {target ? (
        <View style={[styles.stats, styles.still, { borderColor: colors.border }]}>
          {([['rounds', rounds], ['left', left], ['total', count]] as const).map(([key, value]) => (
            <View key={key} style={styles.stat}>
              <AppText variant="title" align="center" style={styles.digits}>
                {num(value)}
              </AppText>
              <AppText variant="caption" color="textSecondary" align="center">
                {t(`tasbih.${key}`)}
              </AppText>
            </View>
          ))}
        </View>
      ) : null}
    </Pressable>
  );
}

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

interface RingProps {
  size: number;
  parts: number;
  filled: number;
  track: string;
  from: string;
  to: string;
}

/** Starts at the top and runs clockwise, with the colour changing along the way. */
const Ring = memo(function Ring({ size, parts, filled, track, from, to }: RingProps) {
  const r = 46;
  const step = (2 * Math.PI) / parts;
  // A small space between the parts, in units of the drawing. A single part leaves just a thin opening.
  const gap = Math.min(1.5, step * r * 0.36) / r;
  const at = (angle: number) => `${(50 + r * Math.sin(angle)).toFixed(3)} ${(50 - r * Math.cos(angle)).toFixed(3)}`;
  const [a, b] = [channels(from), channels(to)];
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
      {Array.from({ length: parts }, (_, i) => {
        const [start, end] = [i * step + gap / 2, (i + 1) * step - gap / 2];
        const color = `rgb(${a.map((v, k) => Math.round(v + ((b[k]! - v) * i) / Math.max(1, parts - 1))).join(',')})`;
        return <Path key={i} d={`M${at(start)} A${r} ${r} 0 ${end - start > Math.PI ? 1 : 0} 1 ${at(end)}`} stroke={i < filled ? color : track} strokeWidth={5.2} fill="none" />;
      })}
    </Svg>
  );
});

const styles = StyleSheet.create({
  card: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.xl, padding: spacing.xl, borderWidth: 1, borderRadius: radius.xl },
  center: { alignItems: 'center', justifyContent: 'center' },
  still: { pointerEvents: 'none' },
  digits: { fontVariant: ['tabular-nums'] },
  stats: { flexDirection: 'row', alignSelf: 'stretch', borderTopWidth: 1, paddingTop: spacing.lg },
  stat: { flex: 1, gap: 2 },
});
