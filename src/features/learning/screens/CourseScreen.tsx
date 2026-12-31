import { StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { AppText, Card, Checkbox, EmptyState, ListRow, Screen } from '@/components/common';
import { GraduationCap } from '@/components/common/icons';
import { useI18n } from '@/i18n';
import { useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';

import { COURSES, type CourseId } from '../data';

export function CourseScreen() {
  const { course } = useLocalSearchParams<{ course: string }>();
  const { t, pick } = useI18n();
  const done = useAppSelector((s) => s.learning.done);
  if (!Object.hasOwn(COURSES, course)) {
    return (
      <Screen title={t('learning.title')}>
        <EmptyState icon={GraduationCap} title={t('common.crashTitle')} body={t('learning.short')} />
      </Screen>
    );
  }
  const id = course as CourseId;
  const lessons = COURSES[id];
  return (
    <Screen title={t(`learning.${id}`)} subtitle={t('learning.courseProgress', { done: lessons.filter((l) => done.includes(l.id)).length, total: lessons.length })}>
      <Card style={styles.list}>
        {lessons.map((lesson, i) => {
          const finished = done.includes(lesson.id);
          return (
            <ListRow
              key={lesson.id}
              title={pick(lesson.title)}
              subtitle={`${t('learning.lesson', { n: i + 1 })}${finished ? ` · ${t('learning.finished')}` : ''}`}
              right={<Checkbox checked={finished} />}
              onPress={() => router.push(`/learning/lesson/${lesson.id}`)}
              last={i === lessons.length - 1}
            />
          );
        })}
      </Card>
      <AppText variant="caption" color="textSecondary">
        {t('learning.note')}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({ list: { paddingVertical: spacing.xs } });
