import { lastDays } from '@/features/insights/stats';
import type { DateKey } from '@/utils/date';

import type { TasbihState } from './slice';

type History = TasbihState['history'];

export const dayTotal = (history: History, day: DateKey) => Object.values(history[day] ?? {}).reduce((a, b) => a + b, 0);

export function tasbihStats(history: History, today: DateKey) {
  const totals = Object.keys(history).map((day) => ({ day, count: dayTotal(history, day) }));
  return {
    week: lastDays(today, 7).map((day) => ({ day, count: dayTotal(history, day) })),
    total: totals.reduce((sum, d) => sum + d.count, 0),
    best: totals.reduce((best, d) => Math.max(best, d.count), 0),
  };
}
