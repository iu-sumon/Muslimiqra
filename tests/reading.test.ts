import { describe, expect, it } from 'vitest';

import { getSurahMeta, getSurahText, getTransliteration } from '@/content';
import { passageOf, passagesByPage, passagesByVerse } from '@/features/quran/passages';
import { quranInitial } from '@/features/quran/slice';
import { parseSlice } from '@/store/schema';

describe('reading mode', () => {
  it('shows every verse of every surah once and in order', () => {
    for (let surah = 1; surah <= 114; surah++) {
      const { page, ar } = getSurahText(surah);
      expect(page).toHaveLength(getSurahMeta(surah).count);
      for (const passages of [passagesByPage(page), passagesByVerse(page)]) {
        const verses = passages.flatMap((p) => ar.slice(p.from - 1, p.to));
        expect(verses).toEqual(ar);
      }
    }
  });
  it('has the published transliteration for every verse', () => {
    for (let surah = 1; surah <= 114; surah++) {
      const verses = getTransliteration(surah);
      expect(verses).toHaveLength(getSurahMeta(surah).count);
      expect(verses.every((v) => /[a-z]/.test(v))).toBe(true);
    }
    expect(getTransliteration(112)[0]).toBe('qul huwa l-lahu aḥadun');
  });
  it('turns the page where the mushaf does', () => {
    expect(passagesByPage([1, 1, 2, 2, 2, 3])).toEqual([
      { page: 1, from: 1, to: 2 },
      { page: 2, from: 3, to: 5 },
      { page: 3, from: 6, to: 6 },
    ]);
    expect(passageOf(passagesByPage([1, 1, 2, 2, 2, 3]), 4)).toBe(1);
  });
  it('gives saves from before reading mode its defaults, and drops unknown themes', () => {
    const quran = parseSlice('quran', { prefs: { ...quranInitial.prefs, arabicSize: 34, readingPage: undefined, readingTranslation: undefined } }) as typeof quranInitial;
    expect(quran.prefs).toMatchObject({ arabicSize: 34, readingPage: 'paper', readingTranslation: false });
    expect(parseSlice('settings', { themeMode: 'modernDark' })).toMatchObject({ themeMode: 'modernDark' });
    expect(parseSlice('settings', { themeMode: 'neon' })).toMatchObject({ themeMode: 'system' });
  });
});
