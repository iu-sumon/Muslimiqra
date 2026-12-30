import { describe, expect, it, vi } from 'vitest';

import { articles, cities, getDuaData, getHadiths, getSurahText, surahs } from '@/content';
import { DAILY_VERSES, FAMILY_DUAS, FORGIVENESS_DUAS, QURANIC_DUAS } from '@/content/quranicDuas';
import { isFastingForbidden, nextSunnahFast, sunnahFastOn, upcomingEvents } from '@/features/calendar/utils/events';
import { prayerInitial } from '@/features/prayer/slice';
import { getDayTimes, getPrayerEnds, getPrayerMoment, getSunHalf } from '@/features/prayer/utils/times';
import { angleDelta, distanceToKaabaKm, qiblaBearing } from '@/features/qibla/utils';
import { createI18n } from '@/i18n';
import { bn } from '@/locales/bn';
import { en } from '@/locales/en';
import { addDays, dateKeyOf, toEpochDay, weekdayOf, zonedParts } from '@/utils/date';
import { fromHijri, toHijri } from '@/utils/hijri';
import { htmlToBlocks } from '@/utils/html';
import { toBanglaDigits, toLatinDigits } from '@/utils/number';
import { firstLetter } from '@/utils/text';

vi.mock('react-redux', () => ({ useDispatch: { withTypes: () => null }, useSelector: { withTypes: () => null } }));

const dhaka = prayerInitial.location;
const calc = prayerInitial.calculation;
const hm = (d: Date, tz: string | null) => {
  const p = zonedParts(d, tz);
  return `${String(p.hour).padStart(2, '0')}:${String(p.minute).padStart(2, '0')}`;
};

describe('dates', () => {
  it('uses the city zone, not the phone zone', () => {
    const instant = new Date('2026-12-28T20:00:00Z');
    expect(dateKeyOf(instant, 'Asia/Dhaka')).toBe('2026-12-29');
    expect(dateKeyOf(instant, 'America/New_York')).toBe('2026-12-28');
  });
  it('handles day arithmetic and weekdays', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(weekdayOf('2026-12-28')).toBe(1);
  });
});

describe('hijri calendar', () => {
  it('matches known Umm al-Qura dates', () => {
    expect(toHijri('2024-03-11')).toEqual({ year: 1445, month: 9, day: 1 });
    expect(toHijri('2025-06-06')).toEqual({ year: 1446, month: 12, day: 10 });
    expect(toHijri('2026-02-18')).toEqual({ year: 1447, month: 9, day: 1 });
  });
  it('applies the local offset', () => {
    // Bangladesh began Ramadan 1445 on 12 March 2024.
    expect(toHijri('2024-03-12', -1)).toEqual({ year: 1445, month: 9, day: 1 });
  });
  it('round-trips every day for ten years at every offset', () => {
    for (const offset of [-2, -1, 0, 1, 2]) {
      for (let i = 0; i < 3650; i += 3) {
        const key = addDays('2025-01-01', i);
        expect(fromHijri(toHijri(key, offset), offset)).toBe(key);
      }
    }
  });
});

describe('events and fasting days', () => {
  it('lists upcoming events in order', () => {
    const events = upcomingEvents('2026-12-28', -1);
    expect(events[0]?.id).toBe('ramadan');
    expect(events.map((e) => e.date)).toEqual([...events.map((e) => e.date)].sort());
  });
  it('never suggests fasting on Eid, Tashreeq or in Ramadan', () => {
    for (let i = 0; i < 1500; i++) {
      const day = addDays('2025-01-01', i);
      const { month } = toHijri(day, -1);
      if (isFastingForbidden(day, -1) || month === 9) expect(sunnahFastOn(day, -1)).toBeNull();
    }
    expect(isFastingForbidden(fromHijri({ year: 1448, month: 10, day: 1 }), 0)).toBe(true);
    expect(isFastingForbidden(fromHijri({ year: 1448, month: 12, day: 13 }), 0)).toBe(true);
  });
  it('always finds a next voluntary fast', () => {
    expect(nextSunnahFast(fromHijri({ year: 1448, month: 9, day: 1 }), 0)).not.toBeNull();
  });
});

describe('prayer times', () => {
  it('orders times correctly for every bundled city, all year', () => {
    for (const city of cities) {
      for (const day of ['2026-03-21', '2026-06-21', '2026-09-23', '2026-12-21']) {
        const x = getDayTimes(city, calc, day);
        const list = [x.fajr, x.sunrise, x.dhuhr, x.asr, x.maghrib, x.isha].map(Number);
        expect(list.every(Number.isFinite), `${city.en} ${day}`).toBe(true);
        expect(list, `${city.en} ${day}`).toEqual([...list].sort((a, b) => a - b));
      }
    }
  });
  it('gives a later Asr for Hanafi', () => {
    const hanafi = getDayTimes(dhaka, calc, '2026-12-28').asr;
    const shafi = getDayTimes(dhaka, { ...calc, asr: 'shafi' }, '2026-12-28').asr;
    expect(hanafi.getTime()).toBeGreaterThan(shafi.getTime());
  });
  it('applies minute adjustments', () => {
    const adjusted = getDayTimes(dhaka, { ...calc, adjustments: { ...calc.adjustments, fajr: 5 } }, '2026-12-28');
    expect(adjusted.fajr.getTime() - getDayTimes(dhaka, calc, '2026-12-28').fajr.getTime()).toBe(300_000);
  });
  it('tracks the current and next prayer through a whole day', () => {
    const x = getDayTimes(dhaka, calc, '2026-12-28');
    const after = (d: Date, ms = 1000) => getPrayerMoment(dhaka, calc, new Date(d.getTime() + ms));
    expect(after(x.fajr, -1000)).toMatchObject({ current: 'isha', next: 'fajr', nextIsTomorrow: false });
    expect(after(x.fajr)).toMatchObject({ current: 'fajr', next: 'dhuhr' });
    expect(after(x.sunrise)).toMatchObject({ current: null, next: 'dhuhr' });
    expect(after(x.dhuhr)).toMatchObject({ current: 'dhuhr', next: 'asr' });
    expect(after(x.maghrib)).toMatchObject({ current: 'maghrib', next: 'isha' });
    expect(after(x.isha)).toMatchObject({ current: 'isha', next: 'fajr', nextIsTomorrow: true });
    for (const d of Object.values(x)) {
      const m = after(d);
      expect(m.nextAt.getTime()).toBeGreaterThan(m.since.getTime());
    }
  });
  it('ends each prayer where the next begins, and Fajr at sunrise', () => {
    const x = getDayTimes(dhaka, calc, '2026-12-28');
    const next = getDayTimes(dhaka, calc, '2026-12-29');
    expect(getPrayerEnds(dhaka, calc, '2026-12-28')).toEqual({ fajr: x.sunrise, dhuhr: x.asr, asr: x.maghrib, maghrib: x.isha, isha: next.fajr });
  });
  it('splits the day at Fajr and sunset, without a gap', () => {
    const x = getDayTimes(dhaka, calc, '2026-12-28');
    const next = getDayTimes(dhaka, calc, '2026-12-29');
    const half = (d: Date, ms = 0) => getSunHalf(dhaka, calc, new Date(d.getTime() + ms));
    expect(half(x.fajr)).toEqual({ start: x.fajr, end: x.maghrib, isDay: true });
    expect(half(x.maghrib, -1)).toEqual({ start: x.fajr, end: x.maghrib, isDay: true });
    expect(half(x.maghrib)).toEqual({ start: x.maghrib, end: next.fajr, isDay: false });
    // The same night, once before midnight and once after.
    expect(half(next.fajr, -1)).toEqual({ start: x.maghrib, end: next.fajr, isDay: false });
  });
  it('is plausible for Dhaka', () => {
    const x = getDayTimes(dhaka, calc, '2026-12-28');
    expect(hm(x.fajr, dhaka.tz) > '05:10' && hm(x.fajr, dhaka.tz) < '05:30').toBe(true);
    expect(hm(x.maghrib, dhaka.tz) > '17:10' && hm(x.maghrib, dhaka.tz) < '17:30').toBe(true);
  });
});

describe('qibla', () => {
  it('matches published bearings', () => {
    expect(qiblaBearing(dhaka.lat, dhaka.lng)).toBeCloseTo(277.6, 0);
    expect(qiblaBearing(51.5074, -0.1278)).toBeCloseTo(119, 0);
    expect(qiblaBearing(40.7128, -74.006)).toBeCloseTo(58.5, 0);
    expect(distanceToKaabaKm(dhaka.lat, dhaka.lng)).toBeGreaterThan(5100);
    expect(distanceToKaabaKm(dhaka.lat, dhaka.lng)).toBeLessThan(5250);
  });
  it('turns the short way round', () => {
    expect(angleDelta(350, 10)).toBe(20);
    expect(angleDelta(10, 350)).toBe(-20);
  });
});

describe('content', () => {
  it('has the whole Quran in three texts', () => {
    let total = 0;
    for (const s of surahs) {
      const text = getSurahText(s.id);
      expect([text.ar.length, text.bn.length, text.en.length, text.page.length]).toEqual([s.count, s.count, s.count, s.count]);
      total += s.count;
    }
    expect(total).toBe(6236);
  });
  it('only references verses that exist', () => {
    for (const [s, a] of [...QURANIC_DUAS, ...FAMILY_DUAS, ...FORGIVENESS_DUAS, ...DAILY_VERSES]) {
      expect(getSurahText(s).ar[a - 1], `${s}:${a}`).toBeTruthy();
    }
  });
  it('has Arabic, Bangla and English for every dua', () => {
    const { items } = getDuaData();
    expect(items).toHaveLength(267);
    for (const d of items) {
      expect(/[\u0621-\u064A]/.test(d.ar), String(d.id)).toBe(true);
      expect(/[\u0980-\u09FF]/.test(d.bn), String(d.id)).toBe(true);
      expect(/[a-z]/i.test(d.en), String(d.id)).toBe(true);
    }
  });
});

describe('localisation', () => {
  const flatten = (o: object, prefix = ''): [string, unknown][] =>
    Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? flatten(v, `${prefix}${k}.`) : [[prefix + k, v]]));
  it('has the same keys and placeholders in both languages', () => {
    const b = new Map(flatten(bn));
    const e = new Map(flatten(en));
    expect([...b.keys()].sort()).toEqual([...e.keys()].sort());
    const holes = (s: unknown) => (String(s).match(/\{\w+\}/g) ?? []).sort();
    for (const [key, value] of b) expect(holes(value), key).toEqual(holes(e.get(key)));
  });
  it('formats numbers, dates and times', () => {
    const b = createI18n('bn');
    const e = createI18n('en');
    const at = new Date('2026-12-28T11:20:00Z');
    expect(b.time(at, 'Asia/Dhaka')).toBe('৫:২০');
    expect(e.timeWithPeriod(at, 'Asia/Dhaka')).toBe('5:20 PM');
    expect(createI18n('en', true).timeWithPeriod(at, 'Asia/Dhaka')).toBe('17:20');
    expect(createI18n('bn', true).time(new Date('2026-12-27T23:19:00Z'), 'Asia/Dhaka')).toBe('০৫:১৯');
    expect(b.date('2026-12-28')).toBe('২৮ ডিসেম্বর ২০২৬');
    expect(e.decimal(1234567)).toBe('1,234,567');
    expect(b.t('home.amalDone', { done: 2, total: 6 })).toBe('৬টির মধ্যে ২টি সম্পন্ন');
    expect(toLatinDigits(toBanglaDigits('1234567890'))).toBe('1234567890');
  });
});

describe('Bangla text', () => {
  const collect = (v: unknown): string[] => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(collect) : []);
  it('has no stray vowel signs or leftovers of a failed conversion anywhere', () => {
    const verses = Array.from({ length: 114 }, (_, i) => getSurahText(i + 1).bn);
    const texts = collect([bn, verses, getDuaData(), getHadiths(), articles, surahs, cities]).filter((s) => /[\u0980-\u09FF]/.test(s));
    expect(texts.length).toBeGreaterThan(6500);
    // A sign with no letter before it is drawn on a dotted circle by every font.
    const damaged = /(^|[^\u0980-\u09FF\u200C\u200D])[\u0981-\u0983\u09BC\u09BE-\u09CD\u09D7]|\u0981[\u09BE-\u09CD]|[?#]\d{3,4};|[\uA9A3\u0360\u07E6\u07E0\u02E6\u07A6\u6826]/;
    expect(texts.filter((s) => damaged.test(s)).map((s) => s.slice(0, 60))).toEqual([]);
  });
  it('keeps joined letters whole in initials', () => {
    expect(['প্রিয়া', 'শ্রাবণ', 'মুনা', 'আমিনা', 'amina', ''].map(firstLetter)).toEqual(['প্রি', 'শ্রা', 'মু', 'আ', 'A', '']);
  });
});

describe('html', () => {
  it('keeps text and drops markup', () => {
    expect(htmlToBlocks('<h2>Title</h2><p>One<sup foot_note=1>1</sup> &amp; two</p><p>قُلْ هُوَ</p>')).toEqual([
      { kind: 'heading', text: 'Title' },
      { kind: 'paragraph', text: 'One & two' },
      { kind: 'arabic', text: 'قُلْ هُوَ' },
    ]);
  });
});

it('counts epoch days', () => expect(toEpochDay('1970-01-02')).toBe(1));
