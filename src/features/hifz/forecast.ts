import { addDays, type DateKey } from '@/utils/date';

import type { Passage } from './slice';

/** From this step on, reviews are a month or more apart. */
const STRONG_LEVEL = 4;

/** How many passages come up on each of the next seven days. Overdue ones wait for today. */
export function reviewForecast(passages: Passage[], today: DateKey) {
  return Array.from({ length: 7 }, (_, i) => {
    const day = addDays(today, i);
    return { day, count: passages.filter((p) => (i === 0 ? p.due <= day : p.due === day)).length };
  });
}

export function hifzTotals(passages: Passage[]) {
  // Passages can overlap, and a verse counts once.
  const verses = new Set(passages.flatMap((p) => Array.from({ length: p.to - p.from + 1 }, (_, i) => `${p.surah}:${p.from + i}`)));
  return { verses: verses.size, strong: passages.filter((p) => p.level >= STRONG_LEVEL).length };
}
