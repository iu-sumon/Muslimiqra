import table from '@/content/hijri.json';

import { fromEpochDay, toEpochDay, type DateKey } from './date';

export interface HijriDate {
  year: number;
  month: number;
  day: number;
}

// Cumulative month starts of the Umm al-Qura calendar.
const starts: number[] = [table.epochDay];
for (const length of table.lengths) starts.push((starts[starts.length - 1] ?? 0) + length);

/** The first and last days the table covers. Outside them no Hijri date can be given. */
export const HIJRI_FIRST = fromEpochDay(table.epochDay + 2);
export const HIJRI_LAST = fromEpochDay((starts[starts.length - 1] ?? 0) - 3);
export const HIJRI_YEARS = { first: table.firstYear, last: table.firstYear + Math.floor(table.lengths.length / 12) - 1 };

const clampIndex = (i: number) => Math.min(Math.max(i, 0), table.lengths.length - 1);

/** The same Hijri day in a later year. The 30th becomes the 29th in a short month. */
export function addHijriYears(key: DateKey, years: number, offset = 0): DateKey {
  const { year, month, day } = toHijri(key, offset);
  return fromHijri({ year: year + years, month, day: Math.min(day, hijriMonthLength(year + years, month)) }, offset);
}

/**
 * `offset` is the local moon-sighting difference in days. Bangladesh is usually
 * one day behind Umm al-Qura, which is an offset of -1.
 */
export function toHijri(key: DateKey, offset = 0): HijriDate {
  const day = toEpochDay(key) + offset;
  let low = 0;
  let high = starts.length - 1;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if ((starts[mid] ?? 0) <= day) low = mid;
    else high = mid - 1;
  }
  const index = clampIndex(low);
  return {
    year: table.firstYear + Math.floor(index / 12),
    month: (index % 12) + 1,
    day: day - (starts[index] ?? 0) + 1,
  };
}

const monthIndex = (year: number, month: number) => clampIndex((year - table.firstYear) * 12 + month - 1);

export const hijriMonthLength = (year: number, month: number): number => table.lengths[monthIndex(year, month)] ?? 30;

export const fromHijri = ({ year, month, day }: HijriDate, offset = 0): DateKey =>
  fromEpochDay((starts[monthIndex(year, month)] ?? 0) + day - 1 - offset);

export function shiftHijriMonth(year: number, month: number, by: number) {
  const index = clampIndex((year - table.firstYear) * 12 + month - 1 + by);
  return { year: table.firstYear + Math.floor(index / 12), month: (index % 12) + 1 };
}
