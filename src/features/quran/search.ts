import { getSurahMeta, getSurahText, surahs, type SurahMeta, type VerseRef } from '@/content';
import { toLatinDigits } from '@/utils/number';

export interface SearchResult {
  /** Set when the query is a verse number such as 2:255. */
  jump: VerseRef | null;
  surahs: SurahMeta[];
  verses: VerseRef[];
  total: number;
}

export const RESULT_LIMIT = 100;

/** Drops vowel marks and alif forms, so everyday spelling finds Uthmani text. */
const arabicSkeleton = (text: string) =>
  text
    .replace(/[^\u0621-\u064A\u0671 ]/g, '')
    .replace(/[\u0671\u0622\u0623\u0625\u0627\u0621\u0640]/g, '')
    .replace(/\u0649/g, '\u064A')
    .replace(/\u0629/g, '\u0647');

let arabicIndex: string[][] | undefined;
const getArabicIndex = () => (arabicIndex ??= surahs.map((s) => getSurahText(s.id).ar.map(arabicSkeleton)));

const plain = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, '');

function parseReference(query: string): VerseRef | null {
  const m = /^(\d{1,3})\s*[:/. -]\s*(\d{1,3})$/.exec(toLatinDigits(query.trim()));
  if (!m) return null;
  const [surah, ayah] = [Number(m[1]), Number(m[2])];
  return surah >= 1 && surah <= 114 && ayah >= 1 && ayah <= getSurahMeta(surah).count ? [surah, ayah] : null;
}

export function findSurahs(query: string): SurahMeta[] {
  const q = plain(toLatinDigits(query));
  if (!q) return surahs;
  return surahs.filter(
    (s) => String(s.id) === q || [s.bn, s.en, s.ar, s.meaningBn, s.meaningEn].some((name) => plain(name).includes(q)),
  );
}

export function searchQuran(query: string): SearchResult {
  const q = query.trim();
  const jump = parseReference(q);
  if (jump || q.length < 2) return { jump, surahs: q ? findSurahs(q) : [], verses: [], total: 0 };

  const verses: VerseRef[] = [];
  let total = 0;
  const collect = (surah: number, list: string[], needle: string) =>
    list.forEach((text, i) => {
      if (!text.includes(needle)) return;
      total++;
      if (verses.length < RESULT_LIMIT) verses.push([surah, i + 1]);
    });

  if (/[\u0621-\u064A]/.test(q)) {
    const needle = arabicSkeleton(q);
    if (needle.replace(/ /g, '').length > 1) getArabicIndex().forEach((list, i) => collect(i + 1, list, needle));
  } else if (/[\u0980-\u09FF]/.test(q)) {
    for (const s of surahs) collect(s.id, getSurahText(s.id).bn, q);
  } else {
    const needle = q.toLowerCase();
    for (const s of surahs) collect(s.id, getSurahText(s.id).en.map((x) => x.toLowerCase()), needle);
  }
  return { jump, surahs: findSurahs(q), verses, total };
}
