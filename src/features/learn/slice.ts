import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { DateKey } from '@/utils/date';

export type RoundKind = 'tawaf' | 'sai';
export const ROUNDS = 7;

export interface LearnState {
  /** Names of Allah marked as memorised. */
  names: number[];
  /** Arabic letters a child has learned. */
  letters: number[];
  stars: number;
  /** Finished Hajj, Umrah and preparation items. */
  rites: string[];
  rounds: Record<RoundKind, number>;
  /** Kalimas marked as memorised. */
  kalimas: number[];
  /** The day the person leaves for Hajj or Umrah. */
  trip: DateKey | null;
  packing: PackingItem[];
}

export interface PackingItem {
  id: string;
  text: string;
  done: boolean;
}
export const MAX_PACKING = 100;

export const learnInitial: LearnState = { names: [], letters: [], stars: 0, rites: [], rounds: { tawaf: 0, sai: 0 }, kalimas: [], trip: null, packing: [] };

const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

const slice = createSlice({
  name: 'learn',
  initialState: learnInitial,
  reducers: {
    toggleName(state, { payload }: PayloadAction<number>) {
      state.names = toggle(state.names, payload);
    },
    toggleKalima(state, { payload }: PayloadAction<number>) {
      state.kalimas = toggle(state.kalimas, payload);
    },
    setTrip(state, { payload }: PayloadAction<DateKey | null>) {
      state.trip = payload;
    },
    addPacking(state, { payload }: PayloadAction<Omit<PackingItem, 'done'>[]>) {
      for (const item of payload) if (state.packing.length < MAX_PACKING) state.packing.push({ ...item, done: false });
    },
    togglePacking(state, { payload }: PayloadAction<string>) {
      const item = state.packing.find((x) => x.id === payload);
      if (item) item.done = !item.done;
    },
    removePacking(state, { payload }: PayloadAction<string>) {
      state.packing = state.packing.filter((x) => x.id !== payload);
    },
    toggleLetter(state, { payload }: PayloadAction<number>) {
      state.letters = toggle(state.letters, payload);
    },
    addStars(state, { payload }: PayloadAction<number>) {
      state.stars += payload;
    },
    toggleRite(state, { payload }: PayloadAction<string>) {
      state.rites = toggle(state.rites, payload);
    },
    /** Clears one checklist, such as every item starting with `umrah.` */
    clearRites(state, { payload }: PayloadAction<string>) {
      state.rites = state.rites.filter((id) => !id.startsWith(payload));
    },
    changeRounds(state, { payload }: PayloadAction<{ kind: RoundKind; by: 1 | -1 }>) {
      state.rounds[payload.kind] = Math.min(ROUNDS, Math.max(0, state.rounds[payload.kind] + payload.by));
    },
    resetRounds(state, { payload }: PayloadAction<RoundKind>) {
      state.rounds[payload] = 0;
    },
  },
});

export const { toggleName, toggleKalima, setTrip, addPacking, togglePacking, removePacking, toggleLetter, addStars, toggleRite, clearRites, changeRounds, resetRounds } = slice.actions;
export default slice.reducer;
