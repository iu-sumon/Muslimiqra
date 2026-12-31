import { describe, expect, it } from 'vitest';

import { readRef, type Ref } from '@/components/cards/refs';
import { getSurahMeta } from '@/content';
import { PRESET_GROUPS, PRESET_IDS } from '@/features/habits/presets';
import habitsReducer, { addHabit, addPreset, changeHabit, habitsInitial, MAX_HABITS, removeHabit, setDone, type Habit } from '@/features/habits/slice';
import { afterTap, dayProgress, habitStats, isDue } from '@/features/habits/stats';
import { COURSE_IDS, COURSES, LESSONS } from '@/features/learning/data';
import learningReducer, { finishLesson, learningInitial } from '@/features/learning/slice';
import { findIngredients, INGREDIENTS, TOPIC_IDS, TOPICS } from '@/features/lifestyle/data';
import { findPages } from '@/features/find/search';
import { getI18n } from '@/i18n';
import { parseSlice } from '@/store/schema';
import { prayerInitial } from '@/features/prayer/slice';
import { getCountdown, getPrayerMoment } from '@/features/prayer/utils/times';
import { addDays } from '@/utils/date';

const en = getI18n('en', false);
const bn = getI18n('bn', false);
/** Every reference has to lead to a real verse or hadith, with its Arabic and both translations. */
const checkRef = (ref: Ref, where: string) => {
  if (typeof ref !== 'number') expect(ref[1], where).toBeLessThanOrEqual(getSurahMeta(ref[0]).count);
  for (const i18n of [en, bn]) {
    const { arabic, text } = readRef(ref, i18n);
    expect(arabic.length, where).toBeGreaterThan(2);
    expect(text.length, where).toBeGreaterThan(5);
  }
};
const bangla = /[\u0980-\u09FF]/;

describe('lessons', () => {
  it('rest on real verses and hadith, in both languages', () => {
    for (const { lesson } of LESSONS) {
      for (const ref of [lesson.lead, ...lesson.more]) checkRef(ref, lesson.id);
      expect(new Set([lesson.lead, ...lesson.more].map(String)).size, lesson.id).toBe(1 + lesson.more.length);
      expect(lesson.body.bn.length, lesson.id).toBe(lesson.body.en.length);
      for (const text of [lesson.title.bn, ...lesson.body.bn]) expect(text, lesson.id).toMatch(bangla);
      for (const text of [lesson.title.en, ...lesson.body.en]) expect(text, lesson.id).not.toMatch(bangla);
    }
  });
  it('have their own ids, apart from the names of the courses', () => {
    const ids = LESSONS.map((x) => x.lesson.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(LESSONS).toHaveLength(COURSE_IDS.reduce((n, id) => n + COURSES[id].length, 0));
  });
  it('ask two questions with three different answers each', () => {
    for (const { lesson } of LESSONS) {
      expect(lesson.checks, lesson.id).toHaveLength(2);
      for (const c of lesson.checks)
        for (const lang of ['bn', 'en'] as const) {
          expect(new Set(c.options.map((o) => o[lang])).size, c.ask.en).toBe(3);
          expect(c.ask[lang]).not.toBe('');
        }
    }
  });
  it('are finished once', () => {
    const once = learningReducer(learningInitial, finishLesson('allah'));
    expect(learningReducer(once, finishLesson('allah')).done).toEqual(['allah']);
  });
});

describe('halal lifestyle', () => {
  it('rests on real verses and hadith', () => {
    for (const id of TOPIC_IDS) {
      const { lead, choose, avoid } = TOPICS[id];
      for (const x of [{ ref: lead, bn: 'বাংলা', en: id }, ...choose, ...avoid]) {
        checkRef(x.ref, `${id}: ${x.en}`);
        expect(x.bn).toMatch(bangla);
        expect(x.en).not.toMatch(bangla);
      }
    }
  });
  it('finds an ingredient however its number is written', () => {
    for (const q of ['E471', 'e 471', 'E-471', '471', 'E৪৭১']) expect(findIngredients(q).map((x) => x.id), q).toContain('e471');
    expect(findIngredients('gelatin').map((x) => x.id)).toEqual(['gelatine']);
    expect(findIngredients('জেলাটিন').map((x) => x.id)).toEqual(['gelatine']);
    expect(findIngredients('sugar')).toEqual([]);
    expect(findIngredients(' ')).toHaveLength(INGREDIENTS.length);
  });
  it('is found from the search page in either language', () => {
    expect(findPages('হালাল').some((p) => p.href === '/lifestyle')).toBe(true);
    expect(findPages('Clothing').some((p) => p.href === '/lifestyle/clothing')).toBe(true);
    expect(findPages('Patience').some((p) => p.href === '/learning/lesson/patience')).toBe(true);
    expect(findPages('habit').some((p) => p.href === '/habits')).toBe(true);
  });
});

describe('habits', () => {
  // A Wednesday.
  const today = '2026-12-30';
  const habit = (rest: Partial<Habit> = {}): Habit => ({ id: 'a', preset: null, title: 'A', icon: 'star', days: [0, 1, 2, 3, 4, 5, 6], target: 1, since: addDays(today, -9), remindAt: null, ...rest });
  const logOf = (...ago: number[]) => Object.fromEntries(ago.map((n) => [addDays(today, -n), { a: 1 }]));

  it('lists every suggestion once', () => {
    expect(Object.values(PRESET_GROUPS).flat().sort()).toEqual([...PRESET_IDS].sort());
  });
  it('counts runs without ending them on an unfinished today', () => {
    expect(habitStats(habit(), logOf(1, 2, 3, 5, 6), [], today)).toMatchObject({ current: 3, best: 3, done: 5, total: 9 });
    expect(habitStats(habit(), logOf(0, 1, 2), [], today)).toMatchObject({ current: 3, total: 10 });
    expect(habitStats(habit(), logOf(2, 3), [], today)).toMatchObject({ current: 0, best: 2 });
  });
  it('leaves excused and unplanned days out of a run', () => {
    expect(habitStats(habit(), logOf(1, 3), [addDays(today, -2)], today)).toMatchObject({ current: 2, best: 2 });
    // Done on Monday 28 and Thursday 24 December, not on Monday 21.
    const fast = habit({ days: [1, 4] });
    expect(habitStats(fast, logOf(2, 6), [], today)).toMatchObject({ current: 2, done: 2, total: 3 });
    expect(isDue(fast, today)).toBe(false);
    expect(isDue(habit(), addDays(today, -10))).toBe(false);
  });
  it('counts up to the target, and a further tap clears the day', () => {
    const water = habit({ target: 3 });
    let state = { list: [water], log: {} as Record<string, Record<string, number>> };
    const tap = () => (state = habitsReducer(state, setDone({ id: 'a', day: today, count: afterTap(state.log, water, today) })));
    tap();
    tap();
    expect(dayProgress(state.list, state.log, today).done).toBe(0);
    tap();
    expect(dayProgress(state.list, state.log, today).done).toBe(1);
    tap();
    expect(state.log).toEqual({});
  });
  it('adds a suggestion once, changes it, and deletes it with its history', () => {
    let state = habitsReducer(habitsInitial, addPreset({ preset: 'water', today }));
    state = habitsReducer(state, addPreset({ preset: 'water', today }));
    expect(state.list).toMatchObject([{ id: 'water', target: 8, since: today }]);
    state = habitsReducer(state, changeHabit({ id: 'water', title: 'Tea', icon: 'food', days: [1], target: 2 }));
    expect(state.list[0]).toMatchObject({ title: 'Tea', target: 2, since: today });
    state = habitsReducer(state, setDone({ id: 'water', day: today, count: 1 }));
    expect(habitsReducer(state, removeHabit('water'))).toEqual(habitsInitial);
  });
  it('stops at the limit', () => {
    let state = habitsInitial;
    for (let i = 0; i < MAX_HABITS + 3; i++) state = habitsReducer(state, addHabit({ id: `h${i}`, title: 'x', icon: 'star', days: [1], target: 1, today }));
    expect(state.list).toHaveLength(MAX_HABITS);
  });
  it('keeps the good habits of a damaged save', () => {
    const saved = parseSlice('habits', { list: [habit(), 5, { id: 'b' }, habit({ id: 'c', title: '' }), habit({ id: 'd', days: [] }), habit()], log: { [today]: { a: 1 } } });
    expect(saved).toEqual({ list: [habit()], log: { [today]: { a: 1 } } });
    expect(parseSlice('habits', { list: 'x', log: { bad: 1 } })).toEqual(habitsInitial);
    expect(parseSlice('learning', { done: 4 })).toEqual(learningInitial);
  });
});

describe('the countdown on Home', () => {
  const { location, calculation } = prayerInitial;
  it('goes from the end of one prayer to the next, with one wait for Dhuhr after sunrise', () => {
    const seen: string[] = [];
    let time = new Date('2026-12-30T23:30:00Z');
    for (let i = 0; i < 7; i++) {
      const { prayer, ends, at } = getCountdown(getPrayerMoment(location, calculation, time));
      expect(at.getTime()).toBeGreaterThan(time.getTime());
      seen.push(`${prayer} ${ends ? 'ends' : 'starts'}`);
      // Exactly when one ends, the next countdown begins.
      time = at;
    }
    expect(seen).toEqual(['fajr ends', 'dhuhr starts', 'dhuhr ends', 'asr ends', 'maghrib ends', 'isha ends', 'fajr ends']);
  });
  it('counts to the same end of Isha before and after midnight', () => {
    const at = (iso: string) => getCountdown(getPrayerMoment(location, calculation, new Date(iso)));
    expect(at('2026-12-31T20:00:00Z')).toEqual(at('2026-12-31T15:00:00Z'));
  });
});
