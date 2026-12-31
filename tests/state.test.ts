/* eslint-disable import/first -- the mocks have to run before the modules that use them */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const disk = new Map<string, string>();
vi.mock('react-native', () => ({ AppState: { addEventListener: () => undefined }, Platform: { OS: 'android' } }));
vi.mock('@/services/storage', () => ({
  storage: {
    get: (k: string) => Promise.resolve(disk.get(k) ?? null),
    set: (k: string, v: string) => void disk.set(k, v),
    remove: (k: string) => void disk.delete(k),
  },
}));

import { configureStore } from '@reduxjs/toolkit';

import { MAX_PENDING, planNotifications } from '@/features/notifications/planner';
import { updateNotifications } from '@/features/notifications/slice';
import { chooseLocation } from '@/features/prayer/chooseLocation';
import { setMethod, togglePrayed } from '@/features/prayer/slice';
import { cities } from '@/content';
import { METHODS } from '@/features/prayer/types';
import { regionFor, zoneName } from '@/features/prayer/utils/region';
import { adjustQaza, completeQaza, undoQaza } from '@/features/qaza/slice';
import { setFast } from '@/features/ramadan/slice';
import { choosePage, moveHomeSectionUp, updateSettings } from '@/features/settings/slice';
import { increment, selectDhikr } from '@/features/tasbih/slice';
import { createBackup, readBackup, startPersistence } from '@/store/persist';
import { restoreState, rootReducer } from '@/store/rootReducer';
import { parseSlice } from '@/store/schema';

const make = () => configureStore({ reducer: rootReducer });
const day = '2026-12-28';

beforeEach(() => disk.clear());

describe('reducers', () => {
  it('goes back to blue when another page is chosen in the Light or Black theme', () => {
    const s = make();
    const look = () => [s.getState().settings.colorTheme, s.getState().settings.themeMode];
    expect(look()).toEqual(['blue', 'system']);
    s.dispatch(updateSettings({ colorTheme: 'teal' }));
    s.dispatch(choosePage('paper'));
    expect(look()).toEqual(['teal', 'paper']);
    // Black hides the chosen page without forgetting it.
    s.dispatch(updateSettings({ colorTheme: 'black' }));
    expect(look()).toEqual(['black', 'paper']);
    s.dispatch(choosePage('dark'));
    expect(look()).toEqual(['blue', 'dark']);
  });
  it('keeps a saved colour theme, and falls back to blue for an unknown one', () => {
    expect(parseSlice('settings', { colorTheme: 'purple' })).toMatchObject({ colorTheme: 'purple' });
    expect(parseSlice('settings', { colorTheme: 'pink' })).toMatchObject({ colorTheme: 'blue' });
    // Saves from before the colours have no such field.
    expect(parseSlice('settings', { themeMode: 'paper' })).toMatchObject({ colorTheme: 'blue', themeMode: 'paper' });
  });
  it('adds and removes qaza as Ramadan fasts are marked missed', () => {
    const s = make();
    s.dispatch(setFast({ date: day, status: 'missed', previous: null, obligatory: true }));
    expect(s.getState().qaza.remaining.fast).toBe(1);
    s.dispatch(setFast({ date: day, status: 'kept', previous: 'missed', obligatory: true }));
    expect(s.getState().qaza.remaining.fast).toBe(0);
    s.dispatch(setFast({ date: day, status: 'missed', previous: null, obligatory: false }));
    expect(s.getState().qaza.remaining.fast).toBe(0);
  });
  it('completes and undoes qaza without going negative', () => {
    const s = make();
    s.dispatch(completeQaza({ id: 'fajr', date: day }));
    expect(s.getState().qaza.completed.fajr).toBe(0);
    s.dispatch(adjustQaza({ id: 'fajr', by: 2 }));
    s.dispatch(completeQaza({ id: 'fajr', date: day }));
    s.dispatch(completeQaza({ id: 'fajr', date: day }));
    expect(s.getState().qaza).toMatchObject({ remaining: { fajr: 0 }, completed: { fajr: 2 }, history: [{ count: 2 }] });
    s.dispatch(undoQaza({ id: 'fajr', date: day }));
    s.dispatch(undoQaza({ id: 'fajr', date: day }));
    s.dispatch(undoQaza({ id: 'fajr', date: day }));
    expect(s.getState().qaza).toMatchObject({ remaining: { fajr: 2 }, completed: { fajr: 0 }, history: [] });
  });
  it('keeps separate tasbih counts', () => {
    const s = make();
    s.dispatch(increment(day));
    s.dispatch(selectDhikr('istighfar'));
    s.dispatch(increment(day));
    s.dispatch(increment(day));
    expect(s.getState().tasbih.counts).toEqual({ subhanallah: 1, istighfar: 2 });
    expect(s.getState().tasbih.history[day]).toEqual({ subhanallah: 1, istighfar: 2 });
  });
  it('gives a new home section its usual place in a saved order', () => {
    const order = (saved: unknown) => (parseSlice('settings', { homeOrder: saved }) as { homeOrder: string[] }).homeOrder;
    // Saved before the forbidden times were added, with the order changed by hand.
    expect(order(['articles', 'shortcuts', 'amal', 'continue', 'inspiration', 'consistency', 'recent'])).toEqual(['forbidden', 'articles', 'shortcuts', 'amal', 'habits', 'continue', 'progress', 'inspiration', 'consistency', 'recent']);
    expect(order(['recent', 'shortcuts', 'nonsense', 'shortcuts'])).toEqual(['forbidden', 'recent', 'articles', 'shortcuts', 'amal', 'habits', 'continue', 'progress', 'inspiration', 'consistency']);
    expect(order(['amal', 'forbidden', 'shortcuts', 'continue', 'inspiration', 'consistency', 'recent', 'articles'])[0]).toBe('amal');
    expect(order(5)[0]).toBe('forbidden');
  });
  it('reorders home sections', () => {
    const s = make();
    s.dispatch(moveHomeSectionUp('amal'));
    expect(s.getState().settings.homeOrder.slice(0, 3)).toEqual(['forbidden', 'amal', 'shortcuts']);
  });
});

describe('choosing a place', () => {
  const city = (en: string) => cities.find((c) => c.en === en)!;
  it('moves untouched settings to the usual ones of the new country', () => {
    const s = make();
    s.dispatch(chooseLocation(city('Istanbul')));
    expect(s.getState()).toMatchObject({ prayer: { calculation: { method: 'Turkey' } }, settings: { hijriOffset: 0 } });
    s.dispatch(chooseLocation(city('Dhaka')));
    expect(s.getState()).toMatchObject({ prayer: { calculation: { method: 'Karachi' } }, settings: { hijriOffset: -1 } });
  });
  it('keeps what the user chose by hand', () => {
    const s = make();
    s.dispatch(setMethod({ method: 'Egyptian', auto: false }));
    s.dispatch(updateSettings({ hijriOffset: 1 }));
    s.dispatch(chooseLocation(city('New York')));
    expect(s.getState()).toMatchObject({ prayer: { calculation: { method: 'Egyptian', asr: 'hanafi' } }, settings: { hijriOffset: 1 } });
  });
  it('has valid, unique cities whose country has a method and whose zone exists', () => {
    expect(new Set(cities.map((c) => c.id)).size).toBe(cities.length);
    for (const c of cities) {
      expect(METHODS).toContain(regionFor(c.cc).method);
      expect(zoneName(c.tz!)).toBe(c.tz);
      // Solar noon by longitude is within three and a half hours of the zone's clock noon.
      const hour = Number(new Intl.DateTimeFormat('en', { timeZone: c.tz!, hour: 'numeric', hourCycle: 'h23' }).format(new Date(Date.UTC(2026, 0, 15, 12) - c.lng * 240_000)));
      expect(Math.abs(hour - 12), c.en).toBeLessThanOrEqual(3);
    }
  });
});

describe('persistence', () => {
  it('saves and restores', async () => {
    vi.useFakeTimers();
    const a = make();
    await startPersistence(a);
    a.dispatch(updateSettings({ language: 'en', name: 'Test' }));
    a.dispatch(togglePrayed({ date: day, prayer: 'fajr' }));
    vi.advanceTimersByTime(1000);
    vi.useRealTimers();
    const b = make();
    await startPersistence(b);
    expect(b.getState().settings).toMatchObject({ language: 'en', name: 'Test' });
    expect(b.getState().prayer.log[day]).toEqual(['fajr']);
  });
  it('survives damaged saves by falling back to defaults', async () => {
    disk.set('state:settings', '{not json');
    disk.set('state:prayer', JSON.stringify({ location: { lat: 999 }, calculation: { method: 'Nope', asr: 'shafi' }, log: 5 }));
    const s = make();
    await startPersistence(s);
    expect(s.getState().settings.language).toBe('bn');
    expect(s.getState().prayer.location.en).toBe('Dhaka');
    expect(s.getState().prayer.calculation).toMatchObject({ method: 'Karachi', asr: 'shafi', adjustments: { fajr: 0 } });
    expect(s.getState().prayer.log).toEqual({});
  });
  it('round-trips a backup and rejects other files', () => {
    const a = make();
    a.dispatch(adjustQaza({ id: 'asr', by: 7 }));
    const saved = readBackup(createBackup(a.getState()));
    const b = make();
    b.dispatch(restoreState(saved!));
    expect(b.getState().qaza).toEqual(a.getState().qaza);
    expect(b.getState().settings).toEqual(a.getState().settings);
    expect(readBackup('{"hello":1}')).toBeNull();
    expect(readBackup('nope')).toBeNull();
  });
});

describe('notification plan', () => {
  const now = new Date('2026-12-28T06:00:00Z');
  it('is empty until switched on', () => expect(planNotifications(make().getState(), now)).toEqual([]));
  it('stays within the iOS limit, in order and in the future', () => {
    const s = make();
    s.dispatch(updateNotifications({ enabled: true, before: 10 }));
    const plan = planNotifications(s.getState(), now);
    expect(plan).toHaveLength(MAX_PENDING);
    expect(plan.every((p) => p.at > now)).toBe(true);
    expect(plan.map((p) => +p.at)).toEqual(plan.map((p) => +p.at).sort((a, b) => a - b));
  });
  it('announces each prayer in its own words, with its own picture', () => {
    const s = make();
    s.dispatch(updateNotifications({ enabled: true }));
    s.dispatch(updateSettings({ language: 'bn' }));
    const reminders = { morning: false, evening: false, quran: false, dua: false, fasting: false, suhoor: false, events: false, tahajjud: false, days: false };
    s.dispatch(updateNotifications({ reminders }));
    // From Monday morning on, so Friday's Dhuhr is among them.
    const plan = planNotifications(s.getState(), now);
    expect(plan.slice(0, 5).map((p) => [p.prayer, p.title, p.body])).toEqual([
      ['dhuhr', 'যোহরের ওয়াক্ত শুরু হয়েছে', 'মিসওয়াক করে অজু করে নিন। দুনিয়ার ব্যস্ততা থামিয়ে যোহরের নামাজে দাঁড়িয়ে যান।'],
      ['asr', 'আসরের ওয়াক্ত শুরু হয়েছে', 'মিসওয়াক করে অজু করে নিন। দিনের ব্যস্ততার মাঝেও আল্লাহর ডাকে সাড়া দিন।'],
      ['maghrib', 'মাগরিবের ওয়াক্ত শুরু হয়েছে', 'মিসওয়াক করে অজু করে নিন। সূর্য ডুবে গেছে, এবার মাগরিবের নামাজ আদায় করুন।'],
      ['isha', 'এশার ওয়াক্ত শুরু হয়েছে', 'মিসওয়াক করে অজু করে নিন। রাতের ইবাদত দিয়ে দিনটি পূর্ণ করুন। এশার নামাজ আদায় করুন।'],
      ['fajr', 'ফজরের ওয়াক্ত শুরু হয়েছে', 'মিসওয়াক করে অজু করে নিন। ফজরের নামাজ আদায়ের মাধ্যমে আপনার দিনটি শুরু হোক আল্লাহর স্মরণে।'],
    ]);
    expect(plan.filter((p) => p.title === 'জুমার ওয়াক্ত শুরু হয়েছে').map((p) => p.at.toISOString().slice(0, 10))).toEqual(['2027-01-01']);
    s.dispatch(updateNotifications({ before: 10 }));
    expect(planNotifications(s.getState(), now)).toContainEqual(expect.objectContaining({ prayer: 'asr', title: 'আসর ১০ মিনিট পর' }));
  });
  it('schedules daily reminders at the chosen local time', () => {
    const s = make();
    s.dispatch(
      updateNotifications({
        enabled: true,
        prayers: { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false },
        reminders: { morning: false, evening: false, quran: true, dua: false, fasting: false, suhoor: false, events: false, tahajjud: false, days: false },
        quranAt: 21 * 60,
      }),
    );
    // 21:00 in Dhaka is 15:00 UTC.
    expect(planNotifications(s.getState(), now)[0]?.at.toISOString()).toMatch(/^2026-12-28T15:00/);
  });
});
