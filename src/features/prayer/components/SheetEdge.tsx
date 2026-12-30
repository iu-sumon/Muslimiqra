import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { useTheme } from '@/theme';

export const SHEET_EDGE = 46;
const RISE = 15;
const CORNER = 30;

/** The top of the page where it slides over the sky: round corners and a small hump with a dot. */
export function SheetEdge() {
  const { colors } = useTheme();
  const [w, setWidth] = useState(0);
  const c = w / 2;
  return (
    <View aria-hidden style={styles.edge} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {w > 0 ? (
        <Svg width={w} height={SHEET_EDGE}>
          <Path
            d={`M0 ${RISE + CORNER} Q0 ${RISE} ${CORNER} ${RISE} H${c - 46} C${c - 28} ${RISE} ${c - 24} 0 ${c} 0 C${c + 24} 0 ${c + 28} ${RISE} ${c + 46} ${RISE} H${w - CORNER} Q${w} ${RISE} ${w} ${RISE + CORNER} V${SHEET_EDGE} H0 Z`}
            fill={colors.background}
          />
          <Circle cx={c} cy={15} r={4.5} fill={colors.accent} />
        </Svg>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ edge: { position: 'absolute', left: 0, right: 0, bottom: 0, height: SHEET_EDGE, pointerEvents: 'none' } });
