import { StyleSheet, View } from 'react-native';
import { router, type Href } from 'expo-router';

import { AppText, ArabicText, Card, ListRow, Screen } from '@/components/common';
import { Book, ChevronRight, Scroll } from '@/components/common/icons';
import { getHadiths, getSurahMeta, getVerse } from '@/content';
import { useI18n, type TranslationKey } from '@/i18n';
import { spacing, useTheme } from '@/theme';

/** "Islam has been built on five", in the Forty Hadith. */
const HADITH = 3;

type Pillar = 'shahada' | 'salah' | 'zakat' | 'hajj' | 'sawm';
/** In the order of the hadith. Each has a verse about it and the page of the app that helps with it. */
const PILLARS: { id: Pillar; verse: [number, number]; href: Href; page: TranslationKey }[] = [
  { id: 'shahada', verse: [3, 18], href: '/kalima', page: 'kalima.title' },
  { id: 'salah', verse: [20, 14], href: '/prayer-guide', page: 'guide.title' },
  { id: 'zakat', verse: [24, 56], href: '/zakat', page: 'zakat.title' },
  { id: 'hajj', verse: [3, 97], href: '/hajj', page: 'hajj.title' },
  { id: 'sawm', verse: [2, 183], href: '/ramadan', page: 'ramadan.title' },
];

export function PillarsScreen() {
  const i18n = useI18n();
  const { t, num } = i18n;
  const { colors } = useTheme();
  const hadith = getHadiths().find((h) => h.id === HADITH);
  return (
    <Screen title={t('pillars.title')} subtitle={t('pillars.short')}>
      {hadith ? (
        <Card style={styles.card}>
          <AppText>{i18n.pick(hadith)}</AppText>
          <AppText variant="caption" color="textSecondary">
            {t('pillars.order')}
          </AppText>
          <ListRow icon={Scroll} title={t('hadith.source', { n: HADITH })} onPress={() => router.push(`/hadith?id=${HADITH}`)} last />
        </Card>
      ) : null}
      {PILLARS.map(({ id, verse: [surah, ayah], href, page }, i) => {
        const verse = getVerse(surah, ayah);
        return (
          <Card key={id} style={styles.card}>
            <View style={styles.top}>
              <View style={[styles.number, { backgroundColor: colors.accent }]}>
                <AppText variant="title" maxFontSizeMultiplier={1.2} style={{ color: colors.onAccent }}>
                  {num(i + 1)}
                </AppText>
              </View>
              <View style={styles.flex}>
                <AppText variant="h2" accessibilityRole="header">
                  {t(`pillars.${id}`)}
                </AppText>
                <AppText variant="caption" color="textSecondary">
                  {t(`pillars.${id}Body`)}
                </AppText>
              </View>
            </View>
            <ArabicText size={24}>{verse.ar}</ArabicText>
            <AppText>{i18n.pick(verse)}</AppText>
            <View>
              <ListRow
                icon={Book}
                title={t('quran.ayahRef', { surah: i18n.pick(getSurahMeta(surah)), ayah: `${surah}:${ayah}` })}
                onPress={() => router.push(`/quran/${surah}?ayah=${ayah}`)}
              />
              <ListRow icon={ChevronRight} title={t(page)} onPress={() => router.push(href)} last />
            </View>
          </Card>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { gap: spacing.md },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  number: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
