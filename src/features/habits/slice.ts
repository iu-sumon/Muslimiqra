import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { DateKey } from '@/utils/date';

import { PRESETS, type HabitIcon, type PresetId } from './presets';

export const MAX_TARGET = 99;
export const MAX_HABITS = 40;

export interface Habit {
  id: string;
  /** Set for a ready-made habit, whose name follows the language. */
  preset: PresetId | null;
  /** The person's own name for it. Empty for a ready-made habit. */
  title: string;
  icon: HabitIcon;
  /** 0 is Sunday. */
  days: number[];
  /** Times a day. */
  target: number;
  since: DateKey;
  /** Minutes after midnight for its reminder. Null for none. */
  remindAt: number | null;
}

export interface HabitsState {
  list: Habit[];
  /** How many times each habit was done, by day. */
  log: Record<DateKey, Record<string, number>>;
}

export const habitsInitial: HabitsState = { list: [], log: {} };

type Details = Pick<Habit, 'title' | 'icon' | 'days' | 'target'>;

const slice = createSlice({
  name: 'habits',
  initialState: habitsInitial,
  reducers: {
    addPreset(state, { payload: { preset, today } }: PayloadAction<{ preset: PresetId; today: DateKey }>) {
      if (state.list.length >= MAX_HABITS || state.list.some((h) => h.preset === preset)) return;
      const { icon, target, days } = PRESETS[preset];
      state.list.push({ id: preset, preset, title: '', icon, target, days: [...days], since: today, remindAt: null });
    },
    addHabit(state, { payload }: PayloadAction<Details & { id: string; today: DateKey }>) {
      const { today, ...details } = payload;
      if (state.list.length < MAX_HABITS) state.list.push({ ...details, preset: null, since: today, remindAt: null });
    },
    changeHabit(state, { payload: { id, ...details } }: PayloadAction<Details & { id: string }>) {
      const habit = state.list.find((h) => h.id === id);
      if (habit) Object.assign(habit, details);
    },
    setHabitReminder(state, { payload: { id, at } }: PayloadAction<{ id: string; at: number | null }>) {
      const habit = state.list.find((h) => h.id === id);
      if (habit) habit.remindAt = at;
    },
    removeHabit(state, { payload }: PayloadAction<string>) {
      state.list = state.list.filter((h) => h.id !== payload);
      for (const [day, done] of Object.entries(state.log)) {
        delete done[payload];
        if (!Object.keys(done).length) delete state.log[day];
      }
    },
    setDone(state, { payload: { id, day, count } }: PayloadAction<{ id: string; day: DateKey; count: number }>) {
      const done = (state.log[day] ??= {});
      if (count > 0) done[id] = Math.min(count, MAX_TARGET);
      else delete done[id];
      if (!Object.keys(done).length) delete state.log[day];
    },
  },
});

export const { addPreset, addHabit, changeHabit, setHabitReminder, removeHabit, setDone } = slice.actions;
export default slice.reducer;
