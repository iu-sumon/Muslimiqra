import { Pressable, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { AppText, SegmentedControl } from '@/components/common';
import { Check } from '@/components/common/icons';
import { choosePage, updateSettings, type Language, type ThemeMode } from '@/features/settings/slice';
import { useI18n, type TranslationKey } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { COLOR_THEMES, fonts, OWN_PAGE, pageColors, radius, spacing, useTheme, type ColorTheme, type Page } from '@/theme';

// Each language is named in its own script so it can be found from either one.
export const LANGUAGES: { value: Language; label: string }[] = [
  { value: 'bn', label: 'বাংলা' },
  { value: 'en', label: 'English' },
];

export function LanguageSwitcher() {
  const { t, lang } = useI18n();
  const dispatch = useAppDispatch();
  return (
    <SegmentedControl label={t('settings.language')} options={LANGUAGES} value={lang} onChange={(language) => dispatch(updateSettings({ language }))} />
  );
}

const SWATCHES: Record<ColorTheme, readonly [string, string]> = {
  blue: ['#6E97EE', '#1F47C6'],
  teal: ['#4FB7A3', '#0B5F54'],
  light: ['#FFFFFF', '#CBD6EC'],
  purple: ['#B07BEA', '#5F2DA8'],
  black: ['#4A4B52', '#050506'],
};

/** One pill for each colour of the app. */
export function ColorSwitcher() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const value = useAppSelector((s) => s.settings.colorTheme);
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={t('settings.color')} style={styles.pills}>
      {COLOR_THEMES.map((theme) => {
        const selected = theme === value;
        return (
          <Pressable
            key={theme}
            accessibilityRole="radio"
            aria-checked={selected}
            accessibilityLabel={t(`colors.${theme}`)}
            onPress={() => dispatch(updateSettings({ colorTheme: theme }))}
            style={({ pressed }) => [styles.pill, { backgroundColor: selected ? colors.accentSoft : colors.elevated, borderColor: selected ? colors.accent : colors.border }, pressed && styles.pressed]}
          >
            <LinearGradient colors={SWATCHES[theme]} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={[styles.swatch, { borderColor: colors.textSecondary }]}>
              {selected ? <Check size={14} color={theme === 'light' ? '#14265F' : '#FFFFFF'} strokeWidth={3.2} /> : null}
            </LinearGradient>
            <AppText variant="label" numberOfLines={1} style={selected && { color: colors.accentText, fontFamily: fonts.semibold }}>
              {t(`colors.${theme}`)}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const THEME_ROWS: { value: ThemeMode; label: TranslationKey; previews: readonly Page[] }[][] = [
  [
    { value: 'system', label: 'settings.system', previews: ['light', 'dark'] },
    { value: 'light', label: 'settings.light', previews: ['light'] },
    { value: 'dark', label: 'settings.dark', previews: ['dark'] },
  ],
  [
    { value: 'modernLight', label: 'settings.modernLight', previews: ['modernLight'] },
    { value: 'modernDark', label: 'settings.modernDark', previews: ['modernDark'] },
    { value: 'paper', label: 'settings.paper', previews: ['paper'] },
  ],
];

/** A small drawing of each page, so the choice can be seen before it is made. */
export function ThemeSwitcher() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const color = useAppSelector((s) => s.settings.colorTheme);
  const chosen = useAppSelector((s) => s.settings.themeMode);
  const own = OWN_PAGE[color];
  const mode = own ?? chosen;
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={t('settings.theme')} style={styles.themes}>
      {THEME_ROWS.map((row) => (
        <View key={row[0]?.value} style={styles.themeRow}>
          {row.map((o) => {
            const selected = o.value === mode;
            return (
              <Pressable
                key={o.value}
                accessibilityRole="radio"
                aria-checked={selected}
                accessibilityLabel={t(o.label)}
                onPress={() => dispatch(choosePage(o.value))}
                style={({ pressed }) => [styles.theme, pressed && styles.pressed]}
              >
                <View style={[styles.ring, { borderColor: selected ? colors.accent : 'transparent' }]}>
                  <View style={[styles.preview, { borderColor: colors.border }]}>
                    {o.previews.map((page) => {
                      const c = pageColors(own && !selected ? 'blue' : color, page);
                      return (
                        <View key={page} style={[styles.page, { backgroundColor: c.background }]}>
                          <View style={[styles.line, { backgroundColor: c.text }]} />
                          <View style={[styles.sheet, { backgroundColor: c.surface }]}>
                            <View style={[styles.dot, { backgroundColor: c.accent }]} />
                            <View style={[styles.shortLine, { backgroundColor: c.textSecondary }]} />
                          </View>
                        </View>
                      );
                    })}
                  </View>
                </View>
                <AppText variant="caption" align="center" numberOfLines={2} style={{ color: selected ? colors.accentText : colors.textSecondary }}>
                  {t(o.label)}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

export function ClockSwitcher() {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const hour24 = useAppSelector((s) => s.settings.hour24);
  const options = [
    { value: '12', label: t('settings.clock12') },
    { value: '24', label: t('settings.clock24') },
  ];
  return <SegmentedControl label={t('settings.clock')} options={options} value={hour24 ? '24' : '12'} onChange={(v) => dispatch(updateSettings({ hour24: v === '24' }))} />;
}

const styles = StyleSheet.create({
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  pill: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 44, paddingLeft: 9, paddingRight: 15, borderRadius: radius.pill, borderWidth: 1.5 },
  swatch: { width: 26, height: 26, borderRadius: 13, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  themes: { gap: spacing.sm },
  themeRow: { flexDirection: 'row', gap: spacing.xs },
  theme: { flex: 1, gap: 2 },
  pressed: { opacity: 0.7 },
  ring: { borderWidth: 2, borderRadius: radius.md + 2, padding: 2 },
  preview: { height: 64, borderRadius: radius.sm, borderWidth: 1, overflow: 'hidden', flexDirection: 'row' },
  page: { flex: 1, padding: 8, gap: 7 },
  line: { width: '55%', height: 5, borderRadius: 3 },
  sheet: { flex: 1, borderRadius: 7, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, gap: 5 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  shortLine: { flex: 1, height: 4, borderRadius: 2 },
});
