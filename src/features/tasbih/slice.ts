import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { DateKey } from '@/utils/date';

export interface CustomDhikr {
  id: string;
  title: string;
  arabic: string;
  target: number;
}

export interface TasbihState {
  activeId: string;
  /** Unfinished counts, so switching dhikr does not lose progress. */
  counts: Record<string, number>;
  targets: Record<string, number>;
  custom: CustomDhikr[];
  history: Record<DateKey, Record<string, number>>;
  /** The guided tasbih after a prayer: which dhikr, and how many of it. Null when not in use. */
  set: { step: number; count: number } | null;
  /** Dhikr a day to aim for. 0 means no goal. */
  goal: number;
}

/** Hisn al-Muslim 69. The hundredth is the declaration of faith said at the end. */
export const AFTER_PRAYER = [
  { id: 'subhanallah', count: 33 },
  { id: 'alhamdulillah', count: 33 },
  { id: 'allahuakbar', count: 33 },
] as const;

export const tasbihInitial: TasbihState = { activeId: 'subhanallah', counts: {}, targets: {}, custom: [], history: {}, set: null, goal: 0 };

const slice = createSlice({
  name: 'tasbih',
  initialState: tasbihInitial,
  reducers: {
    increment(state, { payload }: PayloadAction<DateKey>) {
      const { set } = state;
      const step = set ? AFTER_PRAYER[set.step] : undefined;
      if (set && !step) return;
      const id = step?.id ?? state.activeId;
      if (set && step) {
        set.count += 1;
        if (set.count >= step.count) state.set = { step: set.step + 1, count: 0 };
      } else state.counts[id] = (state.counts[id] ?? 0) + 1;
      const day = (state.history[payload] ??= {});
      day[id] = (day[id] ?? 0) + 1;
    },
    startSet(state) {
      state.set = { step: 0, count: 0 };
    },
    stopSet(state) {
      state.set = null;
    },
    setGoal(state, { payload }: PayloadAction<number>) {
      state.goal = payload;
    },
    resetCount(state) {
      if (state.set) state.set.count = 0;
      else state.counts[state.activeId] = 0;
    },
    selectDhikr(state, { payload }: PayloadAction<string>) {
      state.activeId = payload;
      state.set = null;
    },
    setTarget(state, { payload }: PayloadAction<number>) {
      state.targets[state.activeId] = payload;
    },
    addDhikr(state, { payload }: PayloadAction<CustomDhikr>) {
      state.custom.push(payload);
      state.activeId = payload.id;
      state.set = null;
    },
    removeDhikr(state, { payload }: PayloadAction<string>) {
      state.custom = state.custom.filter((d) => d.id !== payload);
      delete state.counts[payload];
      delete state.targets[payload];
      if (state.activeId === payload) state.activeId = tasbihInitial.activeId;
    },
  },
});

export const { increment, resetCount, selectDhikr, setTarget, addDhikr, removeDhikr, startSet, stopSet, setGoal } = slice.actions;
export default slice.reducer;
