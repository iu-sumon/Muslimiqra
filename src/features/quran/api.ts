import { createApi } from '@reduxjs/toolkit/query/react';

import { cachedBaseQuery } from '@/services/cachedFetch';
import { htmlToBlocks, stripHtml, type TextBlock } from '@/utils/html';

export interface QuranWord {
  id: number;
  arabic: string;
  meaning: string;
  transliteration: string | null;
}

interface WordsResponse {
  verse: {
    words: {
      id: number;
      char_type_name: string;
      text_uthmani: string;
      translation: { text: string | null };
      transliteration: { text: string | null };
    }[];
  };
}

export const quranApi = createApi({
  reducerPath: 'quranApi',
  baseQuery: cachedBaseQuery('https://api.quran.com/api/v4/'),
  keepUnusedDataFor: 600,
  endpoints: (build) => ({
    getTranslation: build.query<string[], { translationId: number; surah: number }>({
      query: ({ translationId, surah }) => `quran/translations/${translationId}?chapter_number=${surah}`,
      transformResponse: (r: { translations: { text: string }[] }) => r.translations.map((t) => stripHtml(t.text)),
    }),
    getWords: build.query<QuranWord[], { verse: string; language: string }>({
      query: ({ verse, language }) =>
        `verses/by_key/${verse}?words=true&word_fields=text_uthmani&language=${language}`,
      transformResponse: (r: WordsResponse) =>
        r.verse.words
          .filter((w) => w.char_type_name === 'word')
          .map((w) => ({
            id: w.id,
            arabic: w.text_uthmani,
            meaning: w.translation.text ?? '',
            transliteration: w.transliteration.text,
          })),
    }),
    getTafsir: build.query<TextBlock[], { tafsirId: number; verse: string }>({
      query: ({ tafsirId, verse }) => `tafsirs/${tafsirId}/by_ayah/${verse}`,
      transformResponse: (r: { tafsir: { text: string } }) => htmlToBlocks(r.tafsir.text),
    }),
  }),
});

export const { useGetTranslationQuery, useGetWordsQuery, useGetTafsirQuery } = quranApi;
