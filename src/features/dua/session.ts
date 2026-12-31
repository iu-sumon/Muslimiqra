import type { DuaEntry } from './data';

export interface SessionStep {
  index: number;
  count: number;
}

/** One more recitation. After the last one the next dua comes up. */
export function advance(step: SessionStep, entries: Pick<DuaEntry, 'repeat'>[]): SessionStep {
  const repeat = entries[step.index]?.repeat ?? 1;
  return step.count + 1 >= repeat ? { index: step.index + 1, count: 0 } : { ...step, count: step.count + 1 };
}
