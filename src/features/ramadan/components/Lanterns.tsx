import { StyleSheet } from 'react-native';
import Svg, { Circle, G, Line, Path } from 'react-native-svg';

interface LanternsProps {
  color: string;
}

const LANTERN = 'M-6 0h12l3 6h-18zM-9 8h18l4 14-6 16h-14l-6-16zM-7 40h14l-3 6h-8z';

/** Lanterns, a crescent and stars, hung across the top of a coloured panel. */
export function Lanterns({ color }: LanternsProps) {
  return (
    <Svg aria-hidden pointerEvents="none" width="100%" height={120} viewBox="0 0 360 120" preserveAspectRatio="xMidYMin slice" style={styles.art}>
      <G opacity={0.55}>
        <Line x1={38} y1={0} x2={38} y2={34} stroke={color} strokeWidth={1.2} />
        <Path d={LANTERN} fill={color} transform="translate(38 34)" />
        <Line x1={322} y1={0} x2={322} y2={22} stroke={color} strokeWidth={1.2} />
        <Path d={LANTERN} fill={color} transform="translate(322 22)" />
        <Line x1={74} y1={0} x2={74} y2={14} stroke={color} strokeWidth={1.2} />
        <Path d={LANTERN} fill={color} transform="translate(74 14) scale(.6)" />
        <Line x1={286} y1={0} x2={286} y2={48} stroke={color} strokeWidth={1.2} />
        <Path d={LANTERN} fill={color} transform="translate(286 48) scale(.6)" />
      </G>
      <G opacity={0.4}>
        <Circle cx={112} cy={22} r={1.8} fill={color} />
        <Circle cx={250} cy={16} r={1.8} fill={color} />
        <Circle cx={16} cy={96} r={1.6} fill={color} />
        <Circle cx={346} cy={102} r={1.6} fill={color} />
      </G>
    </Svg>
  );
}

const styles = StyleSheet.create({ art: { position: 'absolute', top: 0, left: 0, right: 0 } });
