import { getHadiths, getSurahMeta, getVerse, type VerseRef } from '@/content';
import type { I18n } from '@/i18n';

/** A verse as [surah, ayah], or the number of a hadith in the Forty Hadith. */
export type Ref = VerseRef | number;

/** The checked text a reference points to. Nothing is written by hand here. */
export function readRef(ref: Ref, i18n: I18n) {
  const { t, pick } = i18n;
  if (typeof ref === 'number') {
    const hadith = getHadiths().find((h) => h.id === ref)!;
    return { title: t('hadith.number', { n: ref }), source: t('hadith.source', { n: ref }), arabic: hadith.ar, text: pick(hadith) };
  }
  const [surah, ayah] = ref;
  const title = t('quran.ayahRef', { surah: pick(getSurahMeta(surah)), ayah: `${surah}:${ayah}` });
  const verse = getVerse(surah, ayah);
  return { title, source: title, arabic: verse.ar, text: pick(verse) };
}
