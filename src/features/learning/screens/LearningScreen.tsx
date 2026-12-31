import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { ProgressCard } from '@/components/cards/ProgressCard';
import { AppText, Card, ListRow, PrimaryButton, ProgressBar, Screen } from '@/components/common';
import { Book, Brain, ChevronRight, Hands, Heart, Star, Sun, type LucideIcon } from '@/components/common/icons';
import { useI18n } from '@/i18n';
import { useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';

import { COURSE_IDS, COURSES, LESSONS, type CourseId } from '../data';
import { REVIEW_LENGTH } from '../review';

const ICONS: Record<CourseId, LucideIcon> = { belief: Star, worship: Hands, quran: Book, prophet: Sun, character: Heart };

export function LearningScreen() {
  const { t, pick } = useI18n();
  const { colors } = useTheme();
  const done = useAppSelector((s) => s.learning.done);
  const best = useAppSelector((s) => s.learning.best);
  const count = LESSONS.filter((x) => done.includes(x.lesson.id)).length;
  const next = LESSONS.find((x) => !done.includes(x.lesson.id))?.lesson;
  return (
    <Screen title={t('learning.title')} subtitle={t('learning.short')}>
      <ProgressCard title={t('learning.progress', { done: count, total: LESSONS.length })} detail={next ? undefined : t('learning.allDone')} value={count / LESSONS.length}>
        {next ? <PrimaryButton label={t(count ? 'learning.next' : 'learning.start', { name: pick(next.title) })} onPress={() => router.push(`/learning/lesson/${next.id}`)} /> : null}
      </ProgressCard>
      <Card style={styles.review}>
        <ListRow
          icon={Brain}
          title={t('track.review')}
          subtitle={[t(count ? 'track.reviewBody' : 'track.reviewStart', { n: REVIEW_LENGTH }), best ? t('track.reviewBest', { n: best }) : ''].filter(Boolean).join('. ')}
          onPress={() => router.push('/learning/review')}
          last
        />
      </Card>
      {COURSE_IDS.map((id) => {
        const Icon = ICONS[id];
        const lessons = COURSES[id];
        const finished = lessons.filter((l) => done.includes(l.id)).length;
        return (
          <Pressable key={id} accessibilityRole="button" onPress={() => router.push(`/learning/${id}`)} style={({ pressed }) => pressed && styles.pressed}>
            <Card style={styles.course}>
              <View style={[styles.icon, { backgroundColor: colors.accentSoft }]}>
                <Icon size={24} color={colors.accentText} strokeWidth={1.9} />
              </View>
              <View style={styles.body}>
                <View>
                  <AppText variant="title">{t(`learning.${id}`)}</AppText>
                  <AppText variant="caption" color="textSecondary">
                    {t(`learning.${id}Body`)}
                  </AppText>
                </View>
                <ProgressBar value={finished / lessons.length} height={6} />
                <AppText variant="caption" color="textSecondary">
                  {t('learning.courseProgress', { done: finished, total: lessons.length })}
                </AppText>
              </View>
              <ChevronRight size={20} color={colors.textSecondary} />
            </Card>
          </Pressable>
        );
      })}
      <AppText variant="caption" color="textSecondary">
        {t('learning.note')}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.7 },
  review: { paddingVertical: spacing.xs },
  course: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  icon: { width: 52, height: 52, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, gap: spacing.sm },
});
