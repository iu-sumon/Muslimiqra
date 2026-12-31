import { combineReducers, createAction, type ThunkAction, type UnknownAction } from '@reduxjs/toolkit';

import amal from '@/features/amal/slice';
import calendar from '@/features/calendar/slice';
import dua from '@/features/dua/slice';
import habits from '@/features/habits/slice';
import hifz from '@/features/hifz/slice';
import insights from '@/features/insights/slice';
import khatm from '@/features/khatm/slice';
import learn from '@/features/learn/slice';
import learning from '@/features/learning/slice';
import mosque from '@/features/mosque/slice';
import notifications from '@/features/notifications/slice';
import prayer from '@/features/prayer/slice';
import qaza from '@/features/qaza/slice';
import { quranApi } from '@/features/quran/api';
import quran from '@/features/quran/slice';
import fasting from '@/features/ramadan/slice';
import settings from '@/features/settings/slice';
import tasbih from '@/features/tasbih/slice';
import zakat from '@/features/zakat/slice';

import type { PersistedKey } from './schema';

const combined = combineReducers({
  settings,
  prayer,
  quran,
  dua,
  amal,
  tasbih,
  fasting,
  qaza,
  notifications,
  khatm,
  hifz,
  insights,
  zakat,
  learn,
  habits,
  learning,
  calendar,
  mosque,
  [quranApi.reducerPath]: quranApi.reducer,
});

export type RootState = ReturnType<typeof combined>;

/** Replaces saved slices, after launch or when a backup is restored. */
export const restoreState = createAction<Partial<Pick<RootState, PersistedKey>>>('app/restore');

export function rootReducer(state: RootState | undefined, action: Parameters<typeof combined>[1]): RootState {
  if (restoreState.match(action) && state) return { ...state, ...action.payload };
  return combined(state, action);
}

export type AppThunk = ThunkAction<void, RootState, unknown, UnknownAction>;
