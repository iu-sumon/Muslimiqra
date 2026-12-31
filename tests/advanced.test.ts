import { describe, expect, it } from 'vitest';

import calendarReducer, { addDay, calendarInitial, removeDay } from '@/features/calendar/slice';
import { nextOccurrence, upcomingOwnDays } from '@/features/calendar/utils/ownDays';
import { advance } from '@/features/dua/session';
import { addHabit, setHabitReminder } from '@/features/habits/slice';
import { hifzTotals, reviewForecast } from '@/features/hifz/forecast';
import { passageId, type Passage } from '@/features/hifz/slice';
import { weeklyReport } from '@/features/insights/report';
import { readingPace } from '@/features/khatm/pace';
import { nextBadge } from '@/features/learn/badges';
import { NAMES } from '@/features/learn/names';
import { makeNamesQuiz } from '@/features/learn/namesQuiz';
import { LESSONS } from '@/features/learning/data';
import { makeReview, REVIEW_LENGTH } from '@/features/learning/review';
import { TOPIC_IDS } from '@/features/lifestyle/data';
import { pointOfTheDay } from '@/features/lifestyle/daily';
import { nextJamaat } from '@/features/mosque/jamaat';
import mosqueReducer, { mosqueInitial, setJamaat, toggleSaved } from '@/features/mosque/slice';
import { planNotifications } from '@/features/notifications/planner';
import { updateNotifications } from '@/features/notifications/slice';
import prayerReducer, { prayerInitial, toggleJamaat, togglePrayed } from '@/features/prayer/slice';
import { getDayTimes } from '@/features/prayer/utils/times';
import { finishDate, missedDays } from '@/features/qaza/plan';
import qazaReducer, { addQazaDays, qazaInitial } from '@/features/qaza/slice';
import { nextSunOverKaaba, sunMoments, sunPosition } from '@/features/qibla/sun';
import { angleDelta, KAABA, qiblaBearing } from '@/features/qibla/utils';
import quranReducer, { quranInitial, setNote, toggleBookmark } from '@/features/quran/slice';
import settingsReducer, { addSearch, MAX_SEARCHES, settingsInitial, updateSettings } from '@/features/settings/slice';
import tasbihReducer, { increment, resetCount, selectDhikr, startSet, tasbihInitial } from '@/features/tasbih/slice';
import { tasbihStats } from '@/features/tasbih/stats';
import { paidSince, zakatYear } from '@/features/zakat/year';
import { rootReducer, type RootState } from '@/store/rootReducer';
import { parseSlice } from '@/store/schema';
import { addDays, dateKeyOf, toEpochDay } from '@/utils/date';
import { addHijriYears, HIJRI_FIRST, HIJRI_LAST, toHijri } from '@/utils/hijri';

const day = '2026-12-31';
const DHAKA = { lat: 23.8103, lng: 90.4125 };
/** Repeatable, so a failure can be looked at again. */
const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const initial = () => rootReducer(undefined, { type: 'start' });
const run = (state: RootState, ...actions: Parameters<typeof rootReducer>[1][]) => actions.reduce<RootState>(rootReducer, state);

describe('tasbih after prayer', () => {
  it('moves through 33, 33 and 33, and leaves other counts alone', () => {
    let s = tasbihReducer(tasbihInitial, increment(day));
    s = tasbihReducer(s, startSet());
    for (let i = 0; i < 33; i++) s = tasbihReducer(s, increment(day));
    expect(s.set).toEqual({ step: 1, count: 0 });
    for (let i = 0; i < 70; i++) s = tasbihReducer(s, increment(day));
    // Taps after the end count for nothing.
    expect(s.set).toEqual({ step: 3, count: 0 });
    expect(s.history[day]).toEqual({ subhanallah: 34, alhamdulillah: 33, allahuakbar: 33 });
    expect(s.counts).toEqual({ subhanallah: 1 });
  });
  it('resets only its own step, and ends when another dhikr is chosen', () => {
    let s = [startSet(), increment(day), increment(day), resetCount()].reduce(tasbihReducer, { ...tasbihInitial, counts: { subhanallah: 7 } });
    expect([s.set, s.counts.subhanallah]).toEqual([{ step: 0, count: 0 }, 7]);
    s = tasbihReducer(s, selectDhikr('istighfar'));
    expect(s.set).toBeNull();
  });
  it('adds up the week, all days and the best day', () => {
    const stats = tasbihStats({ [day]: { a: 10, b: 5 }, [addDays(day, -6)]: { a: 40 }, [addDays(day, -7)]: { a: 100 } }, day);
    expect(stats.week.map((d) => d.count)).toEqual([40, 0, 0, 0, 0, 0, 15]);
    expect([stats.total, stats.best]).toEqual([155, 100]);
  });
});

describe('qaza plan', () => {
  it('estimates days and leaves out the excused ones', () => {
    expect(missedDays({ years: 2, months: 3, excused: 0 })).toBe(820);
    expect(missedDays({ years: 1, months: 0, excused: 7 })).toBe(365 - 84);
    expect(missedDays({ years: 0, months: 0, excused: 7 })).toBe(0);
  });
  it('adds days to the prayers but never to the fasts', () => {
    const s = qazaReducer(qazaInitial, addQazaDays({ days: 10, witr: false }));
    expect(s.remaining).toEqual({ fajr: 10, dhuhr: 10, asr: 10, maghrib: 10, isha: 10, witr: 0, fast: 0 });
  });
  it('finishes when the longest list is done', () => {
    const remaining = { ...qazaInitial.remaining, fajr: 10, asr: 3, fast: 99 };
    expect(finishDate(remaining, 3, day)).toEqual({ days: 4, date: addDays(day, 3) });
    expect(finishDate(remaining, 10, day)).toEqual({ days: 1, date: day });
    expect(finishDate(qazaInitial.remaining, 1, day)).toBeNull();
  });
});

describe('reading and memorising', () => {
  it('works out the pace since the plan began', () => {
    const plan = { start: addDays(day, -3), end: addDays(day, 60), page: 40, log: { [addDays(day, -3)]: 20, [addDays(day, -1)]: 10, [addDays(day, -9)]: 500 } };
    const pace = readingPace(plan, day);
    // Today has nothing read yet, so it does not lower the average.
    expect(pace.average).toBe(10);
    expect(pace.finish).toBe(addDays(day, Math.ceil(564 / 10)));
    expect(pace.ahead).toBe(60 - 57);
    expect(readingPace({ ...plan, log: {} }, day).finish).toBeNull();
  });
  it('spreads reviews over the week and counts each verse once', () => {
    const passage = (from: number, to: number, due: string, level: number): Passage => ({ id: passageId(67, from, to), surah: 67, from, to, level, due, last: null });
    const list = [passage(1, 10, addDays(day, -4), 0), passage(8, 12, day, 4), passage(20, 20, addDays(day, 6), 5), passage(21, 22, addDays(day, 7), 1)];
    expect(reviewForecast(list, day).map((d) => d.count)).toEqual([2, 0, 0, 0, 0, 0, 1]);
    expect(hifzTotals(list)).toEqual({ verses: 15, strong: 2 });
  });
});

describe('weekly report', () => {
  it('compares this week with the one before', () => {
    const base = initial();
    const state = {
      ...base,
      prayer: { ...base.prayer, log: { [day]: ['fajr', 'asr'], [addDays(day, -7)]: ['fajr'] }, jamaat: { [day]: ['asr'] } },
      khatm: { ...base.khatm, log: { [addDays(day, -6)]: 5, [addDays(day, -14)]: 90 } },
    } as RootState;
    const report = Object.fromEntries(weeklyReport(state, day).map((r) => [r.key, [r.now, r.before]]));
    expect(report).toEqual({ prayers: [2, 1], jamaat: [1, 0], dhikr: [0, 0], amal: [0, 0], pages: [5, 0], habits: [0, 0] });
  });
  it('marks a congregation only for a marked prayer, and drops both together', () => {
    const at = { date: day, prayer: 'asr' } as const;
    let s = prayerReducer(prayerInitial, toggleJamaat(at));
    expect(s.jamaat).toEqual({});
    s = [togglePrayed(at), toggleJamaat(at)].reduce(prayerReducer, s);
    expect(s.jamaat[day]).toEqual(['asr']);
    s = prayerReducer(s, togglePrayed(at));
    expect([s.log[day], s.jamaat[day]]).toEqual([[], []]);
  });
});

describe('dates', () => {
  it('stays inside the Hijri table', () => {
    expect(toHijri(HIJRI_FIRST)).toEqual({ year: 1440, month: 1, day: 3 });
    for (const offset of [-2, 0, 2]) {
      expect(toHijri(HIJRI_FIRST, offset).day).toBeGreaterThan(0);
      expect(toHijri(HIJRI_LAST, offset).day).toBeLessThanOrEqual(30);
    }
  });
  it('finds the same Hijri day a year later, about eleven days earlier', () => {
    const next = addHijriYears(day, 1, -1);
    expect([354, 355]).toContain(toEpochDay(next) - toEpochDay(day));
    const [a, b] = [toHijri(day, -1), toHijri(next, -1)];
    expect([b.year, b.month, b.day]).toEqual([a.year + 1, a.month, a.day]);
  });
  it('brings own days round by either calendar', () => {
    expect(nextOccurrence({ date: '2020-03-05', repeat: 'gregorian' }, day, -1)).toBe('2027-03-05');
    expect(nextOccurrence({ date: '2020-12-31', repeat: 'gregorian' }, day, -1)).toBe(day);
    expect(nextOccurrence({ date: '2024-02-29', repeat: 'gregorian' }, day, -1)).toBe('2027-02-28');
    expect(nextOccurrence({ date: '2020-03-05', repeat: 'once' }, day, -1)).toBeNull();
    const hijri = nextOccurrence({ date: '2020-03-05', repeat: 'hijri' }, day, -1)!;
    expect(hijri >= day).toBe(true);
    expect([toHijri(hijri, -1).month, toHijri(hijri, -1).day]).toEqual([toHijri('2020-03-05', -1).month, toHijri('2020-03-05', -1).day]);
  });
  it('lists the nearest first and past ones last', () => {
    const days = [
      { id: 'a', title: 'A', date: '2020-01-01', repeat: 'once' as const },
      { id: 'b', title: 'B', date: '2027-02-01', repeat: 'once' as const },
      { id: 'c', title: 'C', date: '2020-01-02', repeat: 'gregorian' as const },
    ];
    expect(upcomingOwnDays(days, day, -1).map((x) => [x.day.id, x.left])).toEqual([['c', 2], ['b', 32], ['a', null]]);
    const s = [...days.map((d) => addDay(d)), removeDay('b')].reduce(calendarReducer, calendarInitial);
    expect(s.days.map((d) => d.id)).toEqual(['a', 'c']);
  });
  it('gives a zakat day that is always ahead, and counts payments of that year only', () => {
    const { from, due } = zakatYear('2023-04-01', day, -1);
    expect(from <= day && due > day).toBe(true);
    expect([354, 355]).toContain(toEpochDay(due) - toEpochDay(from));
    expect(toHijri(due, -1).month).toBe(toHijri('2023-04-01', -1).month);
    const payments = [{ id: '1', date: from, amount: 50 }, { id: '2', date: addDays(from, -1), amount: 1000 }];
    expect(paidSince(payments, from)).toBe(50);
    expect(paidSince(payments, null)).toBe(1050);
    // On the anniversary itself a new year begins.
    expect(zakatYear('2023-04-01', due, -1).from).toBe(due);
  });
});

describe('the Qibla by the sun', () => {
  it('agrees with the prayer times at noon and at sunset', () => {
    const { location, calculation } = prayerInitial;
    for (const date of ['2026-03-20', '2026-06-21', '2026-12-31']) {
      const times = getDayTimes(location, calculation, date);
      // The sun is due south at noon, and its upper edge touches the horizon at sunset.
      expect(sunPosition(times.sunrise, location.lat, location.lng).altitude, date).toBeCloseTo(-0.83, 0);
      expect(sunPosition(times.maghrib, location.lat, location.lng).altitude, date).toBeCloseTo(-0.83, 0);
    }
    const noon = getDayTimes(location, calculation, day).dhuhr;
    expect(Math.abs(angleDelta(180, sunPosition(noon, location.lat, location.lng).azimuth))).toBeLessThan(1);
  });
  it('finds the two known days on which the sun is above the Kaaba', () => {
    // 27 or 28 May at 12:18, and 15 or 16 July at 12:27, Makkah time.
    const first = nextSunOverKaaba(new Date('2026-12-31T00:00:00Z'));
    expect(['2027-05-27', '2027-05-28']).toContain(dateKeyOf(first, 'UTC'));
    expect(Math.abs(first.getTime() - Date.parse(`${dateKeyOf(first, 'UTC')}T09:18:00Z`))).toBeLessThanOrEqual(120_000);
    const second = nextSunOverKaaba(new Date('2027-06-10T00:00:00Z'));
    expect(['2027-07-15', '2027-07-16']).toContain(dateKeyOf(second, 'UTC'));
    expect(Math.abs(second.getTime() - Date.parse(`${dateKeyOf(second, 'UTC')}T09:27:00Z`))).toBeLessThanOrEqual(120_000);
    expect(sunPosition(first, KAABA.lat, KAABA.lng).altitude).toBeGreaterThan(89.6);
    // From anywhere that sees it, the sun is then in the direction of the Qibla.
    const { azimuth } = sunPosition(first, DHAKA.lat, DHAKA.lng);
    expect(Math.abs(angleDelta(azimuth, qiblaBearing(DHAKA.lat, DHAKA.lng)))).toBeLessThan(1);
  });
  it('gives moments at which the sun or a shadow really points to the Qibla', () => {
    const found = sunMoments(DHAKA, new Date('2026-05-10T00:00:00Z'), new Date('2026-05-10T18:00:00Z'));
    expect(found.length).toBeGreaterThan(0);
    for (const m of found) {
      const { azimuth, altitude } = sunPosition(m.at, DHAKA.lat, DHAKA.lng);
      expect(altitude).toBeGreaterThan(4);
      expect(Math.abs(angleDelta(azimuth + (m.by === 'sun' ? 0 : 180), qiblaBearing(DHAKA.lat, DHAKA.lng)))).toBeLessThan(2);
    }
    expect(sunMoments(DHAKA, new Date('2026-12-31T18:00:00Z'), new Date('2026-12-31T23:00:00Z'))).toEqual([]);
  });
});

describe('mosques', () => {
  const mosque = { id: 'node/1', lat: 23.8, lng: 90.4, name: 'A', nameBn: null, nameEn: null, address: null, wheelchair: false };
  it('saves a mosque with its times and removes it again', () => {
    let s = [toggleSaved(mosque), setJamaat({ id: mosque.id, name: 'asr', at: 990 })].reduce(mosqueReducer, mosqueInitial);
    expect(s.saved[0]?.jamaat).toEqual({ asr: 990 });
    s = mosqueReducer(s, setJamaat({ id: mosque.id, name: 'asr', at: null }));
    expect(s.saved[0]?.jamaat).toEqual({});
    expect(mosqueReducer(s, toggleSaved(mosque)).saved).toEqual([]);
  });
  it('names the next congregation, with Jumuah on Friday', () => {
    const times = { fajr: 330, dhuhr: 810, isha: 1200, jumuah: 795 };
    expect(nextJamaat(times, 400, 4)).toEqual({ name: 'dhuhr', at: 810 });
    expect(nextJamaat(times, 400, 5)).toEqual({ name: 'jumuah', at: 795 });
    expect(nextJamaat(times, 1300, 4)).toEqual({ name: 'fajr', at: 330 });
    expect(nextJamaat({}, 400, 5)).toBeNull();
    expect(nextJamaat({ dhuhr: 810 }, 1000, 4)).toEqual({ name: 'dhuhr', at: 810 });
  });
});

describe('duas and learning', () => {
  it('counts a dua out before moving on', () => {
    const list = [{ repeat: 3 }, { repeat: 1 }];
    let s = { index: 0, count: 0 };
    const seen = Array.from({ length: 4 }, () => (s = advance(s, list)));
    expect(seen).toEqual([{ index: 0, count: 1 }, { index: 0, count: 2 }, { index: 1, count: 0 }, { index: 2, count: 0 }]);
  });
  it('reviews only finished lessons, and all of them before that', () => {
    const { lesson } = LESSONS[0]!;
    expect(makeReview([lesson.id]).every((c) => lesson.checks.includes(c))).toBe(true);
    const all = makeReview([]);
    expect(all).toHaveLength(REVIEW_LENGTH);
    expect(new Set(all).size).toBe(REVIEW_LENGTH);
  });
  it('never offers two right meanings for a name', () => {
    for (let seed = 1; seed < 60; seed++) {
      for (const { check, arabic } of makeNamesQuiz(seeded(seed))) {
        expect(check.options).toHaveLength(4);
        expect(new Set(check.options.map((o) => o.bn)).size).toBe(4);
        expect(new Set(check.options.map((o) => o.en)).size).toBe(4);
        expect(NAMES.find((n) => n.ar === arabic)?.meaningEn).toBe(check.options[0]?.en);
      }
    }
  });
  it('shows every topic in turn', () => {
    const topics = new Set(Array.from({ length: 60 }, (_, i) => pointOfTheDay(20_000 + i).topic));
    expect([...topics].sort()).toEqual([...TOPIC_IDS].sort());
  });
  it('names the next badge', () => {
    expect([nextBadge(0)?.stars, nextBadge(5)?.stars, nextBadge(200)]).toEqual([5, 20, null]);
  });
});

describe('notes and searches', () => {
  const at = { surah: 2, ayah: 255, at: 1 };
  it('bookmarks a verse with its note, and keeps the note when the bookmark goes', () => {
    let s = quranReducer(quranInitial, setNote({ ...at, note: '  Think  ' }));
    expect([s.notes, s.bookmarks]).toEqual([{ '2:255': 'Think' }, [at]]);
    s = quranReducer(s, toggleBookmark(at));
    expect([s.notes['2:255'], s.bookmarks]).toEqual(['Think', []]);
    expect(quranReducer(s, setNote({ ...at, note: ' ' })).notes).toEqual({});
  });
  it('keeps the latest searches once, and drops their beginnings', () => {
    const s = ['pat', 'patience', 'sleep', 'patience', 'a1', 'b1', 'c1', 'd1', 'e1'].reduce((x, q) => settingsReducer(x, addSearch(q)), settingsInitial);
    expect(s.searches).toEqual(['e1', 'd1', 'c1', 'b1', 'a1', 'patience']);
    expect(s.searches).toHaveLength(MAX_SEARCHES);
  });
});

describe('new reminders', () => {
  const now = new Date('2026-12-31T06:00:00Z');
  const quiet = { morning: false, evening: false, quran: false, dua: false, fasting: false, suhoor: false, events: false, tahajjud: false, days: false };
  const prayers = { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false };
  const start = () => run(initial(), updateSettings({ language: 'en' }), updateNotifications({ enabled: true, prayers, reminders: quiet }));
  it('wakes for Tahajjud in the last third, or some minutes before Fajr', () => {
    const s = run(start(), updateNotifications({ reminders: { ...quiet, tahajjud: true } }));
    const { location, calculation } = s.prayer;
    const [first] = planNotifications(s, now);
    const maghrib = getDayTimes(location, calculation, day).maghrib.getTime();
    const fajr = getDayTimes(location, calculation, addDays(day, 1)).fajr.getTime();
    expect(first?.at.getTime()).toBeCloseTo(fajr - (fajr - maghrib) / 3, -4);
    const [later] = planNotifications(run(s, updateNotifications({ tahajjudBefore: 45 })), now);
    expect(later?.at.getTime()).toBe(fajr - 45 * 60_000);
    expect(later?.body).toContain('Fajr begins at');
  });
  it('joins habits that share a time, on planned days, until they are done', () => {
    const habit = (id: string, days: number[]) => addHabit({ id, title: id, icon: 'star', days, target: 1, today: day });
    let s = run(start(), habit('Walk', [0, 1, 2, 3, 4, 5, 6]), habit('Read', [5]), habit('Rest', [4]), setHabitReminder({ id: 'Walk', at: 1200 }), setHabitReminder({ id: 'Read', at: 1200 }));
    const plan = planNotifications(s, now);
    expect(plan.slice(0, 3).map((p) => p.body)).toEqual(['Walk', 'Walk, Read', 'Walk']);
    // 8 PM in Dhaka.
    expect(plan[0]?.at.toISOString()).toBe('2026-12-31T14:00:00.000Z');
    s = run(s, { type: 'habits/setDone', payload: { id: 'Walk', day, count: 1 } });
    expect(planNotifications(s, now)[0]?.body).toBe('Walk, Read');
  });
  it('tells of an own day on the evening before it, and only once', () => {
    const s = run(start(), updateNotifications({ reminders: { ...quiet, days: true } }), addDay({ id: 'x', title: 'Exam', date: '2020-01-03', repeat: 'gregorian' }), addDay({ id: 'y', title: 'Far', date: '2027-06-01', repeat: 'once' }));
    const plan = planNotifications(s, now);
    expect(plan.map((p) => p.title)).toEqual(['Tomorrow: Exam']);
    expect(dateKeyOf(plan[0]!.at, 'Asia/Dhaka')).toBe('2027-01-02');
  });
});

describe('saved data', () => {
  it('fills in the new fields for data saved before them', () => {
    expect(parseSlice('tasbih', { activeId: 'tahlil', counts: {}, targets: {}, custom: [], history: {} })).toMatchObject({ activeId: 'tahlil', set: null, goal: 0 });
    expect(parseSlice('habits', { list: [{ id: 'a', preset: null, title: 'A', icon: 'star', days: [1], target: 1, since: day }], log: {} })).toMatchObject({ list: [{ id: 'a', remindAt: null }] });
    expect(parseSlice('zakat', {})).toMatchObject({ since: null, payments: [] });
    expect(parseSlice('learn', { names: [3] })).toMatchObject({ names: [3], kalimas: [], trip: null, packing: [] });
    expect(parseSlice('quran', { bookmarks: [{ surah: 1, ayah: 1, at: 1 }] })).toMatchObject({ bookmarks: [{ surah: 1 }], notes: {} });
    expect(parseSlice('notifications', { enabled: true, reminders: { morning: false } })).toMatchObject({ enabled: true, tahajjudBefore: 0, reminders: { morning: false, tahajjud: false, days: true } });
  });
  it('leaves out damaged items and keeps the rest', () => {
    const good = { id: 'a', title: 'A', date: day, repeat: 'hijri' };
    expect(parseSlice('calendar', { days: [good, { id: 'b' }, 5] })).toEqual({ days: [good] });
    const mosque = { id: 'n/1', lat: 1, lng: 2, name: 'M', nameBn: null, nameEn: null, address: null, wheelchair: false, jamaat: { asr: 990 } };
    expect(parseSlice('mosque', { saved: [mosque, { id: 'n/2', lat: 999, lng: 0 }] })).toEqual({ saved: [mosque] });
    expect(parseSlice('zakat', { payments: [{ id: '1', date: day, amount: 5 }, { id: '2', date: day, amount: -5 }] })).toMatchObject({ payments: [{ id: '1' }] });
  });
});
