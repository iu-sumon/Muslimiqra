import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface DuaState {
  favorites: string[];
  recent: string[];
  /** Arabic text size in the one-at-a-time view. */
  size: number;
}

export const DUA_SIZES = [24, 28, 32, 38, 44] as const;

export const duaInitial: DuaState = { favorites: [], recent: [], size: 32 };

const slice = createSlice({
  name: 'dua',
  initialState: duaInitial,
  reducers: {
    toggleFavorite(state, { payload }: PayloadAction<string>) {
      state.favorites = state.favorites.includes(payload)
        ? state.favorites.filter((id) => id !== payload)
        : [payload, ...state.favorites];
    },
    setDuaSize(state, { payload }: PayloadAction<number>) {
      state.size = payload;
    },
    viewedCategory(state, { payload }: PayloadAction<string>) {
      state.recent = [payload, ...state.recent.filter((id) => id !== payload)].slice(0, 6);
    },
  },
});

export const { toggleFavorite, viewedCategory, setDuaSize } = slice.actions;
export default slice.reducer;
