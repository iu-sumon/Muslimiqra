import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { PRAYERS, type PrayerName } from '@/features/prayer/types';

export const REMINDERS = ['morning', 'evening', 'quran', 'dua', 'fasting', 'suhoor', 'events', 'tahajjud', 'days'] as const;
export type ReminderId = (typeof REMINDERS)[number];

export interface NotificationState {
  /** Master switch. Off until the user agrees, so permission is never asked for on first launch. */
  enabled: boolean;
  prayers: Record<PrayerName, boolean>;
  /** Minutes before each prayer for an extra reminder. 0 turns it off. */
  before: number;
  reminders: Record<ReminderId, boolean>;
  /** Minutes after midnight. */
  quranAt: number;
  duaAt: number;
  /** Minutes before Fajr for the Tahajjud reminder. 0 means at the start of the last third. */
  tahajjudBefore: number;
}

export const TAHAJJUD_BEFORE = [0, 90, 60, 45, 30] as const;

export const notificationInitial: NotificationState = {
  enabled: false,
  prayers: Object.fromEntries(PRAYERS.map((p) => [p, true])) as Record<PrayerName, boolean>,
  before: 0,
  reminders: { morning: true, evening: true, quran: false, dua: false, fasting: false, suhoor: false, events: true, tahajjud: false, days: true },
  quranAt: 21 * 60,
  duaAt: 9 * 60,
  tahajjudBefore: 0,
};

const slice = createSlice({
  name: 'notifications',
  initialState: notificationInitial,
  reducers: {
    updateNotifications: (state, { payload }: PayloadAction<Partial<NotificationState>>) => ({ ...state, ...payload }),
    togglePrayerAlert(state, { payload }: PayloadAction<PrayerName>) {
      state.prayers[payload] = !state.prayers[payload];
    },
    toggleReminder(state, { payload }: PayloadAction<ReminderId>) {
      state.reminders[payload] = !state.reminders[payload];
    },
  },
});

export const { updateNotifications, togglePrayerAlert, toggleReminder } = slice.actions;
export default slice.reducer;
