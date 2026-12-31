import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { palette, useTheme } from '@/theme';

/** The mark of the app icon, in the colours of the theme. The app name stands beside it, so it is not read out. */
export function Logo() {
  const { colors } = useTheme();
  const ink = colors.onAccent;
  return (
    <View aria-hidden style={[styles.circle, { backgroundColor: colors.accent }]}>
      <Svg width={28} height={20} viewBox="165 262 694 490">
        <Path d="M668 358 A313 313 0 0 1 825 630" stroke={ink} strokeOpacity={0.45} strokeWidth={50} strokeLinecap="round" fill="none" />
        <Path d="M199 630 A313 313 0 0 1 668 358" stroke={ink} strokeWidth={50} strokeLinecap="round" fill="none" />
        <Circle cx={668} cy={358} r={76} fill={palette.gold} />
        <Path d="M557 457 A138 138 0 1 0 584 696 A121 121 0 0 1 557 457 Z" fill={ink} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({ circle: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' } });
