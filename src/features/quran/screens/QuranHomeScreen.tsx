import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { router, useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, EmptyState, IconButton, MAX_WIDTH, TAB_BAR_SPACE } from '@/components/common';
import { Bookmark, Search, Sliders } from '@/components/common/icons';
import { getSurahMeta, quranNav, surahs, type SurahMeta, type VerseRef } from '@/content';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';

import { LastReadCard } from '../components/LastReadCard';
import { QuranHeader } from '../components/QuranHeader';
import { SurahRow } from '../components/SurahRow';
import { clearHistory, type ReadingPosition } from '../slice';

const TABS = ['surahs', 'juz', 'hizb', 'page', 'bookmarks', 'history'] as const;
type Tab = (typeof TABS)[number];
type Row =
  | { type: 'surah'; key: string; surah: SurahMeta }
  | { type: 'part'; key: string; number: number; label: string; at: VerseRef }
  | { type: 'position'; key: string; at: ReadingPosition };

const open = (surah: number, ayah?: number) => router.push(ayah && ayah > 1 ? `/quran/${surah}?ayah=${ayah}` : `/quran/${surah}`);

export function QuranHomeScreen() {
  const i18n = useI18n();
  const { t, num } = i18n;
  const { colors, brand } = useTheme();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const dispatch = useAppDispatch();
  const [tab, setTab] = useState<Tab>('surahs');
  const bookmarks = useAppSelector((s) => s.quran.bookmarks);
  const history = useAppSelector((s) => s.quran.history);
  const notes = useAppSelector((s) => s.quran.notes);

  const rows = useMemo<Row[]>(() => {
    if (tab === 'surahs') return surahs.map((surah) => ({ type: 'surah', key: `s${surah.id}`, surah }));
    if (tab === 'bookmarks' || tab === 'history') {
      return (tab === 'bookmarks' ? bookmarks : history).map((at) => ({ type: 'position', key: `${tab}${at.surah}:${at.ayah}`, at }));
    }
    return quranNav[tab].map((at, i) => ({ type: 'part', key: `${tab}${i}`, number: i + 1, label: `${t(`quran.${tab}`)} ${num(i + 1)}`, at }));
  }, [tab, bookmarks, history, t, num]);

  const renderItem = useCallback(
    ({ item }: { item: Row }) => {
      const verses = (meta: SurahMeta) => `${i18n.pick({ bn: meta.meaningBn, en: meta.meaningEn })} • ${t('quran.ayahs', { n: meta.count })}`;
      if (item.type === 'surah') {
        const { surah } = item;
        return <SurahRow badge={num(surah.id)} title={i18n.pick(surah)} subtitle={verses(surah)} arabic={surah.ar} onPress={() => open(surah.id)} />;
      }
      const [surah, ayah] = item.type === 'part' ? item.at : [item.at.surah, item.at.ayah];
      const meta = getSurahMeta(surah);
      const ref = { surah: i18n.pick(meta), ayah: `${surah}:${ayah}` };
      if (item.type === 'part') return <SurahRow badge={num(item.number)} title={item.label} subtitle={t('quran.startsAt', ref)} onPress={() => open(surah, ayah)} />;
      const note = item.key.startsWith('bookmarks') ? notes[`${surah}:${ayah}`] : undefined;
      return <SurahRow badge={num(surah)} title={t('quran.ayahRef', ref)} subtitle={note ?? verses(meta)} arabic={meta.ar} onPress={() => open(surah, ayah)} />;
    },
    [i18n, t, num, notes],
  );

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      {focused ? <StatusBar style={brand.skyIsDark ? 'light' : 'dark'} /> : null}
      <QuranHeader
        filled
        title={t('quran.title')}
        right={
          <>
            <IconButton icon={Search} label={t('quran.searchTitle')} onPress={() => router.push('/quran/search')} />
            <IconButton icon={Sliders} label={t('quran.settings')} onPress={() => router.push('/settings/reading')} />
          </>
        }
      />
      <FlashList
        data={rows}
        keyExtractor={(r) => r.key}
        getItemType={(r) => r.type}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ ...styles.content, paddingBottom: insets.bottom + TAB_BAR_SPACE }}
        ListHeaderComponent={
          <View style={styles.head}>
            <TabStrip value={tab} onChange={setTab} />
            <LastReadCard />
          </View>
        }
        ListEmptyComponent={<EmptyState icon={Bookmark} body={t(tab === 'history' ? 'home.recentEmpty' : 'quran.bookmarksEmpty')} />}
        ListFooterComponent={
          tab === 'history' && history.length ? (
            <Pressable accessibilityRole="button" onPress={() => dispatch(clearHistory())} style={styles.clear}>
              <AppText variant="label" color="danger">
                {t('quran.clearHistory')}
              </AppText>
            </Pressable>
          ) : null
        }
      />
    </View>
  );
}

/** The open tab is a filled pill; the others are plain words. */
function TabStrip({ value, onChange }: { value: Tab; onChange: (tab: Tab) => void }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityRole="tablist" accessibilityLabel={t('quran.title')} style={styles.tabs} contentContainerStyle={styles.tabsContent}>
      {TABS.map((tab) => {
        const selected = tab === value;
        return (
          <Pressable
            key={tab}
            accessibilityRole="tab"
            aria-selected={selected}
            onPress={() => onChange(tab)}
            style={({ pressed }) => [styles.tab, selected && { backgroundColor: colors.accent }, pressed && styles.pressed]}
          >
            <AppText variant="label" style={{ color: selected ? colors.onAccent : colors.textSecondary }}>
              {t(`quran.${tab}`)}
            </AppText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: spacing.lg, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  head: { gap: spacing.md, paddingTop: spacing.md, paddingBottom: spacing.lg },
  tabs: { flexGrow: 0, marginHorizontal: -spacing.lg },
  tabsContent: { paddingHorizontal: spacing.lg, gap: spacing.xs },
  tab: { minHeight: 42, justifyContent: 'center', paddingHorizontal: spacing.lg, borderRadius: radius.md },
  pressed: { opacity: 0.6 },
  clear: { alignItems: 'center', padding: spacing.lg },
});
