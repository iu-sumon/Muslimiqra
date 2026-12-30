import { memo } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';

import { AppText } from '@/components/common';
import { useI18n, type TranslationKey } from '@/i18n';
import { radius, spacing, ThemeOverride, useTheme } from '@/theme';

import { DuaIcon, HajjIcon, NamesIcon, PillarsIcon, PrayerIcon, QiblaIcon, QuranIcon, TasbihIcon, type MenuIcon } from './MenuIcons';

interface MenuTileProps {
  href: Href;
  label: string;
  icon: MenuIcon;
  columns: 3 | 4;
}

/** An icon on a square in the brand colour, with its name below. */
export function MenuTile({ href, label, icon: Icon, columns }: MenuTileProps) {
  const { brand } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => router.navigate(href)}
      style={({ pressed }) => [styles.tile, { width: `${100 / columns}%` }, pressed && styles.pressed]}
    >
      <LinearGradient colors={brand.tile} style={styles.icon}>
        <Icon ink={brand.gilt} />
      </LinearGradient>
      <AppText variant="caption" align="center" numberOfLines={2} maxFontSizeMultiplier={1.3}>
        {label}
      </AppText>
    </Pressable>
  );
}

const MAIN: { href: Href; label: TranslationKey; icon: MenuIcon }[] = [
  { href: '/quran', label: 'nav.quran', icon: QuranIcon },
  { href: '/prayer', label: 'nav.prayer', icon: PrayerIcon },
  { href: '/qibla', label: 'qibla.title', icon: QiblaIcon },
  { href: '/tasbih', label: 'tasbih.title', icon: TasbihIcon },
  { href: '/dua', label: 'home.dua', icon: DuaIcon },
  { href: '/names', label: 'names.title', icon: NamesIcon },
  { href: '/pillars', label: 'pillars.title', icon: PillarsIcon },
  { href: '/hajj', label: 'hajj.title', icon: HajjIcon },
];

/** The eight main parts of the app, on a panel that hangs over the edge of the sky. */
export const MainMenu = memo(function MainMenu() {
  const { t } = useI18n();
  const { brand } = useTheme();
  return (
    <ThemeOverride mode="sky">
      <LinearGradient colors={brand.panel} style={[styles.panel, { borderColor: brand.panelEdge }]}>
        {MAIN.map(({ href, label, icon }) => (
          <MenuTile key={label} href={href} label={t(label)} icon={icon} columns={4} />
        ))}
      </LinearGradient>
    </ThemeOverride>
  );
});

const styles = StyleSheet.create({
  panel: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: spacing.md,
    borderRadius: radius.xl,
    borderWidth: 1,
    paddingHorizontal: spacing.xs,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
  },
  tile: { alignItems: 'center', gap: 6 },
  pressed: { opacity: 0.7 },
  icon: { width: 58, height: 58, borderRadius: 18, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
});
