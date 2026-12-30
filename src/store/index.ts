import { configureStore } from '@reduxjs/toolkit';

import { quranApi } from '@/features/quran/api';

import { rootReducer } from './rootReducer';

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefault) => getDefault({ serializableCheck: false, immutableCheck: false }).concat(quranApi.middleware),
});

export type AppDispatch = typeof store.dispatch;
export { restoreState, type RootState } from './rootReducer';
