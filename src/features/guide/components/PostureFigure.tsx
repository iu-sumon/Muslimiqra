import Svg, { Circle, Line, Path } from 'react-native-svg';

import { useTheme } from '@/theme';

import type { Posture } from '../data/topics';

/** Simple side views on a 120 by 100 grid with the floor at 94. The arm is drawn last. */
const FIGURES: Record<Posture, { head: [number, number]; body: string; legs: string; arm: string }> = {
  stand: { head: [60, 13], body: 'M60 34 L60 56', legs: 'M60 58 L60 89 L68 89', arm: 'M59 35 L55 48 L68 46' },
  takbir: { head: [58, 13], body: 'M58 34 L58 56', legs: 'M58 58 L58 89 L66 89', arm: 'M58 35 L70 38 L73 18' },
  bow: { head: [94, 47], body: 'M74 48 L49 49', legs: 'M46 51 L47 70 L46 89 L54 89', arm: 'M74 50 L66 61 L50 69' },
  prostrate: { head: [93, 82], body: 'M74 70 L51 61', legs: 'M48 62 L55 89 L28 89', arm: 'M75 70 L70 81 L80 90' },
  sit: { head: [50, 31], body: 'M48 52 L45 73', legs: 'M46 79 L72 84 L70 90 L36 90', arm: 'M48 53 L53 67 L67 76' },
  salam: { head: [50, 31], body: 'M48 52 L45 73', legs: 'M46 79 L72 84 L70 90 L36 90', arm: 'M48 53 L53 67 L67 76' },
};

export function PostureFigure({ posture, size = 96 }: { posture: Posture; size?: number }) {
  const { colors } = useTheme();
  const { head, body, legs, arm } = FIGURES[posture];
  const line = { fill: 'none', strokeWidth: 9, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  return (
    <Svg width={size * 1.2} height={size} viewBox="0 0 120 100" aria-hidden>
      <Line x1={14} y1={97} x2={106} y2={97} stroke={colors.track} strokeWidth={3} strokeLinecap="round" />
      <Path d={legs} stroke={colors.accent} {...line} />
      <Path d={body} stroke={colors.accent} {...line} strokeWidth={15} />
      {/* The thin outline keeps the arm readable where it crosses the body. */}
      <Path d={arm} stroke={colors.accentSoft} {...line} strokeWidth={9.5} />
      <Path d={arm} stroke={colors.accentText} {...line} strokeWidth={6} />
      <Circle cx={head[0]} cy={head[1]} r={9.5} fill={colors.accent} />
      {posture === 'salam' ? (
        <>
          <Path d="M66 21 Q76 31 66 41" fill="none" stroke={colors.accentText} strokeWidth={3} strokeLinecap="round" />
          <Path d="M73 36 L66 41.5 L65 33" fill="none" stroke={colors.accentText} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : null}
    </Svg>
  );
}
