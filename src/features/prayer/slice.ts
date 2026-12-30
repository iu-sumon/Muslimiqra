import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { cities, type City } from '@/content';
import type { DateKey } from '@/utils/date';

import type { CalculationSettings, MethodId, PrayerName, TimeName } from './types';

export interface PrayerState {
  location: City;
  calculation: CalculationSettings;
  /** True while the method follows the chosen country. */
  autoMethod: boolean;
  /** Prayers marked as performed, by day. */
  log: Record<DateKey, PrayerName[]>;
}

export const prayerInitial: PrayerState = {
  location: cities.find((c) => c.en === 'Dhaka')!,
  calculation: {
    method: 'Karachi',
    asr: 'hanafi',
    highLatitude: 'auto',
    adjustments: { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
  },
  autoMethod: true,
  log: {},
};

const slice = createSlice({
  name: 'prayer',
  initialState: prayerInitial,
  reducers: {
    setLocation(state, { payload }: PayloadAction<City>) {
      state.location = payload;
    },
    updateCalculation(state, { payload }: PayloadAction<Partial<CalculationSettings>>) {
      Object.assign(state.calculation, payload);
    },
    setMethod(state, { payload }: PayloadAction<{ method: MethodId; auto: boolean }>) {
      state.calculation.method = payload.method;
      state.autoMethod = payload.auto;
    },
    adjustTime(state, { payload }: PayloadAction<{ name: TimeName; by: number }>) {
      const { adjustments } = state.calculation;
      adjustments[payload.name] = Math.max(-60, Math.min(60, adjustments[payload.name] + payload.by));
    },
    togglePrayed(state, { payload }: PayloadAction<{ date: DateKey; prayer: PrayerName }>) {
      const done = state.log[payload.date] ?? [];
      state.log[payload.date] = done.includes(payload.prayer)
        ? done.filter((p) => p !== payload.prayer)
        : [...done, payload.prayer];
    },
  },
});

export const { setLocation, updateCalculation, setMethod, adjustTime, togglePrayed } = slice.actions;
export default slice.reducer;
