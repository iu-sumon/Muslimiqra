import { shuffle } from '@/features/learn/quiz';

import { LESSONS, type Check } from './data';

export const REVIEW_LENGTH = 10;

/** Questions from finished lessons, mixed. Before any lesson is finished, all lessons are used. */
export function makeReview(done: readonly string[], random?: () => number): Check[] {
  const finished = LESSONS.filter((x) => done.includes(x.lesson.id));
  const checks = (finished.length ? finished : LESSONS).flatMap((x) => x.lesson.checks);
  return shuffle(checks, random).slice(0, REVIEW_LENGTH);
}
