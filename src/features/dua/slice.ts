import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface DuaState {
  favorites: string[];
  recent: string[];
}

export const duaInitial: DuaState = { favorites: [], recent: [] };

const slice = createSlice({
  name: 'dua',
  initialState: duaInitial,
  reducers: {
    toggleFavorite(state, { payload }: PayloadAction<string>) {
      state.favorites = state.favorites.includes(payload)
        ? state.favorites.filter((id) => id !== payload)
        : [payload, ...state.favorites];
    },
    viewedCategory(state, { payload }: PayloadAction<string>) {
      state.recent = [payload, ...state.recent.filter((id) => id !== payload)].slice(0, 6);
    },
  },
});

export const { toggleFavorite, viewedCategory } = slice.actions;
export default slice.reducer;
