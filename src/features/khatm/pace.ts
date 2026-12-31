import { lastDays } from '@/features/insights/stats';
import { addDays, toEpochDay, type DateKey } from '@/utils/date';

import { TOTAL_PAGES } from './plan';
import type { KhatmState } from './slice';

const WINDOW = 7;

export interface Pace {
  /** Pages a day over the last week, or since the plan began. */
  average: number;
  /** The day the reader finishes at this pace. Null before anything is read. */
  finish: DateKey | null;
  /** Days ahead of the plan. Negative when behind. */
  ahead: number;
}

export function readingPace({ start, end, page, log }: Pick<KhatmState, 'start' | 'end' | 'page' | 'log'>, today: DateKey): Pace {
  const days = lastDays(today, WINDOW).filter((d) => !start || d >= start);
  // Today is still under way, so it counts only once something has been read.
  const counted = days.filter((d) => d !== today || log[d] || days.length === 1);
  const read = counted.reduce((sum, d) => sum + (log[d] ?? 0), 0);
  const average = counted.length ? read / counted.length : 0;
  if (!average) return { average: 0, finish: null, ahead: 0 };
  const finish = addDays(today, Math.ceil((TOTAL_PAGES - page) / average));
  return { average, finish, ahead: end ? toEpochDay(end) - toEpochDay(finish) : 0 };
}
