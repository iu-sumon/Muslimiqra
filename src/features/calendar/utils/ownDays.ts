import { daysInMonth, makeDateKey, parseDateKey, toEpochDay, type DateKey } from '@/utils/date';
import { fromHijri, hijriMonthLength, toHijri } from '@/utils/hijri';

import type { OwnDay } from '../slice';

/** The next time a day comes round, today included. Null for a single day that has passed. */
export function nextOccurrence({ date, repeat }: Pick<OwnDay, 'date' | 'repeat'>, today: DateKey, offset: number): DateKey | null {
  if (date >= today) return date;
  if (repeat === 'once') return null;
  if (repeat === 'gregorian') {
    const { month, day } = parseDateKey(date);
    const { year } = parseDateKey(today);
    // 29 February falls on the 28th in other years.
    const on = (y: number) => makeDateKey(y, month, Math.min(day, daysInMonth(y, month)));
    return on(year) >= today ? on(year) : on(year + 1);
  }
  const { month, day } = toHijri(date, offset);
  const { year } = toHijri(today, offset);
  const on = (y: number) => fromHijri({ year: y, month, day: Math.min(day, hijriMonthLength(y, month)) }, offset);
  return on(year) >= today ? on(year) : on(year + 1);
}

export function upcomingOwnDays(days: OwnDay[], today: DateKey, offset: number) {
  return days
    .map((day) => ({ day, next: nextOccurrence(day, today, offset) }))
    .sort((a, b) => (a.next ?? '9999').localeCompare(b.next ?? '9999'))
    .map(({ day, next }) => ({ day, next, left: next ? toEpochDay(next) - toEpochDay(today) : null }));
}
