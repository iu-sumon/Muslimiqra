import { StyleSheet } from 'react-native';
import { router } from 'expo-router';

import { ProgressCard } from '@/components/cards/ProgressCard';
import { AppText, Card, ListRow, Screen, SectionHeader } from '@/components/common';
import { Bandage, Bed, Bell, Counter, Droplets, History, ListOrdered, MoonStar, PersonStanding, Plane, Repeat, Leaf, Users, Family, type LucideIcon } from '@/components/common/icons';
import { useI18n } from '@/i18n';
import { useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';

import { TOPICS } from '../data/topics';

const ICONS: Record<string, LucideIcon> = {
  wudu: Droplets,
  ghusl: Droplets,
  tayammum: Leaf,
  adhan: Bell,
  salah: PersonStanding,
  rakats: ListOrdered,
  witr: MoonStar,
  jamaah: Users,
  jumuah: Family,
  travel: Plane,
  sick: Bandage,
  sahw: Repeat,
  missed: History,
  janazah: Bed,
};

export function GuideScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  const learnt = useAppSelector((s) => s.learning.topics);
  return (
    <Screen title={t('guide.title')} subtitle={t('guide.short')}>
      {learnt.length ? <ProgressCard title={t('track.topicsLearnt', { n: learnt.length, total: TOPICS.length })} value={learnt.length / TOPICS.length} /> : null}
      {(['prayer', 'before', 'special'] as const).map((group) => {
        const topics = TOPICS.filter((x) => x.group === group);
        return [
          <SectionHeader key={`${group}-title`} title={t(`guide.${group}`)} />,
          <Card key={group} style={styles.list}>
            {topics.map((topic, i) => (
              <ListRow key={topic.id} icon={ICONS[topic.id] ?? Counter} title={i18n.pick(topic.title)} subtitle={i18n.pick(topic.short)} value={learnt.includes(topic.id) ? t('track.topicLearnt') : undefined} onPress={() => router.push(`/prayer-guide/${topic.id}`)} last={i === topics.length - 1} />
            ))}
          </Card>,
        ];
      })}
      <Card>
        <AppText variant="caption" color="textSecondary">
          {t('guide.note')}
        </AppText>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({ list: { paddingVertical: spacing.xs } });
