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
}

export const tasbihInitial: TasbihState = { activeId: 'subhanallah', counts: {}, targets: {}, custom: [], history: {} };

const slice = createSlice({
  name: 'tasbih',
  initialState: tasbihInitial,
  reducers: {
    increment(state, { payload }: PayloadAction<DateKey>) {
      const id = state.activeId;
      state.counts[id] = (state.counts[id] ?? 0) + 1;
      const day = (state.history[payload] ??= {});
      day[id] = (day[id] ?? 0) + 1;
    },
    resetCount(state) {
      state.counts[state.activeId] = 0;
    },
    selectDhikr(state, { payload }: PayloadAction<string>) {
      state.activeId = payload;
    },
    setTarget(state, { payload }: PayloadAction<number>) {
      state.targets[state.activeId] = payload;
    },
    addDhikr(state, { payload }: PayloadAction<CustomDhikr>) {
      state.custom.push(payload);
      state.activeId = payload.id;
    },
    removeDhikr(state, { payload }: PayloadAction<string>) {
      state.custom = state.custom.filter((d) => d.id !== payload);
      delete state.counts[payload];
      delete state.targets[payload];
      if (state.activeId === payload) state.activeId = tasbihInitial.activeId;
    },
  },
});

export const { increment, resetCount, selectDhikr, setTarget, addDhikr, removeDhikr } = slice.actions;
export default slice.reducer;
