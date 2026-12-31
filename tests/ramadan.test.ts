import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-native', () => ({ Platform: { OS: 'android' }, AppState: { addEventListener: () => ({ remove: () => undefined }) } }));
vi.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'bn' }], getCalendars: () => [{}] }));

import { planNotifications, SUHOOR_LEAD } from '@/features/notifications/planner';
import { updateNotifications } from '@/features/notifications/slice';
import { getDayTimes } from '@/features/prayer/utils/times';
import { setFitra, setKhatms, toggleNight, togglePreparation } from '@/features/ramadan/slice';
import { fastStats, getRamadan, khatmShare, lastTenNights, ramadanYear, splitDays } from '@/features/ramadan/utils/month';
import { rootReducer } from '@/store/rootReducer';
import { parseSlice } from '@/store/schema';
import { addDays } from '@/utils/date';
import { toHijri } from '@/utils/hijri';

const make = () => configureStore({ reducer: rootReducer });

describe('the month', () => {
  it('begins on 1 Ramadan and is followed by Eid', () => {
    // Bangladesh began Ramadan 1445 on 12 March 2024, and had Eid on 11 April.
    const month = getRamadan(1445, -1);
    expect([month.days[0], month.days.length, month.eid]).toEqual(['2024-03-12', 30, '2024-04-11']);
    for (const y of [1446, 1447, 1448, 1449]) {
      const m = getRamadan(y, -1);
      expect(toHijri(m.days[0]!, -1)).toEqual({ year: y, month: 9, day: 1 });
      expect(toHijri(m.eid, -1)).toEqual({ year: y, month: 10, day: 1 });
    }
  });
  it('stays on this Ramadan until Eid, and then moves on to the next', () => {
    expect(ramadanYear('2024-03-01', -1)).toBe(1445);
    expect(ramadanYear('2024-04-10', -1)).toBe(1445);
    expect(ramadanYear('2024-04-11', -1)).toBe(1446);
  });
  it('begins each of the last nights on the evening before', () => {
    const { days } = getRamadan(1445, -1);
    const nights = lastTenNights(days);
    expect(nights).toHaveLength(10);
    // 21 Ramadan was 1 April, so its night began on the evening of 31 March.
    expect(nights[0]).toEqual({ number: 21, evening: '2024-03-31', odd: true });
    expect(nights.filter((n) => n.odd).map((n) => n.number)).toEqual([21, 23, 25, 27, 29]);
  });
});

describe('counting', () => {
  const { days } = getRamadan(1445, -1);
  const [a, b, c, d] = days as [string, string, string, string];
  it('counts fasts kept in a row', () => {
    expect(fastStats(days, {}, addDays(a, -5))).toEqual({ kept: 0, missed: 0, streak: 0, ahead: 30 });
    expect(fastStats(days, { [a]: 'kept', [b]: 'kept' }, c)).toEqual({ kept: 2, missed: 0, streak: 2, ahead: 27 });
    expect(fastStats(days, { [a]: 'kept', [b]: 'missed', [c]: 'kept' }, c).streak).toBe(1);
    // An unmarked day in the past breaks the row.
    expect(fastStats(days, { [a]: 'kept', [c]: 'kept' }, d).streak).toBe(1);
    expect(fastStats(days, { [a]: 'kept', [b]: 'kept', [c]: 'missed' }, c)).toMatchObject({ streak: 0, missed: 1 });
  });
  it('shares the Quran over the days', () => {
    expect(khatmShare(1, 30)).toEqual({ perDay: 21, perPrayer: 5 });
    expect(khatmShare(2, 30)).toEqual({ perDay: 41, perPrayer: 9 });
    expect(khatmShare(1, 0).perDay).toBe(604);
  });
  it('splits a span into days, hours, minutes and seconds', () => {
    expect(splitDays(((39 * 24 + 5) * 3600 + 61) * 1000)).toEqual({ days: 39, hours: 5, minutes: 1, seconds: 1 });
    expect(splitDays(-5)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  });
});

describe('saved plans', () => {
  it('starts the preparations afresh for the next Ramadan', () => {
    const s = make();
    s.dispatch(togglePreparation({ year: 1448, item: 'qaza' }));
    s.dispatch(togglePreparation({ year: 1448, item: 'duas' }));
    s.dispatch(togglePreparation({ year: 1448, item: 'qaza' }));
    expect(s.getState().fasting.preparation).toEqual({ year: 1448, done: ['duas'] });
    s.dispatch(togglePreparation({ year: 1449, item: 'zakat' }));
    expect(s.getState().fasting.preparation).toEqual({ year: 1449, done: ['zakat'] });
  });
  it('is read back, and data of an older version keeps its fasts', () => {
    const s = make();
    s.dispatch(toggleNight('2024-03-31'));
    s.dispatch(setKhatms(9));
    s.dispatch(setFitra({ people: 4, rate: '115' }));
    const saved = s.getState().fasting;
    expect(saved.khatms).toBe(5);
    expect(parseSlice('fasting', JSON.parse(JSON.stringify(saved)))).toEqual(saved);
    const old = { log: { '2024-03-12': 'kept' }, tasks: {}, imsakMinutes: 5 };
    expect(parseSlice('fasting', old)).toEqual({ ...make().getState().fasting, ...old });
  });
});

describe('suhoor reminder', () => {
  it('comes before Fajr, and only in Ramadan', () => {
    const s = make();
    const { prayers, reminders } = s.getState().notifications;
    const none = Object.fromEntries(Object.keys(prayers).map((p) => [p, false])) as typeof prayers;
    s.dispatch(updateNotifications({ enabled: true, prayers: none, reminders: { ...reminders, morning: false, evening: false, events: false, suhoor: true } }));
    const [first] = getRamadan(1448, -1).days as [string];
    const now = new Date(`${addDays(first, -3)}T06:00:00Z`);
    const plan = planNotifications(s.getState(), now);
    const { location, calculation } = s.getState().prayer;
    expect(plan).toHaveLength(7);
    expect(plan[0]!.at.getTime()).toBe(getDayTimes(location, calculation, first).fajr.getTime() - SUHOOR_LEAD * 60_000);
    expect(planNotifications(s.getState(), new Date('2026-12-28T06:00:00Z'))).toEqual([]);
  });
});
