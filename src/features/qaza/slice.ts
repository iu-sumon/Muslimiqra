import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { setFast } from '@/features/ramadan/slice';
import type { DateKey } from '@/utils/date';

export const QAZA_IDS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha', 'witr', 'fast'] as const;
export type QazaId = (typeof QAZA_IDS)[number];

export interface QazaEntry {
  id: QazaId;
  date: DateKey;
  count: number;
}

export interface QazaState {
  remaining: Record<QazaId, number>;
  completed: Record<QazaId, number>;
  history: QazaEntry[];
}

const zero = (): Record<QazaId, number> => ({ fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0, witr: 0, fast: 0 });

export const qazaInitial: QazaState = { remaining: zero(), completed: zero(), history: [] };

const HISTORY_LIMIT = 200;
const MAX = 99_999;

const slice = createSlice({
  name: 'qaza',
  initialState: qazaInitial,
  reducers: {
    adjustQaza(state, { payload }: PayloadAction<{ id: QazaId; by: number }>) {
      state.remaining[payload.id] = Math.min(MAX, Math.max(0, state.remaining[payload.id] + payload.by));
    },
    setQaza(state, { payload }: PayloadAction<{ id: QazaId; value: number }>) {
      state.remaining[payload.id] = Math.min(MAX, Math.max(0, Math.floor(payload.value)));
    },
    completeQaza(state, { payload }: PayloadAction<{ id: QazaId; date: DateKey }>) {
      if (state.remaining[payload.id] === 0) return;
      state.remaining[payload.id] -= 1;
      state.completed[payload.id] += 1;
      const today = state.history.find((h) => h.id === payload.id && h.date === payload.date);
      if (today) today.count += 1;
      else state.history = [{ ...payload, count: 1 }, ...state.history].slice(0, HISTORY_LIMIT);
    },
    undoQaza(state, { payload }: PayloadAction<{ id: QazaId; date: DateKey }>) {
      const entry = state.history.find((h) => h.id === payload.id && h.date === payload.date);
      if (!entry) return;
      entry.count -= 1;
      if (entry.count === 0) state.history = state.history.filter((h) => h !== entry);
      state.remaining[payload.id] += 1;
      state.completed[payload.id] = Math.max(0, state.completed[payload.id] - 1);
    },
  },
  extraReducers: (builder) =>
    builder.addCase(setFast, (state, { payload }) => {
      if (!payload.obligatory) return;
      const owed = Number(payload.status === 'missed') - Number(payload.previous === 'missed');
      state.remaining.fast = Math.max(0, state.remaining.fast + owed);
    }),
});

export const { adjustQaza, setQaza, completeQaza, undoQaza } = slice.actions;
export default slice.reducer;
