import { useEffect, useMemo } from 'react';
import { View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DuaCard } from '@/components/cards/DuaCard';
import { EmptyState, MAX_WIDTH, PrimaryButton, Screen } from '@/components/common';
import { Heart, Layers, Search } from '@/components/common/icons';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';

import { getByKey, getCategoryEntries, isCategory, type DuaEntry } from '../data';
import { viewedCategory } from '../slice';

const Gap = () => <View style={{ height: spacing.md }} />;

/** Shows a category, the favourites, or a single dua opened from search. */
export function DuaListScreen() {
  const { category = '' } = useLocalSearchParams<{ category: string }>();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const favorites = useAppSelector((s) => s.dua.favorites);
  const isFavorites = category === 'favorites';

  useEffect(() => {
    if (isCategory(category)) dispatch(viewedCategory(category));
  }, [category, dispatch]);

  const fixed = useMemo<DuaEntry[]>(() => {
    if (isCategory(category)) return getCategoryEntries(category);
    const single = isFavorites ? null : getByKey(category);
    return single ? [single] : [];
  }, [category, isFavorites]);
  const entries = useMemo(
    () => (isFavorites ? favorites.map(getByKey).filter((d) => d !== null) : fixed),
    [isFavorites, favorites, fixed],
  );

  const title = isCategory(category) ? t(`duaCategories.${category}`) : t(isFavorites ? 'dua.favorites' : 'home.dua');
  return (
    <Screen scroll={false} title={title} subtitle={entries.length > 1 ? t('dua.count', { n: entries.length }) : undefined}>
      <FlashList
        data={entries}
        keyExtractor={(d) => d.key}
        renderItem={({ item }) => <DuaCard key={item.key} dua={item} />}
        ItemSeparatorComponent={Gap}
        ListHeaderComponent={
          entries.length > 1 ? (
            <View style={{ paddingBottom: spacing.md }}>
              <PrimaryButton kind="soft" icon={Layers} label={t('track.session')} onPress={() => router.push(`/dua/session?category=${category}`)} />
            </View>
          ) : null
        }
        ListEmptyComponent={<EmptyState icon={isFavorites ? Heart : Search} body={t(isFavorites ? 'dua.favoritesEmpty' : 'dua.noResults')} />}
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: insets.bottom + spacing.xxl, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' }}
      />
    </Screen>
  );
}
