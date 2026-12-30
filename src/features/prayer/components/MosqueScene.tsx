import { memo, useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';

import { useTheme, type SkyPeriod } from '@/theme';

import { usePrayerMoment } from '../hooks';

/** The scene is 1600 wide with the mosque in the middle, so phones see the mosque and wide screens the whole skyline. */
const FLOOR = 520;

/** How brightly the mosque is lit from within. */
const LIT: Record<SkyPeriod, number> = { fajr: 0.8, forenoon: 0, dhuhr: 0, asr: 0.25, maghrib: 0.85, isha: 0.9 };
const WINDOW_LIGHT = '#FFDF9A';

/** A pointed dome standing on `y`, `r` wide to each side. */
const dome = (x: number, y: number, r: number) =>
  `M${x - r} ${y} C${x - r * 1.2} ${y - r * 0.72} ${x - r * 0.42} ${y - r * 1.02} ${x} ${y - r * 1.5} C${x + r * 0.42} ${y - r * 1.02} ${x + r * 1.2} ${y - r * 0.72} ${x + r} ${y} Z`;

/** A slim tower with two balconies and a pointed cap. */
const minaret = (x: number, top: number, w: number) => {
  const h = w / 2;
  return [
    `M${x - h} ${FLOOR} V${top + 34} H${x + h} V${FLOOR} Z`,
    `M${x - h - 4} ${top + 34} h${w + 8} v6 h${-(w + 8)} Z`,
    `M${x - h - 4} ${top + 104} h${w + 8} v6 h${-(w + 8)} Z`,
    `M${x - h + 1.5} ${top + 34} V${top + 14} H${x + h - 1.5} V${top + 34} Z`,
    `M${x - h - 0.5} ${top + 15} Q${x - h + 1} ${top + 2} ${x} ${top - 14} Q${x + h - 1} ${top + 2} ${x + h + 0.5} ${top + 15} Z`,
  ].join(' ');
};

/** A crescent on a short pole, the point where domes and towers end. */
const finial = (x: number, y: number, s: number) => `M${x - 0.7} ${y} h1.4 v${-s} h-1.4 Z M${x + s * 0.32} ${y - s * 1.95} A${s * 0.58} ${s * 0.58} 0 1 0 ${x + s * 0.58} ${y - s * 1.35} A${s * 0.46} ${s * 0.46} 0 1 1 ${x + s * 0.32} ${y - s * 1.95} Z`;

const FAR = [
  ...[-700, -470, -262, 250, 455, 690].map((x, i) => `${dome(x, 372 + (i % 2) * 14, 34 - (i % 3) * 5)} M${x - 58} ${FLOOR} V${372 + (i % 2) * 14} H${x + 58} V${FLOOR} Z`),
  ...[-770, -625, -545, -395, -330, 185, 322, 390, 528, 612, 765].map((x, i) => minaret(x, 268 + (i % 3) * 18, 9)),
  minaret(-192, 286, 9),
].join(' ');

const NEAR = [
  dome(0, 330, 74),
  `M-66 ${FLOOR} V328 H66 V${FLOOR} Z`,
  dome(-88, 372, 32),
  dome(88, 372, 32),
  `M-122 ${FLOOR} V371 H122 V${FLOOR} Z`,
  dome(-152, 410, 20),
  dome(152, 410, 20),
  `M-176 ${FLOOR} V409 H176 V${FLOOR} Z`,
  minaret(-124, 214, 15),
  minaret(124, 214, 15),
  finial(0, 220, 11),
  finial(-88, 325, 6),
  finial(88, 325, 6),
  finial(-124, 201, 6),
  finial(124, 201, 6),
].join(' ');

/** Decorative skyline for the sky of Home and the prayer schedule. Fills its parent and is hidden from screen readers. */
export const MosqueScene = memo(function MosqueScene() {
  const { current } = usePrayerMoment();
  const { shade } = useTheme().brand;
  const lit = LIT[current ?? 'forenoon'];
  // Two tabs show a scene, and on the web a gradient's id counts for the whole page.
  const id = useId();
  return (
    // Hidden from screen readers here: on the web, Svg would pass the native-only properties on to the browser.
    <View aria-hidden style={styles.scene}>
      <Svg width="100%" height="100%" viewBox={`-800 0 1600 ${FLOOR}`} preserveAspectRatio="xMidYMax slice">
        <Defs>
          <LinearGradient id={`${id}near`} x1="0" y1="200" x2="0" y2={FLOOR} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={shade} stopOpacity={0.62} />
            <Stop offset="1" stopColor={shade} stopOpacity={0.3} />
          </LinearGradient>
          <LinearGradient id={`${id}far`} x1="0" y1="260" x2="0" y2={FLOOR} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={shade} stopOpacity={0.3} />
            <Stop offset="1" stopColor={shade} stopOpacity={0.12} />
          </LinearGradient>
          <RadialGradient id={`${id}glow`} cx="0" cy="330" r="190" gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={WINDOW_LIGHT} stopOpacity={0.16 * lit} />
            <Stop offset="1" stopColor={WINDOW_LIGHT} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        {lit ? <Circle cx={0} cy={330} r={190} fill={`url(#${id}glow)`} /> : null}
        <Path d={FAR} fill={`url(#${id}far)`} />
        <Path d={NEAR} fill={`url(#${id}near)`} />
      </Svg>
    </View>
  );
});

const styles = StyleSheet.create({ scene: { ...StyleSheet.absoluteFill, pointerEvents: 'none' } });
