import { Image } from 'react-native';

import { useTheme, type ColorTheme } from '@/theme';

/** The same picture in the colours of each theme. Light has blue accents, so it shares the blue one. */
const LOGOS: Record<ColorTheme, number> = {
  blue: require('@assets/logo/logo-blue.webp'),
  teal: require('@assets/logo/logo-teal.webp'),
  light: require('@assets/logo/logo-blue.webp'),
  purple: require('@assets/logo/logo-purple.webp'),
  black: require('@assets/logo/logo-black.webp'),
};

/** The app name always stands beside it, so it is not read out. */
export function Logo({ size }: { size: number }) {
  const { color } = useTheme();
  return <Image source={LOGOS[color]} aria-hidden fadeDuration={0} style={{ width: size, height: size }} />;
}
