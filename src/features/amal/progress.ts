import type { DateKey } from '@/utils/date';

import { AMAL_IDS, type AmalId, type AmalState } from './slice';

/** Ready-made targets to choose from. Any other number can be typed. */
export const TARGET_CHOICES: Record<AmalId, readonly number[]> = {
  morning: [3, 5, 10, 15, 24],
  evening: [3, 5, 10, 15, 24],
  quran: [1, 2, 5, 10, 20],
  durood: [10, 33, 100, 300, 1000],
  istighfar: [33, 70, 100, 300, 1000],
  dua: [1, 3, 5, 10],
};

/** What each is counted in. */
export const UNITS = { morning: 'duas', evening: 'duas', quran: 'pages', durood: 'times', istighfar: 'times', dua: 'duas' } as const satisfies Record<AmalId, string>;

export interface AmalProgress {
  id: AmalId;
  count: number;
  target: number;
  done: boolean;
  /** 0 to 1. Ticked by hand counts as all of it. */
  part: number;
  /** Completed by counting, so a tick alone cannot undo it. */
  reached: boolean;
}

export function amalProgress(state: AmalState, day: DateKey): AmalProgress[] {
  return AMAL_IDS.map((id) => {
    const count = state.counts[day]?.[id] ?? 0;
    const target = state.targets[id];
    const done = !!state.log[day]?.includes(id);
    return { id, count, target, done, part: done ? 1 : Math.min(1, count / target), reached: done && count >= target };
  });
}

/** The next ready-made target up or down. Stays where it is at either end. */
export function stepTarget(id: AmalId, target: number, by: 1 | -1): number {
  const choices = TARGET_CHOICES[id];
  return (by > 0 ? choices.find((c) => c > target) : choices.findLast((c) => c < target)) ?? target;
}
