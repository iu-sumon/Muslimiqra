import { Pressable, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';

import { AppText, ArabicText, Card, ListRow, Screen, SectionHeader } from '@/components/common';
import { Shield, Star } from '@/components/common/icons';
import { getSurahMeta } from '@/content';
import { useI18n, type TranslationKey } from '@/i18n';
import { useAppSelector } from '@/store/hooks';
import { palette, radius, spacing, ThemeOverride, useTheme, type SkyPeriod } from '@/theme';

import { Badges } from '../components/Badges';
import { LETTERS, SHORT_SURAHS } from '../data/kids';

const GAMES: { href: Href; picture: string; title: TranslationKey; sky: SkyPeriod; wide?: boolean; arabic?: boolean }[] = [
  { href: '/kids/letters', picture: 'ع', arabic: true, title: 'kids.letters', sky: 'dhuhr' },
  { href: '/kids/play?game=letters', picture: '🎯', title: 'kids.letterGame', sky: 'maghrib' },
  { href: '/kids/play?game=quiz', picture: '🧠', title: 'kids.quiz', sky: 'fajr' },
  { href: '/kids/duas', picture: '🤲', title: 'kids.duas', sky: 'asr' },
  { href: '/kids/manners', picture: '💛', title: 'kids.manners', sky: 'isha', wide: true },
];

export function KidsScreen() {
  const i18n = useI18n();
  const { t, num } = i18n;
  const { colors, brand } = useTheme();
  const { stars, letters } = useAppSelector((s) => s.learn);
  return (
    <Screen title={t('kids.title')} subtitle={t('kids.hello')}>
      <Card style={styles.stars}>
        <Star size={34} color={palette.gold} fill={palette.gold} />
        <View style={styles.flex}>
          <AppText variant="h2">{t('kids.stars', { n: stars })}</AppText>
          <AppText variant="caption" color="textSecondary">
            {t('kids.lettersKnown', { n: letters.length, total: LETTERS.length })}
          </AppText>
        </View>
      </Card>
      <View style={styles.grid}>
        {GAMES.map((g) => (
          <Pressable key={g.title} accessibilityRole="button" accessibilityLabel={t(g.title)} onPress={() => router.push(g.href)} style={({ pressed }) => [styles.game, g.wide && styles.wide, pressed && styles.pressed]}>
            <LinearGradient colors={brand.skies[g.sky]} style={styles.fill}>
              <ThemeOverride mode="sky">
                {g.arabic ? (
                  <ArabicText size={44} align="center" style={styles.letter}>
                    {g.picture}
                  </ArabicText>
                ) : (
                  <AppText style={styles.picture} maxFontSizeMultiplier={1.1}>
                    {g.picture}
                  </AppText>
                )}
                <AppText variant="h2">
                  {t(g.title)}
                </AppText>
              </ThemeOverride>
            </LinearGradient>
          </Pressable>
        ))}
      </View>
      <Badges />
      <SectionHeader title={t('kids.surahs')} />
      <View style={styles.grid}>
        {SHORT_SURAHS.map((id) => {
          const surah = getSurahMeta(id);
          return (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityLabel={`${i18n.pick(surah)}, ${t('quran.ayahs', { n: surah.count })}`}
              onPress={() => router.push(`/quran/${id}`)}
              style={({ pressed }) => [styles.surah, { backgroundColor: colors.surface }, pressed && styles.pressed]}
            >
              <ArabicText size={20} align="center" numberOfLines={1}>
                {surah.ar}
              </ArabicText>
              <AppText variant="label" align="center">
                {i18n.pick(surah)}
              </AppText>
              <AppText variant="caption" color="textSecondary" align="center">
                {num(surah.count)} {t('kids.verses')}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      <Card style={styles.list}>
        <ListRow icon={Shield} title={t('kids.parents')} subtitle={t('kids.parentsBody')} last />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.75 },
  stars: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  game: { flexGrow: 1, flexBasis: '45%', borderRadius: radius.xl, overflow: 'hidden' },
  wide: { flexBasis: '100%' },
  fill: { flexGrow: 1, padding: spacing.xl, gap: spacing.md, minHeight: 148, justifyContent: 'space-between' },
  picture: { fontSize: 44, lineHeight: 60 },
  // The Quran font leaves room for marks above, so the line is pulled in to match the other tiles.
  letter: { lineHeight: 60, alignSelf: 'flex-start', transform: [{ translateY: -14 }] },
  surah: { flexGrow: 1, flexBasis: '29%', borderRadius: radius.lg, paddingVertical: spacing.sm, paddingHorizontal: 2, paddingBottom: spacing.md },
  list: { paddingVertical: spacing.xs },
});
