import { PRAYERS, type PrayerName } from '@/features/prayer/types';
import { addDays, toEpochDay, weekdayOf, type DateKey } from '@/utils/date';

type Log = Record<DateKey, readonly PrayerName[]>;

export const lastDays = (today: DateKey, count: number): DateKey[] => Array.from({ length: count }, (_, i) => addDays(today, i - count + 1));

/** The first day with a mark. Days before it say nothing, because the app was not in use. */
export const firstDay = (log: Log): DateKey | null =>
  Object.keys(log)
    .filter((d) => log[d]?.length)
    .sort()[0] ?? null;

/** Runs of days with all five prayers marked. Excused days neither break a run nor add to it. */
export function streaks(log: Log, excused: readonly DateKey[], today: DateKey): { current: number; best: number } {
  const first = firstDay(log);
  if (!first) return { current: 0, best: 0 };
  const skip = new Set(excused);
  let run = 0;
  let best = 0;
  for (let i = toEpochDay(today) - toEpochDay(first); i >= 0; i--) {
    const day = addDays(today, -i);
    if (skip.has(day)) continue;
    if (log[day]?.length === PRAYERS.length) run++;
    // Today is not over, so an unfinished today does not end the run.
    else if (day !== today) run = 0;
    best = Math.max(best, run);
  }
  return { current: run, best };
}

export interface Rate {
  prayer: PrayerName;
  done: number;
  total: number;
}

/** How often each prayer was marked. Today counts only for the prayers already marked. */
export function prayerRates(log: Log, excused: readonly DateKey[], today: DateKey, days = 30): Rate[] {
  const first = firstDay(log);
  const counted = lastDays(today, days).filter((d) => first && d >= first && !excused.includes(d));
  return PRAYERS.map((prayer) => {
    const done = counted.filter((d) => log[d]?.includes(prayer)).length;
    const missed = counted.filter((d) => d !== today && !log[d]?.includes(prayer)).length;
    return { prayer, done, total: done + missed };
  });
}

/** Seven rows, Sunday first, and one column per week. Days still to come are null. */
export function heatmapRows(today: DateKey, weeks: number): (DateKey | null)[][] {
  const start = addDays(today, -weekdayOf(today) - (weeks - 1) * 7);
  return Array.from({ length: 7 }, (_, weekday) =>
    Array.from({ length: weeks }, (_, week) => {
      const day = addDays(start, week * 7 + weekday);
      return day <= today ? day : null;
    }),
  );
}
