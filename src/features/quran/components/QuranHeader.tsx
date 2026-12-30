import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, goBack, IconButton, MAX_WIDTH } from '@/components/common';
import { ArrowLeft, ChevronDown } from '@/components/common/icons';
import { useI18n } from '@/i18n';
import { spacing, ThemeOverride, useTheme } from '@/theme';

interface QuranHeaderProps {
  title: string;
  subtitle?: string;
  /** A coloured bar, or plain on the page. */
  filled?: boolean;
  /** Makes the title a button, with an arrow beside it. */
  onTitlePress?: () => void;
  titleHint?: string;
  /** Up to two icon buttons. */
  right: ReactNode;
}

/** Back, a centred title, and two actions. */
export function QuranHeader({ filled, ...bar }: QuranHeaderProps) {
  const insets = useSafeAreaInsets();
  const { brand } = useTheme();
  return (
    <ThemeOverride mode={filled ? 'sky' : 'app'}>
      <View style={[{ paddingTop: insets.top }, filled && { backgroundColor: brand.solid }]}>
        <Bar {...bar} />
      </View>
    </ThemeOverride>
  );
}

function Bar({ title, subtitle, onTitlePress, titleHint, right }: Omit<QuranHeaderProps, 'filled'>) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const text = (
    <>
      <View style={styles.titleRow}>
        <AppText variant="title" accessibilityRole="header" numberOfLines={1} style={styles.title}>
          {title}
        </AppText>
        {onTitlePress ? <ChevronDown size={18} color={colors.text} /> : null}
      </View>
      {subtitle ? (
        <AppText variant="caption" color="textSecondary" numberOfLines={1} style={styles.subtitle}>
          {subtitle}
        </AppText>
      ) : null}
    </>
  );
  return (
    <View style={styles.bar}>
      <View style={styles.side}>
        <IconButton icon={ArrowLeft} label={t('common.back')} onPress={goBack} />
      </View>
      {onTitlePress ? (
        <Pressable accessibilityRole="button" accessibilityHint={titleHint} onPress={onTitlePress} style={({ pressed }) => [styles.centre, pressed && styles.pressed]}>
          {text}
        </Pressable>
      ) : (
        <View style={styles.centre}>{text}</View>
      )}
      <View style={[styles.side, styles.right]}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', minHeight: 60, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.sm },
  // The same width on both sides keeps the title in the middle of the screen.
  side: { width: 88, flexDirection: 'row' },
  right: { justifyContent: 'flex-end' },
  centre: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 48 },
  titleRow: { maxWidth: '100%', flexDirection: 'row', alignItems: 'center', gap: 4 },
  title: { fontSize: 18, lineHeight: 30, flexShrink: 1 },
  subtitle: { lineHeight: 20 },
  pressed: { opacity: 0.6 },
});
