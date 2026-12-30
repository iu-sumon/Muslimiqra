import type { CalculationSettings, DayTimes } from '@/features/prayer/types';
import { getDayTimes, type Place } from '@/features/prayer/utils/times';
import { addDays, dateKeyOf } from '@/utils/date';

const MINUTE = 60_000;
/** Customary margins. The exact moment depends on how fast the sun moves at that place and season. */
export const SUN_MARGIN = 15;
export const NOON_MARGIN = 10;

const shift = (date: Date, minutes: number) => new Date(date.getTime() + minutes * MINUTE);

export interface Window {
  from: Date;
  to: Date;
}

export interface SpecialTimes {
  /** Maghrib to Fajr: the night in progress, or the coming one during the day. */
  night: Window;
  midnight: Date;
  lastThird: Window;
  duha: Window;
  sunrise: Window;
  zenith: Window;
  sunset: Window;
}

/** The three times at which prayer is forbidden (Sahih Muslim 831). */
export const forbiddenOn = (day: DayTimes) => ({
  sunrise: { from: day.sunrise, to: shift(day.sunrise, SUN_MARGIN) },
  zenith: { from: shift(day.dhuhr, -NOON_MARGIN), to: day.dhuhr },
  sunset: { from: shift(day.maghrib, -SUN_MARGIN), to: day.maghrib },
});
export type ForbiddenName = keyof ReturnType<typeof forbiddenOn>;
export const FORBIDDEN: readonly ForbiddenName[] = ['sunrise', 'zenith', 'sunset'];

/** In the order of the day: today's, or tomorrow's once the sun has set. */
export function getForbiddenTimes(place: Place, settings: CalculationSettings, now: Date): (Window & { name: ForbiddenName })[] {
  const today = dateKeyOf(now, place.tz);
  const day = getDayTimes(place, settings, today);
  const times = forbiddenOn(now < day.maghrib ? day : getDayTimes(place, settings, addDays(today, 1)));
  return FORBIDDEN.map((name) => ({ name, ...times[name] }));
}

export function getSpecialTimes(place: Place, settings: CalculationSettings, now: Date): SpecialTimes {
  const today = dateKeyOf(now, place.tz);
  const day = getDayTimes(place, settings, today);
  const beforeFajr = now < day.fajr;
  const from = beforeFajr ? getDayTimes(place, settings, addDays(today, -1)).maghrib : day.maghrib;
  const to = beforeFajr ? day.fajr : getDayTimes(place, settings, addDays(today, 1)).fajr;
  const length = to.getTime() - from.getTime();
  return {
    night: { from, to },
    midnight: new Date(from.getTime() + length / 2),
    lastThird: { from: new Date(from.getTime() + (length * 2) / 3), to },
    duha: { from: shift(day.sunrise, SUN_MARGIN), to: shift(day.dhuhr, -NOON_MARGIN) },
    ...forbiddenOn(day),
  };
}

export const isWithin = ({ from, to }: Window, now: Date) => now >= from && now < to;
