import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';

import { ArabicText } from '@/components/common';
import { useTheme } from '@/theme';

import { NAMES } from '../names';

const turns = (count: number) => Array.from({ length: count }, (_, i) => (i * 360) / count);
/** A small lily pointing outwards, drawn at the top of the circle. */
const LILY = 'M0 -84 C-3.4 -88 -3 -92 0 -98 C3 -92 3.4 -88 0 -84 Z M-1 -84.5 C-6 -85 -7.4 -89 -5.6 -92.4 C-3.6 -90.6 -2 -88 -1 -84.5 Z M1 -84.5 C6 -85 7.4 -89 5.6 -92.4 C3.6 -90.6 2 -88 1 -84.5 Z';
const PETALS = turns(6)
  .map((a) => {
    const [c, s] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
    return `M0 0 Q${(4.6 * c - 2 * s).toFixed(1)} ${(4.6 * s + 2 * c).toFixed(1)} ${(6.2 * c).toFixed(1)} ${(6.2 * s).toFixed(1)} Q${(4.6 * c + 2 * s).toFixed(1)} ${(4.6 * s - 2 * c).toFixed(1)} 0 0 Z`;
  })
  .join(' ');
const SCALLOPS = turns(30).map((a) => {
  const at = (deg: number, r: number) => `${(r * Math.cos((deg * Math.PI) / 180)).toFixed(1)} ${(r * Math.sin((deg * Math.PI) / 180)).toFixed(1)}`;
  return `M${at(a, 53)} Q${at(a + 6, 45)} ${at(a + 12, 53)}`;
}).join(' ');

/** A round ornament with the name of Allah in the middle. Decorative: hidden from screen readers. */
export function NameMedallion({ size }: { size: number }) {
  const { nightInk } = useTheme().brand;
  return (
    <View aria-hidden style={[styles.medallion, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="-100 -100 200 200" style={StyleSheet.absoluteFill}>
        <G fill={nightInk}>
          {turns(36).map((a) => (
            <Path key={a} d={LILY} transform={`rotate(${a})`} />
          ))}
          {turns(24).map((a) => (
            <Path key={a} d={PETALS} transform={`rotate(${a}) translate(0 -68)`} />
          ))}
        </G>
        <G fill="none" stroke={nightInk}>
          <Circle r={82} strokeWidth={1.6} />
          <Circle r={78} strokeWidth={0.7} />
          <Circle r={58} strokeWidth={0.7} />
          <Circle r={55} strokeWidth={1.4} />
          <Path d={SCALLOPS} strokeWidth={1} />
          {turns(24).map((a) => (
            <Circle key={a} r={7.6} strokeWidth={0.6} transform={`rotate(${a}) translate(0 -68)`} />
          ))}
        </G>
      </Svg>
      <ArabicText size={size * 0.24} align="center" allowFontScaling={false} style={[{ color: nightInk, lineHeight: size * 0.5, marginTop: -size * 0.05 }]}>
        {NAMES[0]?.ar}
      </ArabicText>
    </View>
  );
}

const styles = StyleSheet.create({
  medallion: { alignItems: 'center', justifyContent: 'center' },
});
