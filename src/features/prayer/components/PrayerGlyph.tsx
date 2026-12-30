import Svg, { Circle, Path } from 'react-native-svg';

import { palette } from '@/theme';

import type { PrayerName } from '../types';

const AMBER = '#F59A23';
const EMBER = '#F07A2B';

/** Rays around (24, y), from `from` to `to` degrees, where 90 points up. */
const rays = (y: number, inner: number, outer: number, from: number, to: number, step: number) => {
  const parts: string[] = [];
  for (let a = from; a <= to; a += step) {
    const [c, s] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
    parts.push(`M${(24 + inner * c).toFixed(1)} ${(y - inner * s).toFixed(1)} L${(24 + outer * c).toFixed(1)} ${(y - outer * s).toFixed(1)}`);
  }
  return parts.join(' ');
};
const half = (y: number, r: number) => `M${24 - r} ${y} A${r} ${r} 0 0 1 ${24 + r} ${y} Z`;

const FULL_RAYS = rays(24, 14.5, 20, 0, 330, 30);
const DAWN_RAYS = rays(28, 14.5, 20, 0, 180, 30);
const LOW_RAYS = rays(33, 14, 19.5, 15, 165, 25);
const DUSK_RAYS = rays(32, 11.5, 15.5, 0, 180, 20);
const STAR = 'M0 -4.6 L1.3 -1.4 L4.6 0 L1.3 1.4 L0 4.6 L-1.3 1.4 L-4.6 0 L-1.3 -1.4 Z';

/** Where the sun stands at each prayer. `horizon` colours the ground lines. Decorative: a label always stands beside it. */
export function PrayerGlyph({ name, size, horizon }: { name: PrayerName; size: number; horizon: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      {name === 'fajr' ? (
        <>
          <Path d={DAWN_RAYS} stroke={palette.gold} strokeWidth={2.8} strokeLinecap="round" />
          <Path d={half(30, 11)} fill={palette.gold} />
          <Path d="M5 34 H43 M11 39 H37 M17 44 H31" stroke={horizon} strokeWidth={2.4} strokeLinecap="round" />
        </>
      ) : name === 'dhuhr' ? (
        <>
          <Path d={FULL_RAYS} stroke={palette.gold} strokeWidth={2.8} strokeLinecap="round" />
          <Circle cx={24} cy={24} r={10.5} fill={palette.gold} />
        </>
      ) : name === 'asr' ? (
        <>
          <Path d={LOW_RAYS} stroke={AMBER} strokeWidth={2.8} strokeLinecap="round" />
          <Path d={half(35, 11)} fill={AMBER} />
          <Path d="M7 39.5 H41" stroke={horizon} strokeWidth={2.4} strokeLinecap="round" />
        </>
      ) : name === 'maghrib' ? (
        <>
          <Path d={DUSK_RAYS} stroke={EMBER} strokeWidth={2} strokeLinecap="round" />
          <Path d={half(33, 8.5)} fill={EMBER} />
          <Path d="M6 37 H42 M14 42 H34" stroke={horizon} strokeWidth={2.4} strokeLinecap="round" />
        </>
      ) : (
        <>
          <Path d="M27.5 7.5 A17 17 0 1 0 41 30.5 A14 14 0 0 1 27.5 7.5 Z" fill={palette.gold} />
          <Path d={STAR} fill={palette.gold} transform="translate(33.5 17.5)" />
          <Path d={STAR} fill={palette.gold} transform="translate(41 9.5) scale(0.62)" />
        </>
      )}
    </Svg>
  );
}
