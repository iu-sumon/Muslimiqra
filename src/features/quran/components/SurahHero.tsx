import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { AppText, ArabicText, IconButton } from '@/components/common';
import { Play } from '@/components/common/icons';
import { BASMALA, type SurahMeta } from '@/content';
import { useI18n } from '@/i18n';
import { radius, spacing, ThemeOverride, useTheme } from '@/theme';

import { BookWatermark } from './QuranArt';

/** Name, meaning and size of the surah, opening with the basmala where the mushaf has one. */
export function SurahHero({ meta, onPlay }: { meta: SurahMeta; onPlay: () => void }) {
  const i18n = useI18n();
  const { t } = i18n;
  const { brand } = useTheme();
  const ink = { color: brand.onCard };
  const name = i18n.pick(meta);
  const meaning = i18n.pick({ bn: meta.meaningBn, en: meta.meaningEn });
  return (
    <LinearGradient colors={brand.card} style={styles.card}>
      <View style={styles.watermark}>
        <BookWatermark width={300} color={brand.onCard} />
      </View>
      <AppText variant="h1" align="center" style={ink}>
        {name}
      </AppText>
      {/* Ya-Sin, Muhammad and a few others have no separate meaning. */}
      {meaning !== name ? (
        <AppText variant="title" align="center" style={ink}>
          {meaning}
        </AppText>
      ) : null}
      <View style={[styles.rule, { backgroundColor: brand.onCard }]} />
      <AppText variant="label" align="center" style={[ink, styles.facts]}>
        {t(meta.makki ? 'quran.makki' : 'quran.madani')} • {t('quran.ayahs', { n: meta.count })}
      </AppText>
      {/* It is the first verse of Al-Fatihah itself, and At-Tawbah has none. */}
      {meta.id !== 1 && meta.id !== 9 ? (
        <ArabicText size={27} align="center" style={[styles.basmala, ink]}>
          {BASMALA}
        </ArabicText>
      ) : null}
      <View style={styles.play}>
        <ThemeOverride mode="sky">
          <IconButton icon={Play} tone="surface" label={t('quran.play')} onPress={onPlay} />
        </ThemeOverride>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: spacing.lg, alignItems: 'center', overflow: 'hidden' },
  watermark: { position: 'absolute', right: -40, bottom: 4, opacity: 0.22, pointerEvents: 'none' },
  rule: { width: '62%', height: 1, marginVertical: spacing.md, opacity: 0.5 },
  facts: { textTransform: 'uppercase', letterSpacing: 0.3 },
  basmala: { marginTop: spacing.xs },
  play: { position: 'absolute', top: spacing.md, right: spacing.md },
});
