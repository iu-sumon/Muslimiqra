import { addDays, type DateKey } from '@/utils/date';

import { QAZA_IDS, type QazaState } from './slice';

const YEAR_DAYS = 365;
const MONTH_DAYS = 30;

export interface MissedSpan {
  years: number;
  months: number;
  /** Days in each month on which prayer was not required. */
  excused: number;
}

/** A rough number of days. Nobody knows the exact figure, so the person can correct it afterwards. */
export function missedDays({ years, months, excused }: MissedSpan): number {
  const days = years * YEAR_DAYS + months * MONTH_DAYS;
  return Math.max(0, days - excused * (years * 12 + months));
}

/** With `perDay` qaza of every prayer each day, the longest list decides when all are done. */
export function finishDate(remaining: QazaState['remaining'], perDay: number, today: DateKey): { days: number; date: DateKey } | null {
  const longest = Math.max(...QAZA_IDS.filter((id) => id !== 'fast').map((id) => remaining[id]));
  if (!longest) return null;
  const days = Math.ceil(longest / Math.max(1, perDay));
  return { days, date: addDays(today, days - 1) };
}
