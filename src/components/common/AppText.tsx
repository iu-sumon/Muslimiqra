import { Text, type TextProps } from 'react-native';

import { fonts, typography, useTheme, type TextVariant, type ThemeColors } from '@/theme';

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  color?: keyof ThemeColors;
  align?: 'left' | 'center' | 'right';
}

export function AppText({ variant = 'body', color = 'text', align, style, ...rest }: AppTextProps) {
  const { colors } = useTheme();
  return (
    <Text
      maxFontSizeMultiplier={variant === 'display' ? 1.3 : 1.8}
      {...rest}
      style={[typography[variant], { color: colors[color] }, align && { textAlign: align }, style]}
    />
  );
}

interface ArabicTextProps extends TextProps {
  size?: number;
  color?: keyof ThemeColors;
  align?: 'center' | 'right';
}

/** Arabic is always set right to left, whatever the interface language. */
export function ArabicText({ size = 26, color = 'text', align = 'right', style, ...rest }: ArabicTextProps) {
  const { colors } = useTheme();
  return (
    <Text
      maxFontSizeMultiplier={1.4}
      accessibilityLanguage="ar"
      {...rest}
      style={[
        {
          fontFamily: fonts.arabic,
          fontSize: size,
          // Amiri Quran stacks marks well above and below the letters.
          lineHeight: size * 2.15,
          color: colors[color],
          textAlign: align,
          writingDirection: 'rtl',
        },
        style,
      ]}
    />
  );
}
