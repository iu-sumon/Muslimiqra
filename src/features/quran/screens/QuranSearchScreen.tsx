import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, ArabicText, EmptyState, ListRow, MAX_WIDTH, PrimaryButton, Screen } from '@/components/common';
import { Search } from '@/components/common/icons';
import { SearchField } from '@/components/forms/SearchField';
import { getSurahMeta, getVerse, type VerseRef } from '@/content';
import { useI18n } from '@/i18n';
import { spacing, useTheme } from '@/theme';

import { RESULT_LIMIT, searchQuran } from '../search';

const DEBOUNCE = 300;
const open = ([surah, ayah]: VerseRef) => router.push(`/quran/${surah}?ayah=${ayah}`);

export function QuranSearchScreen() {
  const i18n = useI18n();
  const { t, num } = i18n;
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => setQuery(text), DEBOUNCE);
    return () => clearTimeout(timer);
  }, [text]);
  const { jump, surahs, verses, total } = useMemo(() => searchQuran(query), [query]);
  const nothing = !!query.trim() && !jump && !surahs.length && !verses.length;

  return (
    <Screen scroll={false} title={t('quran.searchTitle')}>
      <View style={styles.search}>
        <SearchField autoFocus value={text} onChangeText={setText} placeholder={t('quran.searchPlaceholder')} />
      </View>
      <FlashList
        data={verses}
        keyExtractor={(v) => v.join(':')}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ ...styles.content, paddingBottom: insets.bottom + spacing.xl }}
        ListHeaderComponent={
          <View>
            {jump ? <PrimaryButton label={t('quran.goTo', { ref: jump.join(':') })} onPress={() => open(jump)} /> : null}
            {surahs.slice(0, 6).map((s) => (
              <ListRow key={s.id} title={`${num(s.id)}. ${i18n.pick(s)}`} subtitle={i18n.pick({ bn: s.meaningBn, en: s.meaningEn })} onPress={() => router.push(`/quran/${s.id}`)} />
            ))}
            {total ? (
              <AppText variant="label" color="textSecondary" style={styles.count} accessibilityLiveRegion="polite">
                {t('quran.searchCount', { n: total })}
                {total > RESULT_LIMIT ? `. ${t('quran.searchLimited', { n: RESULT_LIMIT })}` : ''}
              </AppText>
            ) : null}
            {nothing ? <EmptyState icon={Search} body={t('quran.searchEmpty', { query: query.trim() })} /> : null}
            {query.trim() ? null : <EmptyState icon={Search} body={t('quran.searchHint')} />}
          </View>
        }
        renderItem={({ item }) => {
          const verse = getVerse(...item);
          return (
            <Pressable accessibilityRole="button" onPress={() => open(item)} style={({ pressed }) => [styles.verse, { borderBottomColor: colors.border, opacity: pressed ? 0.6 : 1 }]}>
              <AppText variant="caption" color="accentText">
                {t('quran.ayahRef', { surah: i18n.pick(getSurahMeta(item[0])), ayah: item.join(':') })}
              </AppText>
              <ArabicText size={22} numberOfLines={2}>
                {verse.ar}
              </ArabicText>
              <AppText numberOfLines={4}>{i18n.pick(verse)}</AppText>
            </Pressable>
          );
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  content: { paddingHorizontal: spacing.lg, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  count: { paddingTop: spacing.lg },
  verse: { gap: spacing.sm, paddingVertical: spacing.lg, borderBottomWidth: StyleSheet.hairlineWidth },
});
