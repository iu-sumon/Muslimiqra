import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { DateKey } from '@/utils/date';

export const AMAL_IDS = ['morning', 'evening', 'quran', 'durood', 'istighfar', 'dua'] as const;
export type AmalId = (typeof AMAL_IDS)[number];

export interface AmalState {
  log: Record<DateKey, AmalId[]>;
}

export const amalInitial: AmalState = { log: {} };

const slice = createSlice({
  name: 'amal',
  initialState: amalInitial,
  reducers: {
    toggleAmal(state, { payload }: PayloadAction<{ date: DateKey; id: AmalId }>) {
      const done = state.log[payload.date] ?? [];
      state.log[payload.date] = done.includes(payload.id) ? done.filter((a) => a !== payload.id) : [...done, payload.id];
    },
  },
});

export const { toggleAmal } = slice.actions;
export default slice.reducer;
