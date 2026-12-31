import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { DateKey } from '@/utils/date';
import { clamp } from '@/utils/number';

export const AMAL_IDS = ['morning', 'evening', 'quran', 'durood', 'istighfar', 'dua'] as const;
export type AmalId = (typeof AMAL_IDS)[number];

/** Duas in the morning and evening chapter of Hisn al-Muslim. */
export const ADHKAR = 24;
export const AMAL_MAX: Record<AmalId, number> = { morning: ADHKAR, evening: ADHKAR, quran: 604, durood: 99_999, istighfar: 99_999, dua: 99 };

export interface AmalState {
  /** What was completed, by day. A later change of target leaves earlier days as they were. */
  log: Record<DateKey, AmalId[]>;
  /** How much was done of each: duas, pages or times. */
  counts: Record<DateKey, Partial<Record<AmalId, number>>>;
  /** The person's own daily targets. */
  targets: Record<AmalId, number>;
}

export const amalInitial: AmalState = {
  log: {},
  counts: {},
  targets: { morning: ADHKAR, evening: ADHKAR, quran: 1, durood: 10, istighfar: 100, dua: 1 },
};

type Mark = { date: DateKey; id: AmalId };

const mark = (state: AmalState, { date, id }: Mark, done: boolean) => {
  const others = (state.log[date] ?? []).filter((a) => a !== id);
  state.log[date] = done ? [...others, id] : others;
};

const slice = createSlice({
  name: 'amal',
  initialState: amalInitial,
  reducers: {
    toggleAmal(state, { payload }: PayloadAction<Mark>) {
      mark(state, payload, !state.log[payload.date]?.includes(payload.id));
    },
    /** Adds to the day's count, or takes away with a negative number. Reaching the target completes it. */
    addAmal(state, { payload }: PayloadAction<Mark & { by: number }>) {
      const { date, id, by } = payload;
      const target = state.targets[id];
      const before = state.counts[date]?.[id] ?? 0;
      const after = clamp(before + by, 0, AMAL_MAX[id]);
      if (after === before) return;
      (state.counts[date] ??= {})[id] = after;
      if (after >= target) mark(state, payload, true);
      else if (before >= target) mark(state, payload, false);
    },
    resetAmal(state, { payload }: PayloadAction<Mark>) {
      delete state.counts[payload.date]?.[payload.id];
      mark(state, payload, false);
    },
    /** Also settles whether the day given, today, now meets the target. */
    setAmalTarget(state, { payload }: PayloadAction<Mark & { target: number }>) {
      const { date, id } = payload;
      const count = state.counts[date]?.[id] ?? 0;
      const target = clamp(Math.round(payload.target), 1, AMAL_MAX[id]);
      const reached = count >= state.targets[id];
      state.targets[id] = target;
      if (count >= target) mark(state, payload, true);
      else if (reached) mark(state, payload, false);
    },
  },
});

export const { toggleAmal, addAmal, resetAmal, setAmalTarget } = slice.actions;
export default slice.reducer;
