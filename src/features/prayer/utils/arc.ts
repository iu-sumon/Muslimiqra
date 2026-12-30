import { FORBIDDEN, forbiddenOn, type ForbiddenName } from '@/features/special/windows';
import { clamp } from '@/utils/number';

import { PRAYERS, type DayTimes, type PrayerName } from '../types';

/** Where each prayer stands on the sun's path, from 0 at the left end to 1 at the right. Set by hand, so the names never touch, however short the time between two prayers. */
export const STOPS: Record<PrayerName, number> = { fajr: 0.08, dhuhr: 0.33, asr: 0.64, maghrib: 0.8, isha: 0.92 };

/** The stretch of the path for each forbidden time. Longer than its few minutes, which would be too short to see. */
const STRETCHES: Record<ForbiddenName, readonly [number, number]> = { sunrise: [0.15, 0.215], zenith: [0.265, STOPS.dhuhr], sunset: [0.73, STOPS.maghrib] };

/** How long the moon takes along the ends of the path, before Fajr and after Isha. */
const NIGHT = 6 * 3_600_000;

type Knot = readonly [time: number, place: number];

/** The moments with a fixed place on the path, in order. */
function knotsOf(times: DayTimes): Knot[] {
  const forbidden = forbiddenOn(times);
  const prayers = PRAYERS.map((p): Knot => [times[p].getTime(), STOPS[p]]);
  const edges = FORBIDDEN.flatMap((name): Knot[] => [
    [forbidden[name].from.getTime(), STRETCHES[name][0]],
    [forbidden[name].to.getTime(), STRETCHES[name][1]],
  ]);
  // On extreme days, far north or south, a forbidden time can reach past a prayer. The prayers keep their places.
  const fits = ([time, place]: Knot) => prayers.every(([t, at]) => Math.sign(time - t) === Math.sign(place - at));
  const kept = edges.filter((k) => fits(k) && !prayers.some(([t]) => t === k[0]));
  const inOrder = [...prayers, ...kept].sort((a, b) => a[0] - b[0]);
  return inOrder.every((k, i) => !i || k[1] > inOrder[i - 1]![1]) ? inOrder : prayers;
}

/** How far along the path `now` is. Between two fixed moments it moves evenly, so it reaches each one exactly on time. */
export function placeOnArc(times: DayTimes, now: Date): number {
  const knots = knotsOf(times);
  const time = now.getTime();
  const next = knots.findIndex(([t]) => t > time);
  if (next === 0) return STOPS.fajr * clamp(1 - (times.fajr.getTime() - time) / NIGHT, 0, 1);
  if (next < 0) return STOPS.isha + (1 - STOPS.isha) * clamp((time - times.isha.getTime()) / NIGHT, 0, 1);
  const [from, to] = [knots[next - 1]!, knots[next]!];
  return from[1] + ((to[1] - from[1]) * (time - from[0])) / (to[0] - from[0]);
}

/** The parts of the path that belong to the forbidden times. */
export function forbiddenOnArc(times: DayTimes): (readonly [from: number, to: number])[] {
  const forbidden = forbiddenOn(times);
  return FORBIDDEN.map((name) => [placeOnArc(times, forbidden[name].from), placeOnArc(times, forbidden[name].to)] as const);
}
