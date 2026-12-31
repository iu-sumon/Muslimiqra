import type { QuizItem } from '@/features/learning/components/QuizRun';
import { createI18n } from '@/i18n';

import { NAMES, type NameOfAllah } from './names';
import { shuffle } from './quiz';

export const NAMES_QUIZ_LENGTH = 10;
const OPTIONS = 4;

const texts = { bn: createI18n('bn'), en: createI18n('en') };
const meaning = (n: NameOfAllah) => ({ bn: n.meaningBn, en: n.meaningEn });

/** Asks for the meaning of a name. Names that share a meaning in either language are never offered together. */
export function makeNamesQuiz(random?: () => number): QuizItem[] {
  return shuffle(NAMES, random)
    .slice(0, NAMES_QUIZ_LENGTH)
    .map((name) => {
      const options = [name];
      for (const other of shuffle(NAMES, random)) {
        if (options.length === OPTIONS) break;
        if (options.every((o) => o.meaningBn !== other.meaningBn && o.meaningEn !== other.meaningEn)) options.push(other);
      }
      return {
        arabic: name.ar,
        check: { ask: { bn: texts.bn.t('track.namesAsk', { name: name.bn }), en: texts.en.t('track.namesAsk', { name: name.en }) }, options: options.map(meaning) },
      };
    });
}
