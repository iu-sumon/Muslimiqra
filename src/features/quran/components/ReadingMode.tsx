import { useCallback, useEffect, useMemo, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, View } from 'react-native';
import { FlashList, type ViewToken } from '@shopify/flash-list';
import { useKeepAwake } from 'expo-keep-awake';
import { StatusBar } from 'expo-status-bar';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, ArabicText, IconButton, LoadingSkeleton, MAX_WIDTH, PrimaryButton, ProgressBar, Stepper, Toggle } from '@/components/common';
import { Check, Close, Minus, Plus } from '@/components/common/icons';
import { BASMALA, getSurahMeta, getSurahText, type SurahMeta } from '@/content';
import { useI18n, type TranslationKey } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { pageColors, radius, spacing, ThemeOverride, useTheme } from '@/theme';
import { clamp, toArabicDigits } from '@/utils/number';

import { passageOf, passagesByPage, passagesByVerse } from '../passages';
import { useRecitation } from '../recitation';
import { PAGE_COLORS, updateQuranPrefs, type PageColor } from '../slice';
import { useReadingRecord, useStartAt, useTranslation } from '../useReader';
import { PlayerBar } from './PlayerBar';

const VIEWABILITY = { itemVisiblePercentThreshold: 10, minimumViewTime: 250 };
const TOP_BAR = 56;

const PAGES: Record<PageColor, { theme: 'paper' | 'modernLight' | 'dark' | 'modernDark'; label: TranslationKey }> = {
  paper: { theme: 'paper', label: 'quran.pagePaper' },
  white: { theme: 'modernLight', label: 'quran.pageWhite' },
  dark: { theme: 'dark', label: 'quran.pageDark' },
  black: { theme: 'modernDark', label: 'quran.pageBlack' },
};

interface ReadingModeProps {
  meta: SurahMeta;
  startAyah: number;
  /** Called with the verse the reader was on. */
  onClose: (ayah: number) => void;
  onOpenSurah: (surah: number) => void;
}

/** The whole screen given to the text: no menus, a page colour of its own, and a screen that stays on. */
export function ReadingMode(props: ReadingModeProps) {
  const page = useAppSelector((s) => s.quran.prefs.readingPage);
  return (
    <ThemeOverride mode={PAGES[page].theme}>
      <ReadingScreen {...props} />
    </ThemeOverride>
  );
}

function ReadingScreen({ meta, startAyah, onClose, onOpenSurah }: ReadingModeProps) {
  useKeepAwake();
  const i18n = useI18n();
  const { t, num } = i18n;
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const translated = useAppSelector((s) => s.quran.prefs.readingTranslation);
  const recitation = useRecitation();
  const [ayah, setAyah] = useState(startAyah);
  const [controls, setControls] = useState(true);
  const [panelHeight, setPanelHeight] = useState(0);
  const toggleControls = useCallback(() => setControls((on) => !on), []);
  useReadingRecord(meta.id, ayah);

  useEffect(() => {
    const handler = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose(ayah);
      return true;
    });
    return () => handler.remove();
  }, [onClose, ayah]);

  const title = i18n.pick(meta);
  const place = `${t('quran.page')} ${num(getSurahText(meta.id).page[ayah - 1] ?? 1)}, ${num(`${meta.id}:${ayah}`)}`;
  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      {/* Like the running title of a printed book. The bar with the controls covers it. */}
      <Pressable accessible={false} onPress={toggleControls} style={[styles.running, { marginTop: insets.top }]}>
        <AppText variant="caption" color="textSecondary" numberOfLines={1}>
          {title}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {place}
        </AppText>
      </Pressable>
      {/* Verses are grouped differently with and without the translation, so the list starts again at the same verse. */}
      <Pages key={String(translated)} meta={meta} translated={translated} ayah={ayah} onAyah={setAyah} onTap={toggleControls} onOpenSurah={onOpenSurah} />

      {controls ? (
        <>
          <Animated.View entering={FadeIn.duration(150)} style={[styles.top, { paddingTop: insets.top, backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.topRow}>
              <IconButton icon={Close} label={t('quran.exitReading')} onPress={() => onClose(ayah)} />
              <View style={styles.fill}>
                <AppText variant="title" numberOfLines={1} accessibilityRole="header">
                  {title}
                </AppText>
                <AppText variant="caption" color="textSecondary" numberOfLines={1}>
                  {place}
                </AppText>
              </View>
            </View>
          </Animated.View>
          {recitation ? <PlayerBar bottom={panelHeight + spacing.sm} /> : null}
          <Animated.View
            entering={FadeIn.duration(150)}
            onLayout={(e) => setPanelHeight(e.nativeEvent.layout.height)}
            style={[styles.panel, { paddingBottom: insets.bottom + spacing.md, backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Panel />
          </Animated.View>
        </>
      ) : (
        <View style={[styles.progress, { bottom: insets.bottom }]}>
          <ProgressBar value={ayah / meta.count} height={3} />
        </View>
      )}
    </View>
  );
}

interface PagesProps {
  meta: SurahMeta;
  translated: boolean;
  ayah: number;
  onAyah: (update: (ayah: number) => number) => void;
  onTap: () => void;
  onOpenSurah: (surah: number) => void;
}

function Pages({ meta, translated, ayah, onAyah, onTap, onOpenSurah }: PagesProps) {
  const i18n = useI18n();
  const { t, num } = i18n;
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { arabicSize, translationSize } = useAppSelector((s) => s.quran.prefs);
  const text = getSurahText(meta.id);
  const { lines, loading, failed } = useTranslation(meta.id, translated);
  const passages = useMemo(() => (translated ? passagesByVerse(text.page) : passagesByPage(text.page)), [translated, text]);
  const indexes = useMemo(() => passages.map((_, i) => i), [passages]);
  // Only the first value counts: after that the reader is the one who scrolls.
  const [start] = useState(() => passageOf(passages, ayah));
  const { list, settled, settledRef, onLoad } = useStartAt(start);

  const onViewable = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken<number>[] }) => {
      if (!settledRef.current) return;
      const first = viewableItems.find((v) => v.isViewable);
      const passage = first && passages[first.item];
      // Several verses share a page, so the exact verse is kept while its page is still the one on screen.
      if (passage) onAyah((now) => (now >= passage.from && now <= passage.to ? now : passage.from));
    },
    [passages, onAyah, settledRef],
  );

  const renderItem = useCallback(
    ({ item }: { item: number }) => {
      const passage = passages[item];
      if (!passage) return null;
      const { page, from, to } = passage;
      const arabic = text.ar.slice(from - 1, to).map((verse, i) => `${verse} \u06DD${toArabicDigits(from + i)}`);
      const translation = lines?.[from - 1];
      const turns = passages[item + 1]?.page !== page;
      return (
        <Pressable accessibilityHint={t('quran.readingHint')} accessibilityLanguage={translated ? undefined : 'ar'} onPress={onTap} style={styles.passage}>
          <ArabicText size={arabicSize}>{arabic.join(' ')}</ArabicText>
          {translated && translation ? (
            <AppText style={{ fontSize: translationSize, lineHeight: translationSize * 1.8 }}>
              {num(from)}. {translation}
            </AppText>
          ) : null}
          {turns ? (
            <View style={styles.turn}>
              <View style={[styles.rule, { backgroundColor: colors.border }]} />
              <AppText variant="caption" color="textSecondary">
                {num(page)}
              </AppText>
              <View style={[styles.rule, { backgroundColor: colors.border }]} />
            </View>
          ) : null}
        </Pressable>
      );
    },
    [passages, text, lines, translated, arabicSize, translationSize, colors.border, num, onTap, t],
  );

  const next = meta.id < 114 ? getSurahMeta(meta.id + 1) : null;
  return (
    <FlashList
      ref={list}
      data={indexes}
      keyExtractor={String}
      renderItem={renderItem}
      showsVerticalScrollIndicator={false}
      style={settled ? undefined : styles.hidden}
      onLoad={onLoad}
      onViewableItemsChanged={onViewable}
      viewabilityConfig={VIEWABILITY}
      contentContainerStyle={{ ...styles.content, paddingBottom: insets.bottom + 200 }}
      ListHeaderComponent={
        <Pressable accessible={false} onPress={onTap} style={styles.header}>
          <ArabicText size={34} align="center">
            {meta.ar}
          </ArabicText>
          {meta.id !== 1 && meta.id !== 9 ? (
            <ArabicText size={26} align="center" color="accentText">
              {BASMALA}
            </ArabicText>
          ) : null}
          {failed ? (
            <AppText variant="caption" color="danger" align="center">
              {t('quran.translationFallback')}
            </AppText>
          ) : null}
          {loading ? <LoadingSkeleton lines={2} /> : null}
        </Pressable>
      }
      ListFooterComponent={
        next ? <PrimaryButton kind="soft" style={styles.next} label={t('quran.nextSurah', { name: i18n.pick(next) })} onPress={() => onOpenSurah(next.id)} /> : null
      }
    />
  );
}

function Panel() {
  const { t, num } = useI18n();
  const { colors, color } = useTheme();
  const dispatch = useAppDispatch();
  const { arabicSize, translationSize, readingPage, readingTranslation } = useAppSelector((s) => s.quran.prefs);
  const resize = (by: 1 | -1) =>
    dispatch(updateQuranPrefs({ arabicSize: clamp(arabicSize + by * 2, 20, 48), translationSize: clamp(translationSize + by, 12, 28) }));
  return (
    <View style={styles.panelBody}>
      <View style={styles.row}>
        <AppText variant="label" style={styles.fill}>
          {t('quran.pageColor')}
        </AppText>
        <View accessibilityRole="radiogroup" accessibilityLabel={t('quran.pageColor')} style={styles.swatches}>
          {PAGE_COLORS.map((page) => {
            const c = pageColors(color, PAGES[page].theme);
            const selected = page === readingPage;
            return (
              <Pressable
                key={page}
                accessibilityRole="radio"
                aria-checked={selected}
                accessibilityLabel={t(PAGES[page].label)}
                hitSlop={2}
                onPress={() => dispatch(updateQuranPrefs({ readingPage: page }))}
                style={[styles.swatch, { backgroundColor: c.background, borderColor: selected ? colors.accent : colors.textSecondary, borderWidth: selected ? 3 : 1 }]}
              >
                {selected ? <Check size={18} color={c.text} strokeWidth={2.6} /> : null}
              </Pressable>
            );
          })}
        </View>
      </View>
      <View style={styles.row}>
        <AppText variant="label" style={styles.fill}>
          {t('quran.textSize')}
        </AppText>
        <Stepper
          value={num(arabicSize)}
          decreaseIcon={Minus}
          increaseIcon={Plus}
          decreaseLabel={`${t('quran.textSize')}: ${t('common.decrease')}`}
          increaseLabel={`${t('quran.textSize')}: ${t('common.increase')}`}
          canDecrease={arabicSize > 20}
          canIncrease={arabicSize < 48}
          onChange={resize}
        />
      </View>
      <View style={styles.row}>
        <AppText variant="label" style={styles.fill}>
          {t('quran.showTranslation')}
        </AppText>
        <Toggle label={t('quran.showTranslation')} value={readingTranslation} onChange={(on) => dispatch(updateQuranPrefs({ readingTranslation: on }))} />
      </View>
      <AppText variant="caption" color="textSecondary" align="center">
        {t('quran.readingHint')}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  hidden: { opacity: 0 },
  content: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  header: { paddingHorizontal: spacing.xl, paddingVertical: spacing.md, gap: spacing.xs },
  passage: { paddingHorizontal: spacing.xl, paddingBottom: spacing.lg, gap: spacing.sm },
  turn: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingTop: spacing.sm },
  rule: { flex: 1, height: StyleSheet.hairlineWidth },
  next: { marginHorizontal: spacing.xl, marginTop: spacing.md },
  running: { height: TOP_BAR, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md, paddingHorizontal: spacing.xl },
  top: { position: 'absolute', top: 0, left: 0, right: 0, borderBottomWidth: StyleSheet.hairlineWidth },
  topRow: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', height: TOP_BAR, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.sm },
  panel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: spacing.md,
    paddingHorizontal: spacing.xl,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: 0,
  },
  panelBody: { width: '100%', maxWidth: MAX_WIDTH - 80, alignSelf: 'center', gap: spacing.xs },
  row: { minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  swatches: { flexDirection: 'row', gap: spacing.md },
  swatch: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  progress: { position: 'absolute', left: 0, right: 0, pointerEvents: 'none' },
});
