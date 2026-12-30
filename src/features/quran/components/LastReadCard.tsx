import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';

import { AppText, ArabicText } from '@/components/common';
import { ArrowRight } from '@/components/common/icons';
import { getSurahMeta } from '@/content';
import { useI18n } from '@/i18n';
import { useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';

import { QuranStand } from './QuranArt';

/** Opens the Quran where the reader stopped, or at the beginning. */
export function LastReadCard() {
  const i18n = useI18n();
  const { t, num } = i18n;
  const { brand } = useTheme();
  const ink = { color: brand.onCard };
  // Narrow phones need the room for the words.
  const art = useWindowDimensions().width < 360 ? 112 : 158;
  const last = useAppSelector((s) => s.quran.lastRead);
  const surah = getSurahMeta(last?.surah ?? 1);
  const href: Href = last ? `/quran/${last.surah}?ayah=${last.ayah}` : '/quran/1';
  const place = last ? t('quran.verseOf', { surah: i18n.pick(surah), n: num(last.ayah) }) : i18n.pick(surah);
  const action = t(last ? 'quran.continue' : 'home.startReading');
  return (
    <View style={styles.wrap}>
      <AppText variant="label" color="textSecondary">
        {t(last ? 'quran.lastRead' : 'home.startReading')}
      </AppText>
      <Pressable accessibilityRole="button" accessibilityLabel={`${action}. ${place}`} onPress={() => router.push(href)} style={({ pressed }) => pressed && styles.pressed}>
        <LinearGradient colors={brand.card} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0.6 }} style={[styles.card, { paddingRight: art - spacing.sm }]}>
          <View style={styles.text}>
            <ArabicText size={26} style={[styles.arabic, ink]} numberOfLines={1}>
              {surah.ar}
            </ArabicText>
            <AppText variant="label" style={ink}>
              {place}
            </AppText>
            <View style={[styles.rule, { backgroundColor: brand.onCard }]} />
            <View style={styles.action}>
              <AppText variant="caption" style={[ink, styles.actionText]}>
                {action}
              </AppText>
              <ArrowRight size={16} color={brand.onCard} />
            </View>
          </View>
        </LinearGradient>
        {/* Stands a little below the card, as if in front of it. */}
        <View style={styles.art}>
          <QuranStand width={art} />
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  pressed: { opacity: 0.85 },
  card: { borderRadius: radius.lg, padding: spacing.lg, minHeight: 138, justifyContent: 'center' },
  text: { alignItems: 'flex-start' },
  arabic: { lineHeight: 50 },
  rule: { alignSelf: 'stretch', height: 1, marginVertical: spacing.xs, opacity: 0.55 },
  action: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  actionText: { flexShrink: 1 },
  art: { position: 'absolute', right: spacing.xs, bottom: -10, pointerEvents: 'none' },
});
