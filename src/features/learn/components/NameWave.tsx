import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { AppText } from '@/components/common';
import shapes from '@/content/names-audio.json';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

import { useNamePlayer } from '../namePlayer';

const HEIGHT = 84;
const MIDDLE = HEIGHT / 2;
const STEP = 1.5;
/** Pixels from one crest to the next. */
const CREST = 13;

/** A line that swings as wide as the voice is loud at that moment of the recording. */
function wavePath(levels: number[], width: number, strength: number) {
  const parts: string[] = [];
  for (let x = 0; x <= width; x += STEP) {
    const at = (x / width) * (levels.length - 1);
    const i = Math.floor(at);
    const level = (levels[i] ?? 0) + ((levels[i + 1] ?? levels[i] ?? 0) - (levels[i] ?? 0)) * (at - i);
    parts.push(`${parts.length ? 'L' : 'M'}${x.toFixed(1)} ${(MIDDLE - Math.sin((x / CREST) * 2 * Math.PI) * (level / 100) * (MIDDLE - 3) * strength).toFixed(1)}`);
  }
  return parts.join(' ');
}

const useClock = () => {
  const { num } = useI18n();
  return (seconds: number) => num(`${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`);
};

/** The recording of the name on screen, filling up as it plays. */
export function NameWave({ id }: { id: number }) {
  const { nightInk } = useTheme().brand;
  const { t } = useI18n();
  const clock = useClock();
  const time = useNamePlayer('time');
  const [width, setWidth] = useState(0);
  const { seconds, levels } = shapes[id - 1] ?? { seconds: 1, levels: [] };
  const [strong, faint] = useMemo(() => (width ? [wavePath(levels, width, 1), wavePath(levels, width, 0.45)] : ['', '']), [levels, width]);

  const filled = useSharedValue(0);
  useEffect(() => {
    // Glides between the reports of the player, and jumps back at once when a name starts.
    const target = Math.min(1, time / seconds) * width;
    filled.value = time < 0.15 ? target : withTiming(target, { duration: 110, easing: Easing.linear });
  }, [time, seconds, width, filled]);
  const mask = useAnimatedStyle(() => ({ width: filled.value }));

  const line = (opacity: number) => (
    <Svg width={width} height={HEIGHT}>
      <Path d={faint} stroke={nightInk} strokeOpacity={opacity * 0.5} strokeWidth={1.2} fill="none" />
      <Path d={strong} stroke={nightInk} strokeOpacity={opacity} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" fill="none" />
    </Svg>
  );
  return (
    <View accessible accessibilityLabel={t('names.position', { at: clock(Math.min(time, seconds)), of: clock(Math.ceil(seconds)) })} style={styles.row}>
      <AppText variant="caption" maxFontSizeMultiplier={1.2} style={[styles.time, { color: nightInk }]}>
        {clock(Math.min(time, seconds))}
      </AppText>
      <View style={styles.wave} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width ? (
          <>
            {line(0.36)}
            <Animated.View style={[styles.filled, mask]}>{line(1)}</Animated.View>
          </>
        ) : null}
      </View>
      <AppText variant="caption" maxFontSizeMultiplier={1.2} style={[styles.time, { color: nightInk }]}>
        {clock(Math.ceil(seconds))}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, width: '100%', maxWidth: 460, alignSelf: 'center' },
  wave: { flex: 1, height: HEIGHT },
  filled: { position: 'absolute', left: 0, top: 0, bottom: 0, overflow: 'hidden' },
  time: { minWidth: 38, textAlign: 'center' },
});
