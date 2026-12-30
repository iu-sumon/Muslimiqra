import { memo } from 'react';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { palette, useTheme } from '@/theme';

import { BAR_CORNER, barPath, edgePath, HUMP_RADIUS, RISE, TINT } from './glass';

const BLUR = 60;

/** Tinted glass in the shape of the bar: a blur of the page behind it, the colour, a sheen and a lit edge. */
export const BarGlass = memo(function BarGlass({ width, height }: { width: number; height: number }) {
  const { bar } = useTheme().brand;
  // Android can only blur views that are wrapped in a BlurTargetView, so there the glass is clear instead.
  const [top, bottom] = Platform.OS === 'android' ? TINT.clear : TINT.blurred;
  return (
    <View style={styles.fill}>
      <Blur width={width} height={height} />
      <Svg width={width} height={height} style={styles.fill}>
        <Defs>
          <LinearGradient id="bar-tint" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={bar.top} stopOpacity={top} />
            <Stop offset="1" stopColor={bar.bottom} stopOpacity={bottom} />
          </LinearGradient>
          <LinearGradient id="bar-sheen" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={palette.white} stopOpacity={0.24} />
            <Stop offset="0.5" stopColor={palette.white} stopOpacity={0} />
          </LinearGradient>
          <LinearGradient id="bar-edge" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={bar.edge} stopOpacity={0.7} />
            <Stop offset="1" stopColor={bar.edge} stopOpacity={0.12} />
          </LinearGradient>
        </Defs>
        <Path d={barPath(width, height)} fill="url(#bar-tint)" />
        <Path d={barPath(width, height)} fill="url(#bar-sheen)" />
        <Path d={edgePath(width)} fill="none" stroke="url(#bar-edge)" strokeWidth={1.2} />
      </Svg>
    </View>
  );
});

function Blur({ width, height }: { width: number; height: number }) {
  if (Platform.OS === 'android') return null;
  if (Platform.OS === 'web') {
    // Cut on the blur itself: a clip on any parent would hide the page from it. React Native has no type for this.
    const clip = { clipPath: `path("${barPath(width, height)}")` } as ViewStyle;
    return <BlurView intensity={BLUR} style={[styles.fill, clip]} />;
  }
  return (
    <>
      <View style={[styles.humpWindow, { left: width / 2 - HUMP_RADIUS }]}>
        <BlurView intensity={BLUR} style={styles.hump} />
      </View>
      <BlurView intensity={BLUR} style={styles.body} />
    </>
  );
}

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFill, pointerEvents: 'none' },
  humpWindow: { position: 'absolute', top: 0, width: HUMP_RADIUS * 2, height: RISE, overflow: 'hidden' },
  hump: { width: HUMP_RADIUS * 2, height: HUMP_RADIUS * 2, borderRadius: HUMP_RADIUS, overflow: 'hidden' },
  body: { position: 'absolute', top: RISE, left: 0, right: 0, bottom: 0, borderTopLeftRadius: BAR_CORNER, borderTopRightRadius: BAR_CORNER, overflow: 'hidden' },
});
