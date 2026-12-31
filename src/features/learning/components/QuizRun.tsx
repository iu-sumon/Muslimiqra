import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { AppText, Card, goBack, PrimaryButton, ProgressBar } from '@/components/common';
import { BadgeCheck } from '@/components/common/icons';
import { useI18n } from '@/i18n';
import { spacing, useTheme } from '@/theme';

import type { Check } from '../data';
import { QuestionCard } from './QuestionCard';

export interface QuizItem {
  check: Check;
  arabic?: string;
}

/** Questions one after another, with the result at the end. */
export function QuizRun({ items, onFinish, onAgain }: { items: QuizItem[]; onFinish?: (percent: number) => void; onAgain: () => void }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const [index, setIndex] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const item = items[index];
  const total = items.length;
  if (!item) {
    return (
      <Card style={styles.end}>
        <BadgeCheck size={44} color={colors.accentText} />
        <AppText variant="h1" align="center" accessibilityLiveRegion="polite">
          {t('track.quizScore', { n: score, total })}
        </AppText>
        <AppText color="textSecondary" align="center">
          {t(score >= total * 0.8 ? 'track.quizGreat' : 'track.quizGood')}
        </AppText>
        <PrimaryButton label={t('track.setAgain')} onPress={onAgain} style={styles.stretch} />
        <PrimaryButton kind="soft" label={t('common.done')} onPress={goBack} style={styles.stretch} />
      </Card>
    );
  }
  const last = index === total - 1;
  return (
    <>
      <ProgressBar value={(index + Number(answered)) / total} />
      <AppText variant="caption" color="textSecondary">
        {t('track.quizPlace', { n: index + 1, total })}
      </AppText>
      <QuestionCard
        key={index}
        check={item.check}
        arabic={item.arabic}
        onAnswer={(right) => {
          setAnswered(true);
          if (right) setScore(score + 1);
        }}
      />
      {answered ? (
        <PrimaryButton
          label={t(last ? 'track.quizResult' : 'track.quizNext')}
          onPress={() => {
            if (last) onFinish?.(Math.round((score / total) * 100));
            setAnswered(false);
            setIndex(index + 1);
          }}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  end: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xxl },
  stretch: { alignSelf: 'stretch' },
});
