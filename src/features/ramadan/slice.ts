import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { DateKey } from '@/utils/date';

export type FastStatus = 'kept' | 'missed';

export const RAMADAN_TASKS = ['suhoor', 'prayers', 'quran', 'charity', 'dua', 'taraweeh'] as const;
export type RamadanTask = (typeof RAMADAN_TASKS)[number];

/** What to get ready before the month begins. */
export const PREPARATIONS = ['qaza', 'quran', 'duas', 'rules', 'zakat', 'health'] as const;
export type Preparation = (typeof PREPARATIONS)[number];

export const MAX_KHATMS = 5;
export const MAX_PEOPLE = 50;

export interface FastingState {
  log: Record<DateKey, FastStatus>;
  tasks: Record<DateKey, RamadanTask[]>;
  /** Minutes before Fajr at which Imsak is shown. */
  imsakMinutes: number;
  preparation: { year: number; done: Preparation[] };
  /** Evenings on which a night of the last ten was spent in worship. */
  nights: DateKey[];
  /** How many times to finish the Quran in the month. */
  khatms: number;
  /** The rate is for one person, as typed. */
  fitra: { people: number; rate: string };
}

export const fastingInitial: FastingState = {
  log: {},
  tasks: {},
  imsakMinutes: 10,
  preparation: { year: 0, done: [] },
  nights: [],
  khatms: 1,
  fitra: { people: 1, rate: '' },
};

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
    togglePreparation(state, { payload }: PayloadAction<{ year: number; item: Preparation }>) {
      const done = state.preparation.year === payload.year ? state.preparation.done : [];
      state.preparation = { year: payload.year, done: done.includes(payload.item) ? done.filter((x) => x !== payload.item) : [...done, payload.item] };
    },
    toggleNight(state, { payload }: PayloadAction<DateKey>) {
      state.nights = state.nights.includes(payload) ? state.nights.filter((d) => d !== payload) : [...state.nights, payload];
    },
    setKhatms(state, { payload }: PayloadAction<number>) {
      state.khatms = Math.min(MAX_KHATMS, Math.max(1, payload));
    },
    setFitra(state, { payload }: PayloadAction<Partial<FastingState['fitra']>>) {
      Object.assign(state.fitra, payload);
    },
  },
});

export const { setFast, toggleRamadanTask, setImsakMinutes, togglePreparation, toggleNight, setKhatms, setFitra } = slice.actions;
export default slice.reducer;
