import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { ThemeOverride, useTheme } from '@/theme';

import { usePrayerMoment } from '../hooks';

/** The app's signature surface: a panel in the colour the sky has during the current prayer. */
export function Sky({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { current } = usePrayerMoment();
  const { skies } = useTheme().brand;
  return (
    <LinearGradient colors={skies[current ?? 'forenoon']} style={style}>
      <ThemeOverride mode="sky">{children}</ThemeOverride>
    </LinearGradient>
  );
}
