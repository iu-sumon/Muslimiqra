import { getSurahText, quranNav, type VerseRef } from '@/content';
import { addDays, toEpochDay, type DateKey } from '@/utils/date';

import type { KhatmState } from './slice';

export const TOTAL_PAGES = quranNav.page.length;

const isAfter = (a: VerseRef, b: VerseRef) => a[0] > b[0] || (a[0] === b[0] && a[1] > b[1]);

export const pageOf = ([surah, ayah]: VerseRef): number => getSurahText(surah).page[ayah - 1] ?? 1;
export const pageStart = (page: number): VerseRef => quranNav.page[page - 1] ?? [1, 1];

let juzPages: number[] | undefined;
/** The page each juz begins on. */
export const getJuzPages = () =>
  (juzPages ??= quranNav.juz.map((start) => {
    const next = quranNav.page.findIndex((p) => isAfter(p, start));
    return next < 0 ? TOTAL_PAGES : next;
  }));

export interface Share {
  /** Pages still to read today. Zero once today's share is done. */
  left: number;
  from: number;
  to: number;
  daysLeft: number;
  late: boolean;
}

/** Spreads what is left evenly over the remaining days, so a missed day never piles up on the next one. */
export function todaysShare({ end, page, log }: Pick<KhatmState, 'end' | 'page' | 'log'>, today: DateKey): Share {
  const span = end ? toEpochDay(end) - toEpochDay(today) + 1 : 1;
  const daysLeft = Math.max(1, span);
  const read = log[today] ?? 0;
  const unread = TOTAL_PAGES - page;
  const left = Math.min(unread, Math.max(0, Math.ceil((unread + read) / daysLeft) - read));
  return { left, from: Math.min(TOTAL_PAGES, page + 1), to: page + left, daysLeft, late: span < 1 };
}

export const endAfter = (today: DateKey, days: number) => addDays(today, days - 1);
export const pagesPerDay = (page: number, days: number) => Math.ceil((TOTAL_PAGES - page) / days);
