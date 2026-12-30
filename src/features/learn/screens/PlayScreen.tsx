import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import { AppText, ArabicText, Card, goBack, PrimaryButton, ProgressBar, Screen } from '@/components/common';
import { Check, Close, Star } from '@/components/common/icons';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n } from '@/i18n';
import { useAppDispatch } from '@/store/hooks';
import { palette, radius, spacing, useTheme } from '@/theme';

import { makeLetterGame, makeQuiz } from '../quiz';
import { addStars } from '../slice';

export function PlayScreen() {
  const { game } = useLocalSearchParams<{ game?: string }>();
  const { t } = useI18n();
  const [round, setRound] = useState(0);
  const letters = game === 'letters';
  return (
    <Screen title={t(letters ? 'kids.letterGame' : 'kids.quiz')} subtitle={t(letters ? 'kids.letterGameBody' : 'kids.quizBody')}>
      <Round key={round} letters={letters} onAgain={() => setRound(round + 1)} />
    </Screen>
  );
}

function Round({ letters, onAgain }: { letters: boolean; onAgain: () => void }) {
  const { t, lang, num } = useI18n();
  const { colors } = useTheme();
  const haptics = useHaptics();
  const dispatch = useAppDispatch();
  const [questions] = useState(() => (letters ? makeLetterGame(lang) : makeQuiz(lang)));
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const question = questions[index];

  if (!question) {
    return (
      <Card style={styles.end}>
        <View style={styles.row} accessible accessibilityLabel={t('kids.score', { n: score, total: questions.length })}>
          {questions.map((q, i) => (
            <Star key={q.ask} size={28} color={i < score ? palette.gold : colors.track} fill={i < score ? palette.gold : colors.track} />
          ))}
        </View>
        <AppText variant="h1" align="center">
          {t(score === questions.length ? 'kids.perfect' : score > questions.length / 2 ? 'kids.great' : 'kids.goodTry')}
        </AppText>
        <AppText color="textSecondary" align="center">
          {t('kids.score', { n: score, total: questions.length })}
        </AppText>
        <PrimaryButton label={t('kids.playAgain')} onPress={onAgain} style={styles.stretch} />
        <PrimaryButton kind="soft" label={t('common.done')} onPress={goBack} style={styles.stretch} />
      </Card>
    );
  }

  const choose = (option: number) => {
    if (chosen !== null) return;
    setChosen(option);
    if (option !== question.answer) return haptics.tap();
    haptics.success();
    setScore(score + 1);
    dispatch(addStars(1));
  };

  return (
    <>
      <ProgressBar value={(index + 1) / questions.length} height={12} />
      <Card style={styles.ask}>
        <AppText variant="caption" color="textSecondary" align="center">
          {letters ? t('kids.findLetter') : num(`${index + 1}/${questions.length}`)}
        </AppText>
        <AppText variant="h1" align="center" accessibilityRole="header">
          {question.ask}
        </AppText>
      </Card>
      <View style={styles.options}>
        {question.options.map((o, i) => {
          const right = chosen !== null && i === question.answer;
          const wrong = chosen === i && i !== question.answer;
          return (
            <Pressable
              key={o.label}
              accessibilityRole="button"
              accessibilityState={{ selected: chosen === i, disabled: chosen !== null }}
              accessibilityLabel={`${o.label}${right ? `, ${t('kids.right')}` : wrong ? `, ${t('kids.wrong')}` : ''}`}
              onPress={() => choose(i)}
              style={({ pressed }) => [
                styles.option,
                o.arabic ? styles.letter : styles.full,
                { backgroundColor: right ? colors.accent : wrong ? colors.dangerSoft : colors.surface, opacity: pressed && chosen === null ? 0.7 : 1 },
              ]}
            >
              {o.arabic ? (
                <ArabicText size={44} align="center" color={right ? 'onAccent' : 'text'}>
                  {o.label}
                </ArabicText>
              ) : (
                <AppText variant="title" color={right ? 'onAccent' : 'text'} style={styles.flex}>
                  {o.label}
                </AppText>
              )}
              {right ? <Check size={22} color={colors.onAccent} strokeWidth={3} /> : wrong ? <Close size={22} color={colors.danger} strokeWidth={3} /> : null}
            </Pressable>
          );
        })}
      </View>
      {chosen !== null ? (
        <>
          <AppText variant="title" align="center" accessibilityLiveRegion="polite">
            {t(chosen === question.answer ? 'kids.rightBody' : 'kids.wrongBody')}
          </AppText>
          {question.source ? (
            <AppText variant="caption" color="textSecondary" align="center">
              {t('common.source')}: {question.source}
            </AppText>
          ) : null}
          <PrimaryButton
            label={t('kids.next')}
            onPress={() => {
              setChosen(null);
              setIndex(index + 1);
            }}
          />
        </>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  stretch: { alignSelf: 'stretch' },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.xs },
  end: { alignItems: 'center', gap: spacing.lg, paddingVertical: spacing.xxl },
  ask: { minHeight: 150, justifyContent: 'center', gap: spacing.sm },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  option: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, borderRadius: radius.lg, minHeight: 64, paddingHorizontal: spacing.xl },
  letter: { flexGrow: 1, flexBasis: '45%', paddingBottom: spacing.xl },
  full: { width: '100%' },
});
