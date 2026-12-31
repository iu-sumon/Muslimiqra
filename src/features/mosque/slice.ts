import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { PRAYERS } from '@/features/prayer/types';

import type { Mosque } from './nearby';

export const JAMAATS = [...PRAYERS, 'jumuah'] as const;
export type JamaatName = (typeof JAMAATS)[number];
export const MAX_SAVED = 30;

/** Kept with its name and place, so it works without internet. */
export interface SavedMosque extends Mosque {
  /** Minutes after midnight, as entered by the person. */
  jamaat: Partial<Record<JamaatName, number>>;
}

export interface MosqueState {
  saved: SavedMosque[];
}

export const mosqueInitial: MosqueState = { saved: [] };

const slice = createSlice({
  name: 'mosque',
  initialState: mosqueInitial,
  reducers: {
    toggleSaved(state, { payload }: PayloadAction<Mosque>) {
      if (state.saved.some((m) => m.id === payload.id)) state.saved = state.saved.filter((m) => m.id !== payload.id);
      else if (state.saved.length < MAX_SAVED) state.saved.push({ ...payload, jamaat: {} });
    },
    setJamaat(state, { payload: { id, name, at } }: PayloadAction<{ id: string; name: JamaatName; at: number | null }>) {
      const mosque = state.saved.find((m) => m.id === id);
      if (!mosque) return;
      if (at === null) delete mosque.jamaat[name];
      else mosque.jamaat[name] = at;
    },
  },
});

export const { toggleSaved, setJamaat } = slice.actions;
export default slice.reducer;
