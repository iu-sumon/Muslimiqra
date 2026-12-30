import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { addDays, type DateKey } from '@/utils/date';

/** Days until the next review. Each clean recital moves a passage one step along. */
export const INTERVALS = [1, 3, 7, 14, 30, 60, 120] as const;
export const MAX_VERSES = 30;

export interface Passage {
  /** surah-from-to */
  id: string;
  surah: number;
  from: number;
  to: number;
  level: number;
  due: DateKey;
  last: DateKey | null;
}

export type Recall = 'again' | 'shaky' | 'clean';

export interface HifzState {
  passages: Passage[];
}

export const hifzInitial: HifzState = { passages: [] };

export const passageId = (surah: number, from: number, to: number) => `${surah}-${from}-${to}`;

/** A second clean recital on the same day is practice, not proof that it lasted overnight. */
export function nextLevel({ level, last }: Pick<Passage, 'level' | 'last'>, recall: Recall, today: DateKey): number {
  if (recall === 'again') return 0;
  if (recall === 'shaky' || last === today) return level;
  return Math.min(INTERVALS.length - 1, level + 1);
}

export const intervalOf = (level: number) => INTERVALS[level] ?? INTERVALS[0];

const slice = createSlice({
  name: 'hifz',
  initialState: hifzInitial,
  reducers: {
    addPassage(state, { payload }: PayloadAction<{ surah: number; from: number; to: number; today: DateKey }>) {
      const { surah, from, to, today } = payload;
      const id = passageId(surah, from, to);
      if (state.passages.some((p) => p.id === id)) return;
      state.passages.push({ id, surah, from, to, level: 0, due: today, last: null });
    },
    reviewPassage(state, { payload }: PayloadAction<{ id: string; recall: Recall; today: DateKey }>) {
      const passage = state.passages.find((p) => p.id === payload.id);
      if (!passage) return;
      passage.level = nextLevel(passage, payload.recall, payload.today);
      passage.due = addDays(payload.today, intervalOf(passage.level));
      passage.last = payload.today;
    },
    removePassage(state, { payload }: PayloadAction<string>) {
      state.passages = state.passages.filter((p) => p.id !== payload);
    },
  },
});

export const { addPassage, reviewPassage, removePassage } = slice.actions;
export default slice.reducer;
