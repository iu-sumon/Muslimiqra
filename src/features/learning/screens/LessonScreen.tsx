import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { RefCard, RefList } from '@/components/cards/References';
import { AppText, Card, EmptyState, PrimaryButton, Screen, SectionHeader } from '@/components/common';
import { BadgeCheck, Check, Close, GraduationCap } from '@/components/common/icons';
import { shuffle } from '@/features/learn/quiz';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';

import { findLesson, LESSONS, type Check as Question, type Lesson } from '../data';
import { finishLesson } from '../slice';

export function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, pick } = useI18n();
  const at = findLesson(id);
  const item = LESSONS[at];
  if (!item) {
    return (
      <Screen title={t('learning.title')}>
        <EmptyState icon={GraduationCap} title={t('common.crashTitle')} body={t('learning.short')} />
      </Screen>
    );
  }
  const { lesson, course } = item;
  const { link } = lesson;
  return (
    <Screen title={pick(lesson.title)} subtitle={t(`learning.${course}`)}>
      {pick(lesson.body).map((text) => (
        <AppText key={text} selectable style={styles.paragraph}>
          {text}
        </AppText>
      ))}
      <RefCard value={lesson.lead} />
      {lesson.more.length ? (
        <>
          <SectionHeader title={t('learning.readMore')} />
          <RefList refs={lesson.more} />
        </>
      ) : null}
      {link ? <PrimaryButton kind="soft" label={t('learning.openPage', { name: t(link.label) })} onPress={() => router.push(link.href)} /> : null}
      <Questions key={lesson.id} lesson={lesson} next={LESSONS[at + 1]?.lesson} onAll={() => router.dismissTo(`/learning/${course}`)} />
      <AppText variant="caption" color="textSecondary">
        {t('learning.note')}
      </AppText>
    </Screen>
  );
}

function Questions({ lesson, next, onAll }: { lesson: Lesson; next?: Lesson; onAll: () => void }) {
  const { t, pick } = useI18n();
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const finished = useAppSelector((s) => s.learning.done.includes(lesson.id));
  const [answered, setAnswered] = useState(0);
  return (
    <>
      <View>
        <SectionHeader title={t('learning.check')} />
        {finished ? null : (
          <AppText variant="caption" color="textSecondary">
            {t('learning.checkBody')}
          </AppText>
        )}
      </View>
      {lesson.checks.map((check) => (
        <QuestionCard
          key={check.ask.en}
          check={check}
          onAnswer={() => {
            if (answered + 1 === lesson.checks.length) dispatch(finishLesson(lesson.id));
            setAnswered(answered + 1);
          }}
        />
      ))}
      {finished ? (
        <Card style={styles.end}>
          <BadgeCheck size={36} color={colors.accentText} />
          <AppText variant="h2" align="center" accessibilityLiveRegion="polite">
            {t('learning.complete')}
          </AppText>
          {next ? (
            <>
              <AppText color="textSecondary" align="center">
                {pick(next.title)}
              </AppText>
              <PrimaryButton label={t('learning.nextLesson')} onPress={() => router.replace(`/learning/lesson/${next.id}`)} style={styles.stretch} />
            </>
          ) : null}
          <PrimaryButton kind="soft" label={t('learning.toCourse')} onPress={onAll} style={styles.stretch} />
        </Card>
      ) : null}
    </>
  );
}

function QuestionCard({ check, onAnswer }: { check: Question; onAnswer: () => void }) {
  const { t, pick } = useI18n();
  const { colors } = useTheme();
  const haptics = useHaptics();
  const [order] = useState(() => shuffle(check.options.map((_, i) => i)));
  const [chosen, setChosen] = useState<number | null>(null);
  return (
    <Card style={styles.question}>
      <AppText variant="title">{pick(check.ask)}</AppText>
      {order.map((i) => {
        const option = check.options[i]!;
        const right = chosen !== null && i === 0;
        const wrong = chosen === i && i !== 0;
        return (
          <Pressable
            key={i}
            accessibilityRole="button"
            accessibilityState={{ selected: chosen === i, disabled: chosen !== null }}
            disabled={chosen !== null}
            onPress={() => {
              setChosen(i);
              if (i === 0) haptics.success();
              else haptics.tap();
              onAnswer();
            }}
            style={({ pressed }) => [styles.option, { backgroundColor: right ? colors.accent : wrong ? colors.dangerSoft : colors.elevated, opacity: pressed ? 0.7 : 1 }]}
          >
            <AppText style={[styles.flex, { color: right ? colors.onAccent : colors.text }]}>{pick(option)}</AppText>
            {right ? <Check size={20} strokeWidth={3} color={colors.onAccent} /> : wrong ? <Close size={20} strokeWidth={3} color={colors.danger} /> : null}
          </Pressable>
        );
      })}
      {chosen !== null ? (
        <AppText variant="label" color={chosen === 0 ? 'accentText' : 'textSecondary'} accessibilityLiveRegion="polite">
          {t(chosen === 0 ? 'learning.right' : 'learning.wrong')}
        </AppText>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  stretch: { alignSelf: 'stretch' },
  paragraph: { fontSize: 16, lineHeight: 29 },
  question: { gap: spacing.sm },
  option: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 52, borderRadius: radius.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  end: { alignItems: 'center', gap: spacing.md },
});
