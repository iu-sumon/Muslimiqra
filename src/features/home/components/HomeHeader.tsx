import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';

import { AppText, IconButton } from '@/components/common';
import { Bell, Moon, Pin, User } from '@/components/common/icons';
import { useToday } from '@/features/prayer/hooks';
import { useI18n } from '@/i18n';
import { useAppSelector } from '@/store/hooks';
import { palette, radius, spacing, ThemeOverride, useTheme } from '@/theme';
import { toHijri } from '@/utils/hijri';
import { firstLetter } from '@/utils/text';

import { Logo } from './Logo';

/** A floating bar with the app name, then the greeting, the date and the place. It stands on the coloured panel of Home. */
export function HomeHeader() {
  const { isDark } = useTheme();
  return (
    <View style={styles.header}>
      {/* White on light pages. On dark pages it is glass, which does not glare. */}
      {isDark ? (
        <ThemeOverride mode="sky">
          <Bar glass />
        </ThemeOverride>
      ) : (
        <Bar />
      )}
      <ThemeOverride mode="sky">
        <Welcome />
      </ThemeOverride>
    </View>
  );
}

function Bar({ glass }: { glass?: boolean }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const name = useAppSelector((s) => s.settings.name);
  const remindersOff = useAppSelector((s) => !s.notifications.enabled);
  return (
    <View style={[styles.bar, glass ? { backgroundColor: colors.surface, borderColor: colors.border } : { backgroundColor: colors.raised, borderColor: 'transparent', boxShadow: '0 8px 24px rgba(10,20,40,0.16)' }]}>
      <Logo />
      <AppText variant="h2" accessibilityRole="header" numberOfLines={1} maxFontSizeMultiplier={1.2} style={styles.flex}>
        {t('common.appName')}
      </AppText>
      <View>
        <IconButton icon={Bell} label={t('home.notifications')} onPress={() => router.push('/settings/notifications')} />
        {/* A nudge that goes away once reminders are turned on. */}
        {remindersOff ? <View style={[styles.dot, { backgroundColor: glass ? palette.gold : palette.amber, borderColor: glass ? 'transparent' : colors.raised }]} /> : null}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('home.profile')}
        onPress={() => router.navigate('/profile')}
        style={({ pressed }) => [styles.avatar, { backgroundColor: colors.accent }, pressed && styles.pressed]}
      >
        {name ? (
          <AppText variant="title" maxFontSizeMultiplier={1.2} style={{ color: colors.onAccent }}>
            {firstLetter(name)}
          </AppText>
        ) : (
          <User size={20} color={colors.onAccent} />
        )}
      </Pressable>
    </View>
  );
}

function Welcome() {
  const i18n = useI18n();
  const { t } = i18n;
  const { colors, brand } = useTheme();
  const narrow = useWindowDimensions().width < 350;
  const today = useToday();
  const name = useAppSelector((s) => s.settings.name);
  const offset = useAppSelector((s) => s.settings.hijriOffset);
  const place = i18n.pick(useAppSelector((s) => s.prayer.location));
  return (
    <>
      <View style={styles.words}>
        <AppText variant="h2" style={[styles.greeting, narrow && styles.smallGreeting]}>
          {name ? t('home.greetingName', { name }) : t('home.greeting')}
        </AppText>
        <AppText color="textSecondary">
          {i18n.weekday(today)}, {i18n.date(today)}
        </AppText>
      </View>
      <View style={styles.pills}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${t('home.changeLocation')}, ${place}`}
          hitSlop={2}
          onPress={() => router.push('/settings/location')}
          style={({ pressed }) => [styles.pill, { backgroundColor: colors.accent }, pressed && styles.pressed]}
        >
          <Pin size={16} color={brand.skyIsDark ? palette.amber : palette.gold} strokeWidth={2.4} />
          <AppText variant="title" numberOfLines={1} style={[styles.shrink, narrow && styles.small, { color: colors.onAccent }]}>
            {place}
          </AppText>
        </Pressable>
        <View style={[styles.pill, styles.end, { backgroundColor: colors.accentSoft }]}>
          <Moon size={15} color={colors.accentText} fill={colors.accentText} />
          <AppText variant="title" style={[styles.shrink, narrow && styles.small]}>
            {i18n.hijri(toHijri(today, offset))}
          </AppText>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  shrink: { flexShrink: 1 },
  pressed: { opacity: 0.6 },
  header: { gap: spacing.md },
  bar: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: 7, borderRadius: radius.pill, borderWidth: StyleSheet.hairlineWidth },
  dot: { position: 'absolute', top: 7, right: 7, width: 12, height: 12, borderRadius: 6, borderWidth: 2, pointerEvents: 'none' },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  words: { paddingHorizontal: 6, marginTop: -spacing.sm },
  greeting: { fontSize: 23, lineHeight: 38 },
  smallGreeting: { fontSize: 20 },
  small: { fontSize: 14 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, paddingHorizontal: 6 },
  end: { marginLeft: 'auto' },
  pill: { flexShrink: 1, maxWidth: '100%', minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, borderRadius: radius.pill },
});
