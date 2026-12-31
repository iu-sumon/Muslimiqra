import { dayTotal } from '@/features/tasbih/stats';
import { dayProgress } from '@/features/habits/stats';
import type { RootState } from '@/store/rootReducer';
import { addDays, type DateKey } from '@/utils/date';

import { lastDays } from './stats';

export const REPORT_KEYS = ['prayers', 'jamaat', 'dhikr', 'amal', 'pages', 'habits'] as const;
export type ReportKey = (typeof REPORT_KEYS)[number];

type Tracked = Pick<RootState, 'prayer' | 'tasbih' | 'amal' | 'khatm' | 'habits'>;

/** Totals of the last seven days beside those of the seven before. */
export function weeklyReport(state: Tracked, today: DateKey) {
  const totals = (end: DateKey): Record<ReportKey, number> => {
    const days = lastDays(end, 7);
    const sum = (of: (d: DateKey) => number) => days.reduce((n, d) => n + of(d), 0);
    return {
      prayers: sum((d) => state.prayer.log[d]?.length ?? 0),
      jamaat: sum((d) => state.prayer.jamaat[d]?.length ?? 0),
      dhikr: sum((d) => dayTotal(state.tasbih.history, d)),
      amal: sum((d) => state.amal.log[d]?.length ?? 0),
      pages: sum((d) => state.khatm.log[d] ?? 0),
      habits: sum((d) => dayProgress(state.habits.list, state.habits.log, d).done),
    };
  };
  const now = totals(today);
  const before = totals(addDays(today, -7));
  return REPORT_KEYS.map((key) => ({ key, now: now[key], before: before[key] }));
}
