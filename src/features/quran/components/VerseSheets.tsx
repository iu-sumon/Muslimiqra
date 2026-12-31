import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, ArabicText, BottomSheet, ChipRow, EmptyState, ErrorState, ListRow, LoadingSkeleton } from '@/components/common';
import { Bookmark, Book, Pencil, Play, Repeat, RepeatAll, Share, Words } from '@/components/common/icons';
import { getSurahMeta } from '@/content';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';

import { useGetTafsirQuery, useGetWordsQuery } from '../api';
import { TAFSIRS } from '../constants';
import { playFrom } from '../recitation';
import { shareVerse } from '../shareVerse';
import { toggleBookmark, updateQuranPrefs } from '../slice';

import { VerseNote, VerseRange } from './VerseTools';

interface VerseSheetsProps {
  surah: number;
  /** The verse whose menu is open, or null. */
  ayah: number | null;
  translation: string | null;
  onClose: () => void;
}

type SheetView = 'menu' | 'words' | 'tafsir' | 'note' | 'range';

/** Actions for one verse. Word meanings and tafsir replace the menu inside the same sheet. */
export function VerseSheets({ surah, ayah, translation, onClose }: VerseSheetsProps) {
  const i18n = useI18n();
  const { t } = i18n;
  const [view, setView] = useState<SheetView>('menu');
  const [shown, setShown] = useState(ayah ?? 1);
  // Keeps the last verse on screen while the sheet slides away.
  if (ayah !== null && ayah !== shown) {
    setShown(ayah);
    setView('menu');
  }
  const close = () => {
    onClose();
    setView('menu');
  };
  const ref = t('quran.ayahRef', { surah: i18n.pick(getSurahMeta(surah)), ayah: `${surah}:${shown}` });
  const title = view === 'menu' ? ref : `${t(view === 'note' || view === 'range' ? `track.${view}` : `quran.${view}`)}, ${i18n.num(`${surah}:${shown}`)}`;
  return (
    <BottomSheet visible={ayah !== null} onClose={close} title={title}>
      {view === 'menu' ? (
        <VerseMenu surah={surah} ayah={shown} translation={translation} onClose={close} onView={setView} />
      ) : view === 'words' ? (
        <WordList verse={`${surah}:${shown}`} />
      ) : view === 'tafsir' ? (
        <Tafsir verse={`${surah}:${shown}`} />
      ) : view === 'note' ? (
        <VerseNote surah={surah} ayah={shown} onDone={close} />
      ) : (
        <VerseRange surah={surah} ayah={shown} onDone={close} />
      )}
    </BottomSheet>
  );
}

interface VerseMenuProps {
  surah: number;
  ayah: number;
  translation: string | null;
  onClose: () => void;
  onView: (view: SheetView) => void;
}

function VerseMenu({ surah, ayah, translation, onClose, onView }: VerseMenuProps) {
  const i18n = useI18n();
  const { t } = i18n;
  const haptics = useHaptics();
  const dispatch = useAppDispatch();
  const reciterId = useAppSelector((s) => s.quran.prefs.reciterId);
  const bookmarked = useAppSelector((s) => s.quran.bookmarks.some((b) => b.surah === surah && b.ayah === ayah));
  const noted = useAppSelector((s) => !!s.quran.notes[`${surah}:${ayah}`]);
  const run = (action: () => void) => {
    action();
    onClose();
  };
  const share = () => shareVerse(i18n, surah, ayah, translation);
  return (
    <View>
      <ListRow icon={Play} title={t('quran.playFrom')} onPress={() => run(() => playFrom(surah, ayah, reciterId))} right={<View />} />
      <ListRow icon={Repeat} title={t('quran.repeat')} onPress={() => run(() => playFrom(surah, ayah, reciterId, true))} right={<View />} />
      <ListRow icon={RepeatAll} title={t('track.range')} onPress={() => onView('range')} />
      <ListRow icon={Words} title={t('quran.words')} onPress={() => onView('words')} />
      <ListRow icon={Book} title={t('quran.tafsir')} onPress={() => onView('tafsir')} />
      <ListRow
        icon={Bookmark}
        title={t(bookmarked ? 'quran.unbookmark' : 'quran.bookmark')}
        onPress={() =>
          run(() => {
            haptics.success();
            dispatch(toggleBookmark({ surah, ayah, at: Date.now() }));
          })
        }
        right={<View />}
      />
      <ListRow icon={Pencil} title={t(noted ? 'track.noteEdit' : 'track.note')} onPress={() => onView('note')} />
      <ListRow icon={Share} title={t('common.share')} onPress={() => run(share)} right={<View />} last />
    </View>
  );
}

function WordList({ verse }: { verse: string }) {
  const { lang } = useI18n();
  const { colors } = useTheme();
  const { data, error, refetch, isFetching } = useGetWordsQuery({ verse, language: lang });
  if (isFetching && !data) return <LoadingSkeleton lines={6} height={22} />;
  if (error || !data) return <ErrorState error={error} onRetry={() => void refetch()} />;
  return (
    <View style={styles.words}>
      {data.map((w) => (
        <View key={w.id} style={[styles.word, { backgroundColor: colors.elevated }]}>
          <ArabicText size={24} align="center" style={styles.wordArabic}>
            {w.arabic}
          </ArabicText>
          <AppText variant="label" align="center">
            {w.meaning}
          </AppText>
          {w.transliteration ? (
            <AppText variant="caption" color="textSecondary" align="center">
              {w.transliteration}
            </AppText>
          ) : null}
        </View>
      ))}
    </View>
  );
}

function Tafsir({ verse }: { verse: string }) {
  const { t, lang } = useI18n();
  const dispatch = useAppDispatch();
  const key = lang === 'bn' ? 'tafsirBn' : 'tafsirEn';
  const tafsirId = useAppSelector((s) => s.quran.prefs[key]);
  const { currentData: data, error, refetch, isFetching } = useGetTafsirQuery({ tafsirId, verse });
  return (
    <>
      <ChipRow
        label={t('quran.tafsirSource')}
        options={TAFSIRS[lang].map((x) => ({ value: x.id as number, label: x.name }))}
        value={tafsirId}
        onChange={(id) => dispatch(updateQuranPrefs({ [key]: id }))}
      />
      {isFetching && !data ? (
        <LoadingSkeleton lines={8} />
      ) : error || !data ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : data.length === 0 ? (
        <EmptyState icon={Book} body={t('quran.tafsirEmpty')} />
      ) : (
        data.map((b, i) =>
          b.kind === 'arabic' ? (
            <ArabicText key={i} size={22}>
              {b.text}
            </ArabicText>
          ) : (
            <AppText key={i} variant={b.kind === 'heading' ? 'title' : 'body'} selectable>
              {b.text}
            </AppText>
          ),
        )
      )}
    </>
  );
}

const styles = StyleSheet.create({
  // Words follow the Arabic reading direction, right to left.
  words: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: spacing.sm },
  word: { borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, minWidth: 76, alignItems: 'center' },
  wordArabic: { lineHeight: 50 },
});
