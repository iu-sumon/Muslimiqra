import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { useTheme } from '@/theme';

interface RingProps {
  /** 0 to 1. */
  value: number;
  size: number;
  width?: number;
  children?: ReactNode;
}

/** A circle that fills clockwise from the top. */
export function Ring({ value, size, width = 6, children }: RingProps) {
  const { colors } = useTheme();
  const r = (size - width) / 2;
  const length = 2 * Math.PI * r;
  const part = Math.min(1, Math.max(0, value));
  return (
    <View style={[styles.ring, { width: size, height: size }]}>
      <Svg aria-hidden width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={colors.track} strokeWidth={width} />
        {part > 0 ? (
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={colors.accent}
            strokeWidth={width}
            strokeLinecap="round"
            strokeDasharray={`${length} ${length}`}
            strokeDashoffset={length * (1 - part)}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        ) : null}
      </Svg>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ ring: { alignItems: 'center', justifyContent: 'center' } });
