import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { DateKey } from '@/utils/date';

export interface InsightsState {
  /** Days left out of streaks and averages, such as days on which prayer is not required. */
  excused: DateKey[];
}

export const insightsInitial: InsightsState = { excused: [] };

const slice = createSlice({
  name: 'insights',
  initialState: insightsInitial,
  reducers: {
    toggleExcused(state, { payload }: PayloadAction<DateKey>) {
      state.excused = state.excused.includes(payload) ? state.excused.filter((d) => d !== payload) : [...state.excused, payload];
    },
  },
});

export const { toggleExcused } = slice.actions;
export default slice.reducer;
