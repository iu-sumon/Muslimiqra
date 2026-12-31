import { useState } from 'react';

import { AppText, Screen } from '@/components/common';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

import { QuizRun } from '../components/QuizRun';
import { makeReview, REVIEW_LENGTH } from '../review';
import { recordReview } from '../slice';

/** Ten mixed questions, so earlier lessons are not forgotten. */
export function ReviewScreen() {
  const { t } = useI18n();
  const [round, setRound] = useState(0);
  const done = useAppSelector((s) => s.learning.done);
  return (
    <Screen title={t('track.review')} subtitle={t(done.length ? 'track.reviewBody' : 'track.reviewStart', { n: REVIEW_LENGTH })}>
      <Round key={round} done={done} onAgain={() => setRound(round + 1)} />
      <AppText variant="caption" color="textSecondary">
        {t('learning.note')}
      </AppText>
    </Screen>
  );
}

function Round({ done, onAgain }: { done: string[]; onAgain: () => void }) {
  const dispatch = useAppDispatch();
  const [items] = useState(() => makeReview(done).map((check) => ({ check })));
  return <QuizRun items={items} onAgain={onAgain} onFinish={(percent) => dispatch(recordReview(percent))} />;
}
