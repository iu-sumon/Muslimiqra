import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { OWN_PAGE, type ColorTheme } from '@/theme/brands';
import type { DateKey } from '@/utils/date';

export type Language = 'bn' | 'en';
export const THEME_MODES = ['system', 'light', 'dark', 'modernLight', 'modernDark', 'paper'] as const;
export type ThemeMode = (typeof THEME_MODES)[number];

export const HOME_SECTIONS = ['forbidden', 'shortcuts', 'amal', 'habits', 'continue', 'progress', 'inspiration', 'consistency', 'recent', 'articles'] as const;
export type HomeSection = (typeof HOME_SECTIONS)[number];

export interface SettingsState {
  language: Language;
  themeMode: ThemeMode;
  colorTheme: ColorTheme;
  name: string;
  haptics: boolean;
  hour24: boolean;
  /** False until the welcome screens are finished. */
  onboarded: boolean;
  /** Days between local moon sighting and Umm al-Qura. Bangladesh is usually one day behind. */
  hijriOffset: number;
  homeOrder: HomeSection[];
  homeHidden: HomeSection[];
  /** The latest words looked for in "Search everything". */
  searches: string[];
  lastBackup: DateKey | null;
}

export const settingsInitial: SettingsState = {
  language: 'bn',
  themeMode: 'system',
  colorTheme: 'blue',
  name: '',
  haptics: true,
  hour24: false,
  onboarded: false,
  hijriOffset: -1,
  homeOrder: [...HOME_SECTIONS],
  homeHidden: ['recent'],
  searches: [],
  lastBackup: null,
};

export const MAX_SEARCHES = 6;

const slice = createSlice({
  name: 'settings',
  initialState: settingsInitial,
  reducers: {
    updateSettings: (state, action: PayloadAction<Partial<SettingsState>>) => ({ ...state, ...action.payload }),
    /** Light and Black bring their own page, so choosing another page goes back to Blue. */
    choosePage(state, { payload }: PayloadAction<ThemeMode>) {
      state.themeMode = payload;
      if (OWN_PAGE[state.colorTheme]) state.colorTheme = 'blue';
    },
    addSearch(state, { payload }: PayloadAction<string>) {
      // A longer version of the last search replaces it.
      const others = state.searches.filter((x) => x !== payload && !payload.startsWith(x));
      state.searches = [payload, ...others].slice(0, MAX_SEARCHES);
    },
    toggleHomeSection(state, { payload }: PayloadAction<HomeSection>) {
      state.homeHidden = state.homeHidden.includes(payload)
        ? state.homeHidden.filter((s) => s !== payload)
        : [...state.homeHidden, payload];
    },
    moveHomeSectionUp(state, { payload }: PayloadAction<HomeSection>) {
      const i = state.homeOrder.indexOf(payload);
      const above = state.homeOrder[i - 1];
      if (i < 1 || !above) return;
      state.homeOrder[i - 1] = payload;
      state.homeOrder[i] = above;
    },
  },
});

export const { updateSettings, addSearch, choosePage, toggleHomeSection, moveHomeSectionUp } = slice.actions;
export default slice.reducer;
