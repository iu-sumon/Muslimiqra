import { CalculationMethod, Coordinates, HighLatitudeRule, Madhab, PrayerTimes } from 'adhan';

import type { City } from '@/content/types';
import { addDays, dateKeyOf, parseDateKey, type DateKey } from '@/utils/date';

import { PRAYERS, TIME_NAMES, type CalculationSettings, type DayTimes, type PrayerName } from '../types';

export type Place = Pick<City, 'lat' | 'lng' | 'tz'>;

const cache = new Map<string, DayTimes>();
const CACHE_LIMIT = 120;

export function getDayTimes(place: Place, settings: CalculationSettings, key: DateKey): DayTimes {
  const id = `${place.lat},${place.lng},${JSON.stringify(settings)},${key}`;
  const hit = cache.get(id);
  if (hit) return hit;

  const params = CalculationMethod[settings.method]();
  params.madhab = settings.asr === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  const coordinates = new Coordinates(place.lat, place.lng);
  params.highLatitudeRule =
    settings.highLatitude === 'auto' ? HighLatitudeRule.recommended(coordinates) : settings.highLatitude;
  for (const name of TIME_NAMES) params.adjustments[name] = settings.adjustments[name];

  const { year, month, day } = parseDateKey(key);
  const result = new PrayerTimes(coordinates, new Date(year, month - 1, day), params);
  const times: DayTimes = {
    fajr: result.fajr,
    sunrise: result.sunrise,
    dhuhr: result.dhuhr,
    asr: result.asr,
    maghrib: result.maghrib,
    isha: result.isha,
  };
  if (cache.size >= CACHE_LIMIT) cache.clear();
  cache.set(id, times);
  return times;
}

/** The half of the day `now` falls in: from Fajr to sunset, or from sunset to the next Fajr. */
export function getSunHalf(place: Place, settings: CalculationSettings, now: Date): { start: Date; end: Date; isDay: boolean } {
  const today = dateKeyOf(now, place.tz);
  const { fajr, maghrib } = getDayTimes(place, settings, today);
  if (now < fajr) return { start: getDayTimes(place, settings, addDays(today, -1)).maghrib, end: fajr, isDay: false };
  if (now < maghrib) return { start: fajr, end: maghrib, isDay: true };
  return { start: maghrib, end: getDayTimes(place, settings, addDays(today, 1)).fajr, isDay: false };
}

/** When each prayer's time ends: at the next prayer, except Fajr, which ends at sunrise. */
export function getPrayerEnds(place: Place, settings: CalculationSettings, key: DateKey): Record<PrayerName, Date> {
  const { sunrise, asr, maghrib, isha } = getDayTimes(place, settings, key);
  return { fajr: sunrise, dhuhr: asr, asr: maghrib, maghrib: isha, isha: getDayTimes(place, settings, addDays(key, 1)).fajr };
}

export interface PrayerMoment {
  today: DateKey;
  times: DayTimes;
  /** The prayer whose time it is now. Null between sunrise and Dhuhr. */
  current: PrayerName | null;
  next: PrayerName;
  nextAt: Date;
  /** True when the next prayer is tomorrow's Fajr. */
  nextIsTomorrow: boolean;
  /** Start of the interval the countdown is measured over. */
  since: Date;
}

export function getPrayerMoment(place: Place, settings: CalculationSettings, now: Date): PrayerMoment {
  const today = dateKeyOf(now, place.tz);
  const times = getDayTimes(place, settings, today);
  const passed = PRAYERS.filter((p) => times[p] <= now);
  const last = passed[passed.length - 1];
  const upcoming = PRAYERS.find((p) => times[p] > now);

  if (!upcoming) {
    const tomorrow = getDayTimes(place, settings, addDays(today, 1));
    return { today, times, current: 'isha', next: 'fajr', nextAt: tomorrow.fajr, nextIsTomorrow: true, since: times.isha };
  }
  if (!last) {
    const yesterday = getDayTimes(place, settings, addDays(today, -1));
    return { today, times, current: 'isha', next: 'fajr', nextAt: times.fajr, nextIsTomorrow: false, since: yesterday.isha };
  }
  const forenoon = last === 'fajr' && now >= times.sunrise;
  return {
    today,
    times,
    current: forenoon ? null : last,
    next: upcoming,
    nextAt: times[upcoming],
    nextIsTomorrow: false,
    since: forenoon ? times.sunrise : times[last],
  };
}

/** What Home counts down to: the end of the prayer whose time it is, or the start of Dhuhr while there is none. */
export function getCountdown({ current, next, nextAt, times }: PrayerMoment): { prayer: PrayerName; ends: boolean; at: Date } {
  if (!current) return { prayer: next, ends: false, at: nextAt };
  // Fajr ends at sunrise, and the others when the next one begins.
  return { prayer: current, ends: true, at: current === 'fajr' ? times.sunrise : nextAt };
}
