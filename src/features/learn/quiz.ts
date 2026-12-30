import type { Language } from '@/features/settings/slice';

import { LETTERS, QUIZ } from './data/kids';

export interface Question {
  ask: string;
  options: { label: string; arabic: boolean }[];
  answer: number;
  source?: string;
}

export const ROUND_LENGTH = 8;

export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j] as T, list[i] as T];
  }
  return list;
}

/** The first option of each set is the right one until it is shuffled. */
function build(ask: string, labels: string[], arabic: boolean, source?: string, random?: () => number): Question {
  const order = shuffle(labels.map((_, i) => i), random);
  return { ask, options: order.map((i) => ({ label: labels[i] ?? '', arabic })), answer: order.indexOf(0), source };
}

export const makeQuiz = (lang: Language, random?: () => number): Question[] =>
  shuffle(QUIZ, random)
    .slice(0, ROUND_LENGTH)
    .map((q) => build(q.ask[lang], q.options.map((o) => o[lang]), false, q.source?.[lang], random));

export const makeLetterGame = (lang: Language, random?: () => number): Question[] =>
  shuffle(LETTERS, random)
    .slice(0, ROUND_LENGTH)
    .map((right) => {
      const others = shuffle(LETTERS.filter((l) => l !== right), random).slice(0, 3);
      return build(right.name[lang], [right, ...others].map((l) => l.ar), true, undefined, random);
    });
