import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { DateKey } from '@/utils/date';

export const REPEATS = ['hijri', 'gregorian', 'once'] as const;
export type Repeat = (typeof REPEATS)[number];
export const MAX_DAYS = 50;

/** A day the person wants to remember. */
export interface OwnDay {
  id: string;
  title: string;
  date: DateKey;
  repeat: Repeat;
}

export interface CalendarState {
  days: OwnDay[];
}

export const calendarInitial: CalendarState = { days: [] };

const slice = createSlice({
  name: 'calendar',
  initialState: calendarInitial,
  reducers: {
    addDay(state, { payload }: PayloadAction<OwnDay>) {
      if (state.days.length < MAX_DAYS) state.days.push(payload);
    },
    removeDay(state, { payload }: PayloadAction<string>) {
      state.days = state.days.filter((d) => d.id !== payload);
    },
  },
});

export const { addDay, removeDay } = slice.actions;
export default slice.reducer;
