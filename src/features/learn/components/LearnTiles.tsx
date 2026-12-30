import { Pressable, StyleSheet, View } from 'react-native';
import { router, type Href } from 'expo-router';

import { AppText, SectionHeader } from '@/components/common';
import { BadgeCheck, Blocks, Landmark, MapPinned, PersonStanding, Star, type LucideIcon } from '@/components/common/icons';
import { useI18n, type TranslationKey } from '@/i18n';
import { radius, spacing, useTheme } from '@/theme';

const TILES: { href: Href; icon: LucideIcon; title: TranslationKey; body: TranslationKey }[] = [
  { href: '/prayer-guide', icon: PersonStanding, title: 'guide.title', body: 'guide.short' },
  { href: '/mosques', icon: MapPinned, title: 'mosque.title', body: 'mosque.short' },
  { href: '/names', icon: Star, title: 'names.title', body: 'names.short' },
  { href: '/hajj', icon: Landmark, title: 'hajj.title', body: 'hajj.short' },
  { href: '/kalima', icon: BadgeCheck, title: 'kalima.title', body: 'kalima.short' },
  { href: '/kids', icon: Blocks, title: 'kids.title', body: 'kids.short' },
];

export function LearnTiles() {
  const { t } = useI18n();
  const { colors } = useTheme();
  return (
    <>
      <SectionHeader title={t('learn.title')} />
      <View style={styles.grid}>
        {TILES.map(({ href, icon: Icon, title, body }) => (
          <Pressable
            key={title}
            accessibilityRole="button"
            onPress={() => router.push(href)}
            style={({ pressed }) => [styles.tile, { backgroundColor: colors.surface, opacity: pressed ? 0.7 : 1 }]}
          >
            <View style={[styles.icon, { backgroundColor: colors.accentSoft }]}>
              <Icon size={24} color={colors.accentText} strokeWidth={1.9} />
            </View>
            <View>
              <AppText variant="title">{t(title)}</AppText>
              <AppText variant="caption" color="textSecondary">
                {t(body)}
              </AppText>
            </View>
          </Pressable>
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  tile: { flexGrow: 1, flexBasis: '45%', gap: spacing.xl, borderRadius: radius.lg, padding: spacing.lg },
  icon: { width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
});
