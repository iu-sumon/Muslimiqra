import { addDays, weekdayOf, type DateKey } from '@/utils/date';
import { fromHijri, toHijri, type HijriDate } from '@/utils/hijri';

export type EventId =
  | 'newYear'
  | 'ashura'
  | 'ramadan'
  | 'lastTen'
  | 'eidFitr'
  | 'hajj'
  | 'arafah'
  | 'eidAdha'
  | 'tashreeq'
  | 'whiteDays';

const YEARLY: { id: EventId; month: number; day: number }[] = [
  { id: 'newYear', month: 1, day: 1 },
  { id: 'ashura', month: 1, day: 10 },
  { id: 'ramadan', month: 9, day: 1 },
  { id: 'lastTen', month: 9, day: 21 },
  { id: 'eidFitr', month: 10, day: 1 },
  { id: 'hajj', month: 12, day: 8 },
  { id: 'arafah', month: 12, day: 9 },
  { id: 'eidAdha', month: 12, day: 10 },
  { id: 'tashreeq', month: 12, day: 11 },
];

export interface CalendarEvent {
  id: EventId;
  date: DateKey;
  hijri: HijriDate;
}

/** Yearly events on or after `from`, soonest first. */
export function upcomingEvents(from: DateKey, offset: number, limit = 9): CalendarEvent[] {
  const { year } = toHijri(from, offset);
  return [year, year + 1]
    .flatMap((y) =>
      YEARLY.map(({ id, month, day }) => {
        const hijri = { year: y, month, day };
        return { id, hijri, date: fromHijri(hijri, offset) };
      }),
    )
    .filter((e) => e.date >= from)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, limit);
}

export function eventsOn(date: DateKey, offset: number): EventId[] {
  const h = toHijri(date, offset);
  const ids = YEARLY.filter((e) => e.month === h.month && e.day === h.day).map((e) => e.id);
  if (isWhiteDay(date, offset)) ids.push('whiteDays');
  return ids;
}

/** The two Eids and the three days of Tashreeq. */
export function isFastingForbidden(date: DateKey, offset: number): boolean {
  const { month, day } = toHijri(date, offset);
  return (month === 10 && day === 1) || (month === 12 && day >= 10 && day <= 13);
}

export function isWhiteDay(date: DateKey, offset: number): boolean {
  const { month, day } = toHijri(date, offset);
  return month !== 9 && day >= 13 && day <= 15 && !isFastingForbidden(date, offset);
}

export type SunnahFast = 'arafah' | 'ashura' | 'whiteDays' | 'monday' | 'thursday';

export function sunnahFastOn(date: DateKey, offset: number): SunnahFast | null {
  const { month, day } = toHijri(date, offset);
  if (month === 9 || isFastingForbidden(date, offset)) return null;
  if (month === 12 && day === 9) return 'arafah';
  if (month === 1 && (day === 9 || day === 10)) return 'ashura';
  if (isWhiteDay(date, offset)) return 'whiteDays';
  const weekday = weekdayOf(date);
  return weekday === 1 ? 'monday' : weekday === 4 ? 'thursday' : null;
}

export function nextSunnahFast(from: DateKey, offset: number): { date: DateKey; id: SunnahFast } | null {
  for (let i = 0; i < 45; i++) {
    const date = addDays(from, i);
    const id = sunnahFastOn(date, offset);
    if (id) return { date, id };
  }
  return null;
}
