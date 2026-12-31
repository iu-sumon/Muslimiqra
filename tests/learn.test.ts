/* eslint-disable import/first -- the mocks have to run before the modules that use them */
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-native', () => ({ AppState: { addEventListener: () => undefined }, Platform: { OS: 'android' } }));
vi.mock('@/services/storage', () => ({ storage: { get: () => Promise.resolve(null), set: () => undefined, remove: () => undefined } }));

import { configureStore } from '@reduxjs/toolkit';

import { getHadiths, getSurahMeta, getSurahText, surahs } from '@/content';
import { getByKey } from '@/features/dua/data';
import { KALIMAS } from '@/features/learn/data/kalimas';
import { KIDS_DUAS, letterForms, LETTERS, MANNERS, QUIZ, SHORT_SURAHS } from '@/features/learn/data/kids';
import { HAJJ, IHRAM_LIMITS, PREPARE, UMRAH } from '@/features/learn/data/rites';
import { findNames, NAMES } from '@/features/learn/names';
import { makeLetterGame, makeQuiz, ROUND_LENGTH } from '@/features/learn/quiz';
import { changeRounds, clearRites, resetRounds, toggleName, toggleRite } from '@/features/learn/slice';
import { createBackup, readBackup } from '@/store/persist';
import { rootReducer } from '@/store/rootReducer';
import { parseSlice } from '@/store/schema';

const make = () => configureStore({ reducer: rootReducer });
const bare = (text: string) => text.normalize('NFC').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627').replace(/\u0649/g, '\u064A').replace(/\s+/g, '');

describe('names of Allah', () => {
  it('has 99 different names, all filled in', () => {
    expect(NAMES.map((n) => n.id)).toEqual(Array.from({ length: 99 }, (_, i) => i + 1));
    for (const key of ['ar', 'bn', 'en'] as const) expect(new Set(NAMES.map((n) => n[key])).size, key).toBe(99);
    expect(NAMES.every((n) => n.meaningBn && n.meaningEn)).toBe(true);
  });
  it('includes the names in 59:22-24', () => {
    // The Quran spelling writes some long vowels as a small mark instead of a full alif.
    const noAlif = (text: string) => bare(text).replace(/\u0627/g, '');
    const verses = noAlif([21, 22, 23].map((i) => getSurahText(59).ar[i]).join(' '));
    for (const id of [4, 5, 6, 7, 8, 9, 10, 11]) expect(verses).toContain(noAlif(NAMES[id - 1]!.ar));
  });
  it('is searchable in Arabic, Bangla and English', () => {
    expect(findNames('রাহমান').map((n) => n.id)).toContain(2);
    expect(findNames('rahman').map((n) => n.id)).toContain(2);
    expect(findNames('الرحمن').map((n) => n.id)).toContain(2);
    expect(findNames('')).toHaveLength(99);
  });
});

describe('learning content', () => {
  it('only points at duas, verses and hadith that exist', () => {
    const rites = [...UMRAH, ...HAJJ];
    const keys = [...rites.flatMap((r) => r.duas ?? []), ...KIDS_DUAS.map((d) => d.key), ...KALIMAS.flatMap((k) => k.related ?? [])];
    for (const key of keys) expect(getByKey(key)?.ar, key).toBeTruthy();
    for (const { verse } of rites) if (verse) expect(verse[1]).toBeLessThanOrEqual(getSurahMeta(verse[0]).count);
    for (const m of MANNERS) expect(getHadiths().some((h) => h.id === m.hadith)).toBe(true);
    for (const id of SHORT_SURAHS) expect(getSurahMeta(id).count).toBeLessThanOrEqual(7);
    const ids = [...rites, ...PREPARE].map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('shows no leftover web tags in the hadith', () => {
    expect(getHadiths().filter((h) => /<[^>]*>/.test(h.ar + h.bn + h.en)).map((h) => h.id)).toEqual([]);
  });
  it('has the second kalima exactly as the hadith dua words it', () => {
    expect(bare(getByKey('h:13')!.ar)).toContain(bare(KALIMAS[1]!.ar));
  });
  it('covers the 28 letters and joins only those that join', () => {
    expect(LETTERS.map((l) => l.ar).join('')).toBe('ابتثجحخدذرزسشصضطظعغفقكلمنهوي');
    for (const l of LETTERS) expect(bare(l.word)[0], l.word).toBe(l.ar);
    expect(LETTERS.filter((l) => letterForms(l.ar).length === 2).map((l) => l.ar).join('')).toBe('ادذرزو');
    for (const lang of ['bn', 'en'] as const) expect(new Set(LETTERS.map((l) => l.name[lang])).size).toBe(28);
  });
  it('agrees with the Quran data in its quiz', () => {
    const right = (ask: string) => QUIZ.find((q) => q.ask.en === ask)!.options[0]!.en;
    expect(right('How many surahs are in the Quran?')).toBe(String(surahs.length));
    expect(right('Which surah is the longest?')).toBe([...surahs].sort((a, b) => b.count - a.count)[0]!.en);
    expect(right('What is the first surah of the Quran?')).toBe(getSurahMeta(1).en);
  });
  it('has no damaged Bangla', () => {
    const collect = (v: unknown): string[] => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(collect) : []);
    const damaged = /(^|[^\u0980-\u09FF\u200C\u200D])[\u0981-\u0983\u09BC\u09BE-\u09CD\u09D7]|\u0981[\u09BE-\u09CD]/;
    expect(collect([NAMES, KALIMAS, UMRAH, HAJJ, PREPARE, IHRAM_LIMITS, LETTERS, KIDS_DUAS, MANNERS, QUIZ]).filter((s) => damaged.test(s))).toEqual([]);
  });
});

describe('games', () => {
  it('always marks the right option as the answer', () => {
    for (let i = 0; i < 200; i++) {
      const quiz = makeQuiz('en');
      expect(quiz).toHaveLength(ROUND_LENGTH);
      for (const q of quiz) {
        expect(q.options[q.answer]!.label).toBe(QUIZ.find((x) => x.ask.en === q.ask)!.options[0]!.en);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(q.options.length);
      }
      for (const q of makeLetterGame('bn')) {
        expect(q.options[q.answer]!.label).toBe(LETTERS.find((l) => l.name.bn === q.ask)!.ar);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(4);
      }
    }
  });
});

describe('learning progress', () => {
  it('counts rounds from 0 to 7 and clears one list at a time', () => {
    const s = make();
    s.dispatch(changeRounds({ kind: 'sai', by: -1 }));
    for (let i = 0; i < 9; i++) s.dispatch(changeRounds({ kind: 'tawaf', by: 1 }));
    expect(s.getState().learn.rounds).toEqual({ tawaf: 7, sai: 0 });
    s.dispatch(resetRounds('tawaf'));
    expect(s.getState().learn.rounds.tawaf).toBe(0);
    s.dispatch(toggleRite('umrah.tawaf'));
    s.dispatch(toggleRite('hajj.mina'));
    s.dispatch(clearRites('umrah.'));
    expect(s.getState().learn.rites).toEqual(['hajj.mina']);
  });
  it('is saved in backups and survives damage', () => {
    const s = make();
    s.dispatch(toggleName(5));
    expect(readBackup(createBackup(s.getState()))?.learn).toEqual(s.getState().learn);
    expect(parseSlice('learn', { names: 'x', stars: -4, rounds: { tawaf: 99, sai: 3 } })).toEqual({ kalimas: [], trip: null, packing: [], names: [], letters: [], stars: 0, rites: [], rounds: { tawaf: 0, sai: 3 } });
  });
});
