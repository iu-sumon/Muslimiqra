import { useState } from 'react';

import { Screen } from '@/components/common';
import { QuizRun } from '@/features/learning/components/QuizRun';
import { useI18n } from '@/i18n';

import { makeNamesQuiz } from '../namesQuiz';

export function NamesQuizScreen() {
  const { t } = useI18n();
  const [round, setRound] = useState(0);
  return (
    <Screen title={t('track.namesQuiz')} subtitle={t('names.title')}>
      <Round key={round} onAgain={() => setRound(round + 1)} />
    </Screen>
  );
}

function Round({ onAgain }: { onAgain: () => void }) {
  const [items] = useState(() => makeNamesQuiz());
  return <QuizRun items={items} onAgain={onAgain} />;
}
