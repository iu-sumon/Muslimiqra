import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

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
}

export const learnInitial: LearnState = { names: [], letters: [], stars: 0, rites: [], rounds: { tawaf: 0, sai: 0 } };

const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

const slice = createSlice({
  name: 'learn',
  initialState: learnInitial,
  reducers: {
    toggleName(state, { payload }: PayloadAction<number>) {
      state.names = toggle(state.names, payload);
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

export const { toggleName, toggleLetter, addStars, toggleRite, clearRites, changeRounds, resetRounds } = slice.actions;
export default slice.reducer;
