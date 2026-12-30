import { useDeferredValue, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { AppText, EmptyState, ListRow, Screen } from '@/components/common';
import {
  Bed, Book, Family, Hands, Heart, Home, Kaaba, Leaf, Moon, MoonStar, Plane, Pulse, Search, Shield, Sun, Sunrise, Undo, Utensils, type LucideIcon,
} from '@/components/common/icons';
import { SearchField } from '@/components/forms/SearchField';
import { useI18n } from '@/i18n';
import { useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';

import { CATEGORY_IDS, countCategory, searchDuas, type CategoryId } from '../data';

const ICONS: Record<CategoryId, LucideIcon> = {
  morning: Sun,
  evening: MoonStar,
  afterSalah: Hands,
  inSalah: Hands,
  sleep: Bed,
  waking: Sunrise,
  food: Utensils,
  travel: Plane,
  protection: Shield,
  forgiveness: Undo,
  family: Family,
  hardship: Leaf,
  sickness: Pulse,
  daily: Home,
  fasting: Moon,
  hajj: Kaaba,
  quranic: Book,
};

export function DuaHomeScreen() {
  const i18n = useI18n();
  const { t, num } = i18n;
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const deferred = useDeferredValue(query);
  const results = useMemo(() => searchDuas(deferred), [deferred]);
  const favorites = useAppSelector((s) => s.dua.favorites.length);

  return (
    <Screen title={t('dua.title')}>
      <SearchField value={query} onChangeText={setQuery} placeholder={t('dua.searchPlaceholder')} />
      {deferred.trim() ? (
        results.length ? (
          <View>
            <AppText variant="label" color="textSecondary" accessibilityLiveRegion="polite">
              {t('dua.count', { n: results.length })}
            </AppText>
            {results.slice(0, 60).map((d) => (
              <ListRow key={d.key} title={snippet(i18n.pick(d))} onPress={() => router.push(`/dua/${encodeURIComponent(d.key)}`)} />
            ))}
          </View>
        ) : (
          <EmptyState icon={Search} body={t('dua.noResults')} />
        )
      ) : (
        <>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/dua/favorites')}
            style={({ pressed }) => [styles.favorites, { backgroundColor: colors.accent, opacity: pressed ? 0.8 : 1 }]}
          >
            <Heart size={21} color={colors.onAccent} />
            <AppText variant="title" style={[styles.flex, { color: colors.onAccent }]}>
              {t('dua.favorites')}
            </AppText>
            <AppText variant="title" style={{ color: colors.onAccent }}>
              {num(favorites)}
            </AppText>
          </Pressable>
          <View style={styles.grid}>
            {CATEGORY_IDS.map((id) => {
              const Icon = ICONS[id];
              return (
                <Pressable
                  key={id}
                  accessibilityRole="button"
                  onPress={() => router.push(`/dua/${id}`)}
                  style={({ pressed }) => [styles.tile, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}
                >
                  <Icon size={22} color={colors.accentText} strokeWidth={1.8} />
                  <View style={styles.flex}>
                    <AppText variant="label">{t(`duaCategories.${id}`)}</AppText>
                    <AppText variant="caption" color="textSecondary">
                      {t('dua.count', { n: countCategory(id) })}
                    </AppText>
                  </View>
                </Pressable>
              );
            })}
          </View>
          <AppText variant="caption" color="textSecondary">
            {t('dua.sourceNote')}
          </AppText>
        </>
      )}
    </Screen>
  );
}

const snippet = (text: string) => (text.length > 90 ? `${text.slice(0, text.lastIndexOf(' ', 90))}…` : text);

const styles = StyleSheet.create({
  flex: { flex: 1 },
  favorites: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderRadius: radius.md, minHeight: 56, paddingHorizontal: spacing.lg },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tile: { flexGrow: 1, flexBasis: '45%', flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderWidth: 1, borderRadius: radius.md, padding: spacing.md, minHeight: 72 },
});
