import { describe, expect, it } from 'vitest';

import { cities } from '@/content';
import { prayerInitial } from '@/features/prayer/slice';
import { PRAYERS, type DayTimes } from '@/features/prayer/types';
import { forbiddenOnArc, placeOnArc, STOPS } from '@/features/prayer/utils/arc';
import { getDayTimes } from '@/features/prayer/utils/times';
import { forbiddenOn, isWithin } from '@/features/special/windows';

const at = (clock: string) => new Date(`2026-12-30T${clock}:00Z`);
const times: DayTimes = { fajr: at('05:19'), sunrise: at('06:41'), dhuhr: at('12:02'), asr: at('15:46'), maghrib: at('17:22'), isha: at('18:42') };

describe('the sun on its path', () => {
  it('reaches every prayer exactly on time', () => {
    for (const p of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const) expect(placeOnArc(times, times[p]), p).toBeCloseTo(STOPS[p], 10);
  });
  it('only moves forward from midnight to midnight, and never leaves the path', () => {
    let before = -1;
    for (let m = 0; m < 1440; m++) {
      const place = placeOnArc(times, new Date(at('00:00').getTime() + m * 60_000));
      expect(place).toBeGreaterThanOrEqual(Math.max(0, before));
      expect(place).toBeLessThanOrEqual(1);
      before = place;
    }
  });
  it('stands halfway between two prayers in the middle of their time', () => {
    expect(placeOnArc(times, at('13:54'))).toBeCloseTo((STOPS.dhuhr + STOPS.asr) / 2, 10);
  });
  it('is on red exactly while prayer is forbidden', () => {
    const windows = Object.values(forbiddenOn(times));
    const red = forbiddenOnArc(times);
    for (let m = 0; m < 1440; m++) {
      const now = new Date(at('00:00').getTime() + m * 60_000);
      const place = placeOnArc(times, now);
      expect(red.some(([from, to]) => place >= from && place < to), now.toISOString()).toBe(windows.some((w) => isWithin(w, now)));
    }
    for (const [from, to] of red) expect(to - from).toBeGreaterThan(0.06);
    expect(red[1]![1]).toBe(STOPS.dhuhr);
    expect(red[2]![1]).toBe(STOPS.maghrib);
  });
  it('holds in every city, in midwinter and midsummer, for both times of Asr', () => {
    for (const c of cities)
      for (const day of ['2026-06-21', '2026-12-21'])
        for (const asr of ['shafi', 'hanafi'] as const) {
          const real = getDayTimes(c, { ...prayerInitial.calculation, asr }, day);
          const where = `${c.en} ${day} ${asr}`;
          for (const p of PRAYERS) expect(placeOnArc(real, real[p]), where).toBeCloseTo(STOPS[p], 10);
          for (const [from, to] of forbiddenOnArc(real)) expect(to - from, where).toBeGreaterThan(0.06);
        }
  });
  it('keeps the prayers in place when a forbidden time reaches past one', () => {
    const short = { ...times, dhuhr: at('06:50'), asr: at('17:15') };
    for (const p of PRAYERS) expect(placeOnArc(short, short[p]), p).toBeCloseTo(STOPS[p], 10);
    for (const [from, to] of forbiddenOnArc(short)) expect(to).toBeGreaterThan(from);
  });
});
