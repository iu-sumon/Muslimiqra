import { addDays, type DateKey } from '@/utils/date';
import { fromHijri, hijriMonthLength, toHijri } from '@/utils/hijri';

import type { FastStatus } from '../slice';

const QURAN_PAGES = 604;
const DAILY_PRAYERS = 5;

export interface RamadanMonth {
  year: number;
  days: DateKey[];
  eid: DateKey;
}

export function getRamadan(year: number, offset: number): RamadanMonth {
  const start = fromHijri({ year, month: 9, day: 1 }, offset);
  const length = hijriMonthLength(year, 9);
  return { year, days: Array.from({ length }, (_, i) => addDays(start, i)), eid: addDays(start, length) };
}

/** The Hijri year of the Ramadan under way, or else of the next one. */
export function ramadanYear(today: DateKey, offset: number): number {
  const { year, month } = toHijri(today, offset);
  return month > 9 ? year + 1 : year;
}

export interface FastStats {
  kept: number;
  missed: number;
  /** Fasts kept in a row, up to now. */
  streak: number;
  /** Days that have not come yet. */
  ahead: number;
}

export function fastStats(days: DateKey[], log: Record<DateKey, FastStatus>, today: DateKey): FastStats {
  const past = days.filter((d) => d <= today);
  // Today counts once it is marked, and does not break the row before that.
  const settled = past.filter((d) => d !== today || log[d]);
  const lastGap = settled.map((d) => log[d] === 'kept').lastIndexOf(false);
  return {
    kept: past.filter((d) => log[d] === 'kept').length,
    missed: past.filter((d) => log[d] === 'missed').length,
    streak: settled.length - 1 - lastGap,
    ahead: days.length - past.length,
  };
}

export interface Night {
  number: number;
  /** The date on whose evening the night begins: an Islamic day starts at sunset. */
  evening: DateKey;
  odd: boolean;
}

export const lastTenNights = (days: DateKey[]): Night[] =>
  days.slice(20).map((day, i) => ({ number: 21 + i, evening: addDays(day, -1), odd: i % 2 === 0 }));

export function khatmShare(khatms: number, days: number) {
  const perDay = Math.ceil((QURAN_PAGES * khatms) / Math.max(1, days));
  return { perDay, perPrayer: Math.ceil(perDay / DAILY_PRAYERS) };
}

/** Whole days and the rest of a span, for a counter. */
export function splitDays(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return { days: Math.floor(total / 86_400), hours: Math.floor((total % 86_400) / 3600), minutes: Math.floor((total % 3600) / 60), seconds: total % 60 };
}
