import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface ReadingPosition {
  surah: number;
  ayah: number;
  at: number;
}

export const PAGE_COLORS = ['paper', 'white', 'dark', 'black'] as const;
export type PageColor = (typeof PAGE_COLORS)[number];

export interface QuranPrefs {
  arabicSize: number;
  translationSize: number;
  showTranslation: boolean;
  showTransliteration: boolean;
  /** 'local' is the bundled offline translation for the app language. */
  translationId: 'local' | number;
  tafsirBn: number;
  tafsirEn: number;
  reciterId: number;
  readerTheme: 'app' | 'light' | 'dark';
  /** Reading mode keeps its own page colour and translation switch. */
  readingPage: PageColor;
  readingTranslation: boolean;
}

export interface QuranState {
  bookmarks: ReadingPosition[];
  lastRead: ReadingPosition | null;
  history: ReadingPosition[];
  /** The reader's own notes, by verse such as `2:255`. */
  notes: Record<string, string>;
  prefs: QuranPrefs;
}

export const quranInitial: QuranState = {
  bookmarks: [],
  lastRead: null,
  history: [],
  notes: {},
  prefs: {
    arabicSize: 28,
    translationSize: 16,
    showTranslation: true,
    showTransliteration: true,
    translationId: 'local',
    tafsirBn: 164,
    tafsirEn: 169,
    reciterId: 7,
    readerTheme: 'app',
    readingPage: 'paper',
    readingTranslation: false,
  },
};

const HISTORY_LIMIT = 20;
export const NOTE_LIMIT = 1000;

const slice = createSlice({
  name: 'quran',
  initialState: quranInitial,
  reducers: {
    toggleBookmark(state, { payload }: PayloadAction<ReadingPosition>) {
      const same = (b: ReadingPosition) => b.surah === payload.surah && b.ayah === payload.ayah;
      state.bookmarks = state.bookmarks.some(same)
        ? state.bookmarks.filter((b) => !same(b))
        : [payload, ...state.bookmarks];
    },
    /** Bookmarks the verse too, so the note can be found again. An empty note is removed. */
    setNote(state, { payload: { note, ...at } }: PayloadAction<ReadingPosition & { note: string }>) {
      const key = `${at.surah}:${at.ayah}`;
      const text = note.trim().slice(0, NOTE_LIMIT);
      if (!text) {
        delete state.notes[key];
        return;
      }
      state.notes[key] = text;
      if (!state.bookmarks.some((b) => b.surah === at.surah && b.ayah === at.ayah)) state.bookmarks.unshift(at);
    },
    recordReading(state, { payload }: PayloadAction<ReadingPosition>) {
      state.lastRead = payload;
      state.history = [payload, ...state.history.filter((h) => h.surah !== payload.surah)].slice(0, HISTORY_LIMIT);
    },
    clearHistory(state) {
      state.history = [];
    },
    updateQuranPrefs(state, { payload }: PayloadAction<Partial<QuranPrefs>>) {
      Object.assign(state.prefs, payload);
    },
  },
});

export const { toggleBookmark, setNote, recordReading, clearHistory, updateQuranPrefs } = slice.actions;
export default slice.reducer;
