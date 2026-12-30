import { getDuaData, getSurahText, type VerseRef } from '@/content';
import { FAMILY_DUAS, FORGIVENESS_DUAS, QURANIC_DUAS } from '@/content/quranicDuas';
import type { I18n, TranslationKey } from '@/i18n';

/** One entry, from either Hisn al-Muslim (`h:12`) or the Quran (`q:2:201`). */
export interface DuaEntry {
  key: string;
  ar: string;
  bn: string;
  en: string;
  transliteration: string | null;
  repeat: number;
  hisnId?: number;
  verse?: VerseRef;
  refBn?: string | null;
  refAr?: string | null;
}

interface Category {
  /** Hisn al-Muslim chapter numbers. */
  chapters: number[];
  verses?: VerseRef[];
}

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

export const CATEGORIES = {
  morning: { chapters: [27] },
  evening: { chapters: [27] },
  afterSalah: { chapters: [25, 33] },
  inSalah: { chapters: [...range(16, 24), 26, 32] },
  sleep: { chapters: [28, 29, 30, 31] },
  waking: { chapters: [1] },
  food: { chapters: [69, 70, 71, 72, 76] },
  travel: { chapters: range(95, 105) },
  protection: { chapters: [36, 37, 39, 42, 45, 48, 88, 92, 94, 125, 126, 128] },
  forgiveness: { chapters: [129, 44, 85], verses: FORGIVENESS_DUAS },
  family: { chapters: [47, 48, 79, 80, 81], verses: FAMILY_DUAS },
  hardship: { chapters: [34, 35, 38, 40, 41, 43, 46, 53, 82, 83] },
  sickness: { chapters: [49, 50, 51, 52, ...range(54, 60), 124] },
  daily: { chapters: [...range(2, 15), ...range(61, 67), 77, 78, 84, 86, 87, 89, 90, 91, 93, ...range(106, 114), 122, 123, 127, 130, 131, 132] },
  fasting: { chapters: [68, 73, 74, 75, 67] },
  hajj: { chapters: range(115, 121) },
  quranic: { chapters: [], verses: QURANIC_DUAS },
} satisfies Record<string, Category>;

export type CategoryId = keyof typeof CATEGORIES;
export const CATEGORY_IDS = Object.keys(CATEGORIES) as CategoryId[];
export const isCategory = (id: string): id is CategoryId => id in CATEGORIES;

export function fromVerse([surah, ayah]: VerseRef): DuaEntry {
  const text = getSurahText(surah);
  return {
    key: `q:${surah}:${ayah}`,
    ar: text.ar[ayah - 1] ?? '',
    bn: text.bn[ayah - 1] ?? '',
    en: text.en[ayah - 1] ?? '',
    transliteration: null,
    repeat: 1,
    verse: [surah, ayah],
  };
}

let hisn: Map<number, DuaEntry[]> | undefined;

function hisnByChapter(): Map<number, DuaEntry[]> {
  if (hisn) return hisn;
  hisn = new Map();
  for (const d of getDuaData().items) {
    const entry: DuaEntry = {
      key: `h:${d.id}`,
      ar: d.ar,
      bn: d.bn,
      en: d.en,
      transliteration: d.tr,
      repeat: d.n,
      hisnId: d.id,
      refBn: d.refBn,
      refAr: d.refAr,
    };
    const list = hisn.get(d.c);
    if (list) list.push(entry);
    else hisn.set(d.c, [entry]);
  }
  return hisn;
}

export function getCategoryEntries(id: CategoryId): DuaEntry[] {
  const { chapters, verses = [] }: Category = CATEGORIES[id];
  return [...verses.map(fromVerse), ...chapters.flatMap((c) => hisnByChapter().get(c) ?? [])];
}

export function countCategory(id: CategoryId): number {
  const { chapters, verses = [] }: Category = CATEGORIES[id];
  return chapters.reduce((sum, c) => sum + (hisnByChapter().get(c)?.length ?? 0), verses.length);
}

export function getByKey(key: string): DuaEntry | null {
  const [kind, a, b] = key.split(':');
  if (kind === 'q' && a && b) return fromVerse([Number(a), Number(b)]);
  const id = Number(a);
  for (const list of hisnByChapter().values()) {
    const found = list.find((d) => d.hisnId === id);
    if (found) return found;
  }
  return null;
}

export function searchDuas(query: string): DuaEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const { chapters } = getDuaData();
  const matching = new Set(chapters.filter((c) => c.bn.includes(q) || c.en.toLowerCase().includes(q)).map((c) => c.id));
  const hits: DuaEntry[] = [];
  for (const [chapter, entries] of hisnByChapter()) {
    for (const e of entries) {
      if (matching.has(chapter) || e.bn.includes(q) || e.en.toLowerCase().includes(q) || e.transliteration?.toLowerCase().includes(q)) hits.push(e);
    }
  }
  return [...hits, ...QURANIC_DUAS.map(fromVerse).filter((e) => e.bn.includes(q) || e.en.toLowerCase().includes(q))];
}

/** Short duas from the Quran suit a daily card, and need no context to understand. */
export const getDailyDua = (seed: number) => fromVerse(QURANIC_DUAS[seed % QURANIC_DUAS.length] ?? [2, 201]);

export const getEntry = (id: string, { t }: I18n): string => (isCategory(id) ? t(`duaCategories.${id}` as TranslationKey) : id);
