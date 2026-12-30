import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { DateKey } from '@/utils/date';

export type FastStatus = 'kept' | 'missed';

export const RAMADAN_TASKS = ['suhoor', 'prayers', 'quran', 'charity', 'dua', 'taraweeh'] as const;
export type RamadanTask = (typeof RAMADAN_TASKS)[number];

export interface FastingState {
  log: Record<DateKey, FastStatus>;
  tasks: Record<DateKey, RamadanTask[]>;
  /** Minutes before Fajr at which Imsak is shown. */
  imsakMinutes: number;
}

export const fastingInitial: FastingState = { log: {}, tasks: {}, imsakMinutes: 10 };

export interface SetFastPayload {
  date: DateKey;
  status: FastStatus | null;
  previous: FastStatus | null;
  /** Only a missed Ramadan fast is owed as qaza. */
  obligatory: boolean;
}

const slice = createSlice({
  name: 'fasting',
  initialState: fastingInitial,
  reducers: {
    setFast(state, { payload }: PayloadAction<SetFastPayload>) {
      if (payload.status) state.log[payload.date] = payload.status;
      else delete state.log[payload.date];
    },
    toggleRamadanTask(state, { payload }: PayloadAction<{ date: DateKey; task: RamadanTask }>) {
      const done = state.tasks[payload.date] ?? [];
      state.tasks[payload.date] = done.includes(payload.task)
        ? done.filter((t) => t !== payload.task)
        : [...done, payload.task];
    },
    setImsakMinutes(state, { payload }: PayloadAction<number>) {
      state.imsakMinutes = payload;
    },
  },
});

export const { setFast, toggleRamadanTask, setImsakMinutes } = slice.actions;
export default slice.reducer;
