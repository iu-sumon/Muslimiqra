import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { useNow } from '@/hooks/useTicker';
import { useI18n, type I18n } from '@/i18n';
import { typography } from '@/theme';
import { splitDuration } from '@/utils/date';

import { AppText, type AppTextProps } from './AppText';

const pad = (n: number) => String(n).padStart(2, '0');
/** Widest digit in each script, as a share of the font size. */
const DIGIT_WIDTH = { bn: 0.78, en: 0.6 };
const MAX_SCALE = 1.3;

/** Read out without the seconds, which would otherwise be stale by the time they are spoken. */
export const spokenDuration = (hours: number, minutes: number, t: I18n['t'], num: I18n['num']) => `${num(hours)} ${t('common.hourShort')} ${num(minutes)} ${t('common.minuteShort')}`;

export function Countdown({ to }: { to: Date }) {
  const { t, num } = useI18n();
  const now = useNow();
  const { hours, minutes, seconds } = splitDuration(to.getTime() - now.getTime());
  return (
    <View accessible accessibilityRole="timer" accessibilityLabel={spokenDuration(hours, minutes, t, num)} style={styles.row}>
      <Digits variant="display" value={`${pad(hours)}:${pad(minutes)}`} />
      <Digits variant="h2" color="textSecondary" value={pad(seconds)} />
    </View>
  );
}

/** Digits in equal cells, so the clock does not shift as it ticks. */
export function Digits({ value, variant, color, ink, size }: { value: string; variant: 'display' | 'h2' | 'label'; size?: number; color?: AppTextProps['color']; ink?: string }) {
  const { lang, num } = useI18n();
  const { fontScale } = useWindowDimensions();
  const width = (size ?? typography[variant].fontSize) * DIGIT_WIDTH[lang] * Math.min(fontScale, MAX_SCALE);
  return (
    <View style={styles.digits}>
      {[...value].map((c, i) => (
        <AppText key={i} variant={variant} color={color} align="center" maxFontSizeMultiplier={MAX_SCALE} style={[size ? { fontSize: size, lineHeight: size * 1.3 } : null, ink ? { color: ink } : null, c === ':' ? null : { width }]}>
          {num(c)}
        </AppText>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  digits: { flexDirection: 'row' },
});
