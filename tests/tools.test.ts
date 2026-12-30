/* eslint-disable import/first -- the mocks have to run before the modules that use them */
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-native', () => ({ AppState: { addEventListener: () => undefined }, Platform: { OS: 'android' } }));
vi.mock('@/services/storage', () => ({ storage: { get: () => Promise.resolve(null), set: () => undefined, remove: () => undefined } }));

import { configureStore } from '@reduxjs/toolkit';

import { cities, getSurahText, quranNav, surahs } from '@/content';
import { findHadiths, findPages } from '@/features/find/search';
import { addPassage, INTERVALS, reviewPassage } from '@/features/hifz/slice';
import { splitWords } from '@/features/hifz/words';
import { toggleExcused } from '@/features/insights/slice';
import { heatmapRows, prayerRates, streaks } from '@/features/insights/stats';
import { endAfter, getJuzPages, pageOf, pageStart, todaysShare, TOTAL_PAGES } from '@/features/khatm/plan';
import { readTo, startKhatm, stopKhatm } from '@/features/khatm/slice';
import { prayerInitial } from '@/features/prayer/slice';
import { PRAYERS, type PrayerName } from '@/features/prayer/types';
import { getDayTimes } from '@/features/prayer/utils/times';
import { getForbiddenTimes, getSpecialTimes, isWithin } from '@/features/special/windows';
import { calculateZakat, cleanAmount, formatMoney } from '@/features/zakat/calculate';
import { setZakatUnit, setZakatValue, zakatInitial, type ZakatField } from '@/features/zakat/slice';
import { createBackup, readBackup } from '@/store/persist';
import { rootReducer } from '@/store/rootReducer';
import { parseSlice } from '@/store/schema';
import { addDays, weekdayOf } from '@/utils/date';

const make = () => configureStore({ reducer: rootReducer });
const day = '2026-12-29';

describe('Quran completion plan', () => {
  it('agrees with the page numbers stored in every surah', () => {
    expect(TOTAL_PAGES).toBe(604);
    for (let page = 1; page <= TOTAL_PAGES; page++) expect(pageOf(pageStart(page))).toBe(page);
    expect(getJuzPages()).toEqual(quranNav.juz.map(pageOf));
  });
  it('finishes on the chosen day whatever the length', () => {
    for (const days of [7, 15, 30, 60, 90, 180, 365]) {
      const s = make();
      s.dispatch(startKhatm({ start: day, end: endAfter(day, days), page: 0 }));
      for (let i = 0; i < days; i++) {
        const date = addDays(day, i);
        const share = todaysShare(s.getState().khatm, date);
        expect(share.left).toBeLessThanOrEqual(Math.ceil(604 / days));
        s.dispatch(readTo({ date, page: share.to }));
        expect(todaysShare(s.getState().khatm, date).left).toBe(0);
      }
      expect(s.getState().khatm).toMatchObject({ page: 604, finishedOn: endAfter(day, days) });
    }
  });
  it('spreads missed days over the rest and survives a late finish', () => {
    const s = make();
    s.dispatch(startKhatm({ start: day, end: endAfter(day, 30), page: 0 }));
    expect(todaysShare(s.getState().khatm, day)).toMatchObject({ left: 21, from: 1, to: 21, daysLeft: 30 });
    expect(todaysShare(s.getState().khatm, addDays(day, 10)).left).toBe(31);
    expect(todaysShare(s.getState().khatm, addDays(day, 40))).toMatchObject({ left: 604, late: true });
  });
  it('undoes reading, and keeps finished ones when a new plan starts', () => {
    const s = make();
    s.dispatch(startKhatm({ start: day, end: endAfter(day, 30), page: 600 }));
    s.dispatch(readTo({ date: day, page: 604 }));
    s.dispatch(readTo({ date: day, page: 603 }));
    expect(s.getState().khatm).toMatchObject({ page: 603, finishedOn: null, log: { [day]: 3 } });
    s.dispatch(readTo({ date: day, page: 999 }));
    s.dispatch(startKhatm({ start: day, end: endAfter(day, 30), page: 0 }));
    expect(s.getState().khatm).toMatchObject({ page: 0, finishedOn: null, log: {}, completed: [{ start: day, end: day }] });
    s.dispatch(stopKhatm());
    expect(s.getState().khatm).toMatchObject({ start: null, completed: [{ start: day, end: day }] });
  });
});

describe('memorisation', () => {
  it('never alters a verse when splitting it into words', () => {
    for (const { id } of surahs)
      for (const verse of getSurahText(id).ar) {
        const words = splitWords(verse);
        expect(words.join(' ')).toBe(verse);
        expect(words.every((w) => /[\u0621-\u064A\u0671]/.test(w))).toBe(true);
      }
  });
  it('spaces reviews further apart, once a day, and starts over when forgotten', () => {
    const s = make();
    s.dispatch(addPassage({ surah: 112, from: 1, to: 4, today: day }));
    s.dispatch(addPassage({ surah: 112, from: 1, to: 4, today: day }));
    const get = () => s.getState().hifz.passages[0]!;
    expect(s.getState().hifz.passages).toHaveLength(1);
    s.dispatch(reviewPassage({ id: '112-1-4', recall: 'clean', today: day }));
    s.dispatch(reviewPassage({ id: '112-1-4', recall: 'clean', today: day }));
    expect(get()).toMatchObject({ level: 1, due: addDays(day, 3) });
    for (let i = 0; i < 10; i++) s.dispatch(reviewPassage({ id: '112-1-4', recall: 'clean', today: get().due }));
    expect(get().level).toBe(INTERVALS.length - 1);
    s.dispatch(reviewPassage({ id: '112-1-4', recall: 'again', today: day }));
    expect(get()).toMatchObject({ level: 0, due: addDays(day, 1) });
  });
});

describe('progress', () => {
  const all = [...PRAYERS];
  const log: Record<string, PrayerName[]> = { [addDays(day, -5)]: all, [addDays(day, -4)]: all, [addDays(day, -3)]: ['fajr'], [addDays(day, -2)]: all, [day]: ['fajr'] };
  it('counts streaks, not ending one today and skipping excused days', () => {
    expect(streaks({}, [], day)).toEqual({ current: 0, best: 0 });
    expect(streaks(log, [], day)).toEqual({ current: 0, best: 2 });
    expect(streaks(log, [addDays(day, -1)], day)).toEqual({ current: 1, best: 2 });
    expect(streaks(log, [addDays(day, -1), addDays(day, -3)], day)).toEqual({ current: 3, best: 3 });
  });
  it('ignores days before the first mark and prayers still to come today', () => {
    const rates = prayerRates(log, [], day);
    expect(rates[0]).toEqual({ prayer: 'fajr', done: 5, total: 6 });
    expect(rates[4]).toEqual({ prayer: 'isha', done: 3, total: 5 });
  });
  it('lays the weeks out from Sunday', () => {
    const rows = heatmapRows(day, 12);
    expect(rows.flat().filter(Boolean)).toHaveLength(11 * 7 + weekdayOf(day) + 1);
    rows.forEach((row, weekday) => row.forEach((d) => d && expect(weekdayOf(d)).toBe(weekday)));
  });
});

describe('special times', () => {
  const { location, calculation } = prayerInitial;
  it('uses the night in progress before Fajr and the coming night afterwards', () => {
    const before = getSpecialTimes(location, calculation, new Date('2026-12-28T20:00:00Z'));
    const after = getSpecialTimes(location, calculation, new Date('2026-12-29T06:00:00Z'));
    expect(+after.night.from - +before.night.from).toBeGreaterThan(23.9 * 3_600_000);
    expect(+before.night.from).toBeLessThan(+new Date('2026-12-28T20:00:00Z'));
    expect(+before.night.to).toBeGreaterThan(+new Date('2026-12-28T20:00:00Z'));
  });
  it('keeps every window in order in every city, in midwinter and midsummer', () => {
    for (const c of cities)
      for (const date of ['2026-06-21T12:00:00Z', '2026-12-21T12:00:00Z']) {
        const x = getSpecialTimes(c, calculation, new Date(date));
        const order = [x.night.from, x.midnight, x.lastThird.from, x.night.to].map(Number);
        expect([...order].sort((a, b) => a - b), c.en).toEqual(order);
        const daytime = [x.sunrise.from, x.duha.from, x.duha.to, x.zenith.to, x.sunset.from, x.sunset.to].map(Number);
        expect([...daytime].sort((a, b) => a - b), c.en).toEqual(daytime);
        expect(order.every(Number.isFinite)).toBe(true);
      }
  });
});

describe('forbidden times', () => {
  const { location, calculation } = prayerInitial;
  const at = (iso: string) => getForbiddenTimes(location, calculation, new Date(iso));
  it('gives the three times of the day in order', () => {
    const times = at('2026-12-30T05:00:00Z');
    expect(times.map((x) => x.name)).toEqual(['sunrise', 'zenith', 'sunset']);
    const x = getSpecialTimes(location, calculation, new Date('2026-12-30T05:00:00Z'));
    expect(times.map(({ from, to }) => ({ from, to }))).toEqual([x.sunrise, x.zenith, x.sunset]);
  });
  it('shows the sunset time to its end, and then tomorrow', () => {
    const [, , sunset] = at('2026-12-30T05:00:00Z');
    const last = new Date(+sunset!.to - 1000);
    expect(at(last.toISOString()).filter((x) => isWithin(x, last)).map((x) => x.name)).toEqual(['sunset']);
    const [sunrise] = at(sunset!.to.toISOString());
    expect(+sunrise!.from).toBeGreaterThan(+sunset!.to);
    // After midnight it is the same sunrise, now today's.
    expect(at('2026-12-30T20:00:00Z')[0]).toEqual(sunrise);
  });
  it('never falls inside the first minutes of a prayer', () => {
    const { dhuhr, maghrib } = getDayTimes(location, calculation, '2026-12-30');
    const times = at('2026-12-30T05:00:00Z');
    for (const start of [dhuhr, maghrib]) expect(times.some((x) => isWithin(x, start))).toBe(false);
  });
});

describe('zakat', () => {
  const zakat = (values: Partial<Record<ZakatField, string>>, rest = {}) => ({ ...zakatInitial, values: { ...zakatInitial.values, ...values }, ...rest });
  it('compares with the nisab and takes 2.5%', () => {
    expect(calculateZakat(zakat({}), 'gram').status).toBe('empty');
    expect(calculateZakat(zakat({ cash: '1000' }), 'gram')).toMatchObject({ status: 'needsPrice', missing: 'silver' });
    expect(calculateZakat(zakat({ cash: '1000', silverPrice: '1' }), 'gram')).toMatchObject({ status: 'due', zakat: 25 });
    expect(calculateZakat(zakat({ cash: '1000', debts: '500', silverPrice: '1' }), 'gram')).toMatchObject({ status: 'below', net: 500, zakat: 0 });
    expect(calculateZakat(zakat({ gold: '1', silverPrice: '1' }), 'gram')).toMatchObject({ status: 'needsPrice', missing: 'gold' });
    expect(calculateZakat(zakat({ gold: '85', goldPrice: '100' }, { basis: 'gold', weights: 'gram' }), 'gram')).toMatchObject({ status: 'due', nisab: 8500, zakat: 212.5 });
    expect(calculateZakat(zakat({ silver: '52.5', silverPrice: '2000' }), 'bhori').nisab).toBeCloseTo(105_000);
    expect(calculateZakat(zakat({ silver: '52.5', silverPrice: '2000' }), 'bhori').status).toBe('due');
  });
  it('keeps the total when the weight unit changes', () => {
    const s = make();
    s.dispatch(setZakatValue({ field: 'gold', value: '10', unit: 'bhori' }));
    s.dispatch(setZakatValue({ field: 'goldPrice', value: '200000', unit: 'bhori' }));
    s.dispatch(setZakatUnit({ from: 'bhori', to: 'gram' }));
    expect(s.getState().zakat.values.gold).toBe('116.64');
    expect(calculateZakat(s.getState().zakat, 'gram').assets).toBeCloseTo(2_000_000, 0);
  });
  it('reads Bangla digits and groups by lakh', () => {
    expect(cleanAmount('১,২৫,০০০.৫০ টাকা')).toBe('125000.50');
    expect(cleanAmount('1.2.3')).toBe('1.23');
    expect([formatMoney(12345678.5, 'bn'), formatMoney(12345678.5, 'en'), formatMoney(999, 'bn'), formatMoney(100000, 'bn')]).toEqual(['1,23,45,678.50', '12,345,678.50', '999', '1,00,000']);
  });
});

describe('search everything', () => {
  it('finds pages in either language, and hadith', () => {
    expect(findPages('zakat').map((p) => p.href)).toContain('/zakat');
    expect(findPages('যাকাত').map((p) => p.href)).toContain('/zakat');
    expect(findPages('')).toEqual([]);
    expect(findHadiths('Islam').length).toBeGreaterThan(0);
  });
});

describe('saving the new tools', () => {
  it('includes them in backups and still reads backups made before they existed', () => {
    const s = make();
    s.dispatch(startKhatm({ start: day, end: endAfter(day, 30), page: 5 }));
    s.dispatch(addPassage({ surah: 1, from: 1, to: 7, today: day }));
    s.dispatch(toggleExcused(day));
    s.dispatch(setZakatValue({ field: 'cash', value: '10.5', unit: 'gram' }));
    const { khatm, hifz, insights, zakat, settings } = s.getState();
    expect(readBackup(createBackup(s.getState()))).toMatchObject({ khatm, hifz, insights, zakat });
    const old = readBackup(JSON.stringify({ app: 'day-of-muslims', version: 1, exportedAt: '', data: { settings } }));
    expect(old).toEqual({ settings });
  });
  it('falls back safely when a save is damaged', () => {
    expect(parseSlice('khatm', { start: day, page: 9999, log: 3 })).toMatchObject({ start: null, page: 0, log: {} });
    expect(parseSlice('hifz', { passages: [{ surah: 200 }] })).toEqual({ passages: [] });
    expect(parseSlice('zakat', { values: { cash: 'abc', gold: '2' } })).toMatchObject({ values: { cash: '', gold: '2' }, basis: 'silver' });
    expect(parseSlice('insights', null)).toEqual({ excused: [] });
  });
});
