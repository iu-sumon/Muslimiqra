import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { DateKey } from '@/utils/date';

const LAST_PAGE = 604;

export interface KhatmState {
  start: DateKey | null;
  /** The day the reader wants to finish. Null while there is no plan. */
  end: DateKey | null;
  /** Last page read, 0 to 604. */
  page: number;
  finishedOn: DateKey | null;
  /** Pages read, by day. */
  log: Record<DateKey, number>;
  completed: { start: DateKey; end: DateKey }[];
}

export const khatmInitial: KhatmState = { start: null, end: null, page: 0, finishedOn: null, log: {}, completed: [] };

const slice = createSlice({
  name: 'khatm',
  initialState: khatmInitial,
  reducers: {
    startKhatm(state, { payload }: PayloadAction<{ start: DateKey; end: DateKey; page: number }>) {
      if (state.start && state.finishedOn) state.completed.unshift({ start: state.start, end: state.finishedOn });
      Object.assign(state, payload, { finishedOn: null });
      // The new plan shares its days evenly, so pages of the last one no longer count towards today.
      delete state.log[payload.start];
    },
    setKhatmEnd(state, { payload }: PayloadAction<DateKey>) {
      if (state.start) state.end = payload;
    },
    readTo(state, { payload }: PayloadAction<{ date: DateKey; page: number }>) {
      if (!state.start) return;
      const page = Math.min(LAST_PAGE, Math.max(0, payload.page));
      const today = Math.max(0, (state.log[payload.date] ?? 0) + page - state.page);
      if (today) state.log[payload.date] = today;
      else delete state.log[payload.date];
      state.page = page;
      state.finishedOn = page === LAST_PAGE ? (state.finishedOn ?? payload.date) : null;
    },
    stopKhatm(state) {
      if (state.start && state.finishedOn) state.completed.unshift({ start: state.start, end: state.finishedOn });
      Object.assign(state, { start: null, end: null, page: 0, finishedOn: null });
    },
  },
});

export const { startKhatm, setKhatmEnd, readTo, stopKhatm } = slice.actions;
export default slice.reducer;
