/** Typed access to the bundled content. Large files are only evaluated on first use. */
import citiesJson from './cities.json';
import navJson from './quran/nav.json';
import surahsJson from './quran/surahs.json';
import { surahLoaders } from './quran/loaders';
import type { City, Dua, DuaChapter, Hadith, SurahMeta, SurahText, VerseRef } from './types';

export type * from './types';

export const surahs = surahsJson as SurahMeta[];
export const quranNav = navJson as unknown as { juz: VerseRef[]; hizb: VerseRef[]; page: VerseRef[] };
export const cities = citiesJson as City[];

export const BASMALA = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ';

export function getSurahMeta(id: number): SurahMeta {
  const meta = surahs[id - 1];
  if (!meta) throw new Error(`Unknown surah ${id}`);
  return meta;
}

export function getSurahText(id: number): SurahText {
  const load = surahLoaders[id];
  if (!load) throw new Error(`Unknown surah ${id}`);
  return load();
}

/** Pronunciation in Latin letters, published word by word by quran.com. One string for each verse. */
export const getTransliteration = (surah: number) => (require('./quran/transliteration.json') as string[][])[surah - 1] ?? [];

export function getVerse(surah: number, ayah: number) {
  const text = getSurahText(surah);
  return { ar: text.ar[ayah - 1] ?? '', bn: text.bn[ayah - 1] ?? '', en: text.en[ayah - 1] ?? '' };
}

export const getDuaData = () => require('./duas.json') as { chapters: DuaChapter[]; items: Dua[] };
export const getHadiths = () => require('./hadith.json') as Hadith[];
export { articles, type Article } from './articles';
