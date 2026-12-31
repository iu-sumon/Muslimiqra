import { addDays, toEpochDay, weekdayOf, type DateKey } from '@/utils/date';

import type { Habit, HabitsState } from './slice';

type Log = HabitsState['log'];

export const countOn = (log: Log, id: string, day: DateKey) => log[day]?.[id] ?? 0;
export const isDone = (log: Log, habit: Habit, day: DateKey) => countOn(log, habit.id, day) >= habit.target;
export const isDue = (habit: Habit, day: DateKey) => day >= habit.since && habit.days.includes(weekdayOf(day));

/** What a tap leads to: one more, or back to nothing once the day is complete. */
export const afterTap = (log: Log, habit: Habit, day: DateKey) => (isDone(log, habit, day) ? 0 : countOn(log, habit.id, day) + 1);

export function dayProgress(list: Habit[], log: Log, day: DateKey) {
  const due = list.filter((h) => isDue(h, day));
  return { due, done: due.filter((h) => isDone(log, h, day)).length };
}

/** Runs of the days the habit is planned for. Unplanned days are left out, and an excused day never breaks a run. */
export function habitStats(habit: Habit, log: Log, excused: readonly DateKey[], today: DateKey) {
  const skip = new Set(excused);
  let current = 0;
  let best = 0;
  let done = 0;
  let total = 0;
  const month = addDays(today, -29);
  for (let i = toEpochDay(today) - toEpochDay(habit.since); i >= 0; i--) {
    const day = addDays(today, -i);
    if (!isDue(habit, day)) continue;
    const complete = isDone(log, habit, day);
    // Today is not over, so an unfinished today says nothing yet.
    if (!complete && (skip.has(day) || day === today)) continue;
    current = complete ? current + 1 : 0;
    best = Math.max(best, current);
    if (day >= month) {
      total++;
      if (complete) done++;
    }
  }
  return { current, best, done, total };
}
