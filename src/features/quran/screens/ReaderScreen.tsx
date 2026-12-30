import { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { FlashList, type ViewToken } from '@shopify/flash-list';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { QuranVerseCard } from '@/components/cards/QuranVerseCard';
import { AppText, IconButton, LoadingSkeleton, MAX_WIDTH, PrimaryButton } from '@/components/common';
import { Glasses, Sliders } from '@/components/common/icons';
import { getSurahMeta, getSurahText, getTransliteration, type SurahMeta } from '@/content';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing, ThemeOverride, useTheme } from '@/theme';
import { clamp } from '@/utils/number';

import { PlayerBar } from '../components/PlayerBar';
import { QuranHeader } from '../components/QuranHeader';
import { ReadingMode } from '../components/ReadingMode';
import { SurahHero } from '../components/SurahHero';
import { SurahPicker } from '../components/SurahPicker';
import { VerseSheets } from '../components/VerseSheets';
import { playFrom, toggleIfReciting, useRecitation } from '../recitation';
import { shareVerse } from '../shareVerse';
import { toggleBookmark } from '../slice';
import { useReadingRecord, useStartAt, useTranslation } from '../useReader';

const PLAYER_SPACE = 150;
const VIEWABILITY = { itemVisiblePercentThreshold: 30, minimumViewTime: 250 };

export function ReaderScreen() {
  const params = useLocalSearchParams<{ surah: string; ayah?: string }>();
  const surah = clamp(Math.floor(Number(params.surah)) || 1, 1, 114);
  const meta = getSurahMeta(surah);
  const [reading, setReading] = useState(false);
  // Where the last switch between the two views happened, so each opens at the verse the other was on.
  const [left, setLeft] = useState<{ surah: number; ayah: number } | null>(null);
  const ayah = left?.surah === surah ? left.ayah : clamp(Math.floor(Number(params.ayah)) || 1, 1, meta.count);
  const change = (on: boolean) => (at: number) => {
    setLeft({ surah, ayah: at });
    setReading(on);
  };
  const readerTheme = useAppSelector((s) => s.quran.prefs.readerTheme);
  if (reading) {
    return <ReadingMode key={surah} meta={meta} startAyah={ayah} onClose={change(false)} onOpenSurah={(id) => router.setParams({ surah: String(id), ayah: undefined })} />;
  }
  return (
    <ThemeOverride mode={readerTheme}>
      <Reader key={`${surah}:${ayah}`} meta={meta} startAyah={ayah} onRead={change(true)} />
    </ThemeOverride>
  );
}

function Reader({ meta, startAyah, onRead }: { meta: SurahMeta; startAyah: number; onRead: (ayah: number) => void }) {
  const i18n = useI18n();
  const { t } = i18n;
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const haptics = useHaptics();
  const surah = meta.id;
  const text = getSurahText(surah);
  const prefs = useAppSelector((s) => s.quran.prefs);
  const bookmarks = useAppSelector((s) => s.quran.bookmarks);
  const recitation = useRecitation();
  const { lines, loading, failed } = useTranslation(surah, prefs.showTranslation);
  const [menuAyah, setMenuAyah] = useState<number | null>(null);
  const [choosing, setChoosing] = useState(false);
  const [visibleAyah, setVisibleAyah] = useState(startAyah);
  const { list, settled, settledRef, onLoad } = useStartAt(startAyah - 1);

  const ayahs = useMemo(() => Array.from({ length: meta.count }, (_, i) => i + 1), [meta.count]);
  const bookmarked = useMemo(() => new Set(bookmarks.filter((b) => b.surah === surah).map((b) => b.ayah)), [bookmarks, surah]);

  useReadingRecord(surah, visibleAyah);

  // Follow the recitation.
  const recitingAyah = recitation?.surah === surah && recitation.playing ? recitation.ayah : null;
  useEffect(() => {
    if (recitingAyah) void list.current?.scrollToIndex({ index: recitingAyah - 1, animated: true, viewPosition: 0.1 });
  }, [list, recitingAyah]);

  const onViewable = useCallback(({ viewableItems }: { viewableItems: ViewToken<number>[] }) => {
    if (!settledRef.current) return;
    const first = viewableItems.find((v) => v.isViewable);
    if (first) setVisibleAyah(first.item);
  }, [settledRef]);

  const onPlay = useCallback(
    (ayah: number) => {
      if (!toggleIfReciting(surah, ayah)) playFrom(surah, ayah, prefs.reciterId);
    },
    [surah, prefs.reciterId],
  );
  const onShare = useCallback((ayah: number) => shareVerse(i18n, surah, ayah, lines?.[ayah - 1] ?? null), [i18n, surah, lines]);
  const onBookmark = useCallback(
    (ayah: number) => {
      haptics.success();
      dispatch(toggleBookmark({ surah, ayah, at: Date.now() }));
    },
    [haptics, dispatch, surah],
  );
  const latin = prefs.showTransliteration ? getTransliteration(surah) : null;

  const renderItem = useCallback(
    ({ item: ayah }: { item: number }) => (
      <QuranVerseCard
        surah={surah}
        ayah={ayah}
        arabic={text.ar[ayah - 1] ?? ''}
        transliteration={latin?.[ayah - 1] ?? null}
        translation={lines?.[ayah - 1] ?? null}
        arabicSize={prefs.arabicSize}
        translationSize={prefs.translationSize}
        bookmarked={bookmarked.has(ayah)}
        sajda={text.sajda.includes(ayah)}
        onPlay={onPlay}
        onShare={onShare}
        onBookmark={onBookmark}
        onOpenMenu={setMenuAyah}
      />
    ),
    [surah, text, lines, latin, prefs.arabicSize, prefs.translationSize, bookmarked, onPlay, onShare, onBookmark],
  );

  const next = surah < 114 ? getSurahMeta(surah + 1) : null;
  const position = `${t('quran.juz')} ${i18n.num(text.juz[visibleAyah - 1] ?? 1)}, ${t('quran.page')} ${i18n.num(text.page[visibleAyah - 1] ?? 1)}`;
  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <QuranHeader
        title={i18n.pick(meta)}
        subtitle={position}
        onTitlePress={() => setChoosing(true)}
        titleHint={t('quran.chooseSurah')}
        right={
          <>
            <IconButton icon={Glasses} label={t('quran.readingMode')} onPress={() => onRead(visibleAyah)} />
            <IconButton icon={Sliders} label={t('quran.settings')} onPress={() => router.push('/settings/reading')} />
          </>
        }
      />
      <FlashList
        ref={list}
        data={ayahs}
        keyExtractor={String}
        renderItem={renderItem}
        style={settled ? undefined : styles.hidden}
        onLoad={onLoad}
        onViewableItemsChanged={onViewable}
        viewabilityConfig={VIEWABILITY}
        contentContainerStyle={{ ...styles.content, paddingBottom: insets.bottom + (recitation ? PLAYER_SPACE : spacing.xxl) }}
        ListHeaderComponent={
          <View style={styles.header}>
            <SurahHero meta={meta} onPlay={() => playFrom(surah, visibleAyah, prefs.reciterId)} />
            {failed ? (
              <AppText variant="caption" color="danger" align="center">
                {t('quran.translationFallback')}
              </AppText>
            ) : null}
            {loading ? <LoadingSkeleton lines={2} /> : null}
          </View>
        }
        ListFooterComponent={
          next ? (
            <PrimaryButton style={styles.next} label={t('quran.nextSurah', { name: i18n.pick(next) })} onPress={() => router.replace(`/quran/${next.id}`)} />
          ) : null
        }
      />
      <PlayerBar bottom={insets.bottom + spacing.md} />
      <VerseSheets surah={surah} ayah={menuAyah} translation={menuAyah ? (lines?.[menuAyah - 1] ?? null) : null} onClose={() => setMenuAyah(null)} />
      <SurahPicker visible={choosing} current={surah} onClose={() => setChoosing(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  hidden: { opacity: 0 },
  content: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.xs, paddingBottom: spacing.lg, gap: spacing.sm },
  next: { margin: spacing.lg },
});
