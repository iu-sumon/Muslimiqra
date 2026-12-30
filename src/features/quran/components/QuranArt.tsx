import { View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, Stop } from 'react-native-svg';

const COVER = 'M100 88 C76 74 44 70 14 76 L24 30 C52 25 80 30 100 43 C120 30 148 25 176 30 L186 76 C156 70 124 74 100 88 Z';
const PAGE_LEFT = 'M100 81 C78 67 48 64 21 69 L30 28 C56 23 82 28 100 40 Z';
const PAGE_RIGHT = 'M100 81 C122 67 152 64 179 69 L170 28 C144 23 118 28 100 40 Z';
const FRAME_LEFT = 'M94 71 C76 61 52 58 30 62 L37 34 C58 30 79 34 94 43 Z';
const FRAME_RIGHT = 'M106 71 C124 61 148 58 170 62 L163 34 C142 30 121 34 106 43 Z';
// Plain strokes standing for lines of text. No letters are drawn, so none can be wrong.
const LINES = [0, 6, 12, 18]
  .map((y) => `M${42 - y * 0.24} ${38 + y} C58 ${35 + y} 75 ${38 + y} 89 ${46 + y} M${158 + y * 0.24} ${38 + y} C142 ${35 + y} 125 ${38 + y} 111 ${46 + y}`)
  .join(' ');
const BOARD_BACK = 'M150 68 L172 74 L66 142 L44 136 Z';
const BOARD_FRONT = 'M50 68 L28 74 L134 142 L156 136 Z';

/** Prayer beads lying beside the stand, not on the book. */
const BEADS = Array.from({ length: 20 }, (_, i) => {
  const turn = (i / 20) * Math.PI * 2;
  return { x: 176 + Math.cos(turn) * 20, y: 126 + Math.sin(turn) * 11, large: i === 10 };
});

/** An open Quran on its wooden stand. Decorative: hidden from screen readers. */
export function QuranStand({ width }: { width: number }) {
  return (
    <View aria-hidden>
      <Svg width={width} height={width * 0.74} viewBox="0 0 204 151">
        <Defs>
          <LinearGradient id="stand-page-left" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#FFF9EA" />
            <Stop offset="1" stopColor="#E9D9B4" />
          </LinearGradient>
          <LinearGradient id="stand-page-right" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#E3D1A8" />
            <Stop offset="0.35" stopColor="#FFF6E2" />
            <Stop offset="1" stopColor="#F6E8C8" />
          </LinearGradient>
          <LinearGradient id="stand-wood" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#9A6032" />
            <Stop offset="1" stopColor="#5E3417" />
          </LinearGradient>
        </Defs>
        <Path d={BOARD_BACK} fill="#4B2811" />
        <Path d={BOARD_FRONT} fill="url(#stand-wood)" />
        <Path d="M50 68 L156 136" stroke="#C48A4F" strokeWidth={1.4} />
        <Path d={COVER} fill="#7A4A22" stroke="#D9A441" strokeWidth={1.4} />
        <Path d={PAGE_LEFT} fill="url(#stand-page-left)" />
        <Path d={PAGE_RIGHT} fill="url(#stand-page-right)" />
        <Path d={`${FRAME_LEFT} ${FRAME_RIGHT}`} fill="none" stroke="#D9A441" strokeWidth={1.5} />
        <Path d={LINES} fill="none" stroke="#8A7448" strokeWidth={1.5} strokeLinecap="round" opacity={0.65} />
        <Path d="M100 40 V81" stroke="#B89A5E" strokeWidth={1.2} />
        <Path d="M156 126 C150 128 146 133 145 140" stroke="#D9A441" strokeWidth={2.4} strokeLinecap="round" fill="none" />
        {BEADS.map((b, i) => (
          <Circle key={i} cx={b.x} cy={b.y} r={b.large ? 4.2 : 3.1} fill={b.large ? '#D9A441' : '#E08A3C'} stroke="#9C4F16" strokeWidth={0.5} />
        ))}
      </Svg>
    </View>
  );
}

/** The outline of an open book, faint enough to sit behind text. */
export function BookWatermark({ width, color }: { width: number; color: string }) {
  return (
    <View aria-hidden>
      <Svg width={width} height={width * 0.42} viewBox="8 18 184 76">
        <G fill="none" stroke={color} strokeWidth={1.2}>
          <Path d={COVER} fill={color} fillOpacity={0.35} />
          <Path d={`${PAGE_LEFT} ${PAGE_RIGHT}`} />
          <Path d={LINES} strokeLinecap="round" />
        </G>
      </Svg>
    </View>
  );
}
