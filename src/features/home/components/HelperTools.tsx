import { StyleSheet } from 'react-native';
import { router } from 'expo-router';

import { Card, ListRow, SectionHeader } from '@/components/common';
import { BookCheck, Brain, Chart, Coins, MoonStar, Search } from '@/components/common/icons';
import { todaysShare } from '@/features/khatm/plan';
import { useToday } from '@/features/prayer/hooks';
import { useI18n } from '@/i18n';
import { useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';

/** Entry points for the planning and practice tools, with today's status where there is one. */
export function HelperTools() {
  const { t } = useI18n();
  const today = useToday();
  const khatm = useAppSelector((s) => s.khatm);
  const due = useAppSelector((s) => s.hifz.passages.filter((p) => p.due <= today).length);
  const share = khatm.start && !khatm.finishedOn ? todaysShare(khatm, today) : null;
  return (
    <>
      <SectionHeader title={t('helpers.title')} />
      <Card style={styles.list}>
        <ListRow icon={Search} title={t('find.title')} subtitle={t('find.short')} onPress={() => router.push('/find')} />
        <ListRow
          icon={BookCheck}
          title={t('khatm.title')}
          subtitle={share ? t(share.left ? 'khatm.leftToday' : 'khatm.todayDone', { n: share.left }) : t('khatm.subtitle')}
          onPress={() => router.push('/khatm')}
        />
        <ListRow icon={Brain} title={t('hifz.title')} subtitle={due ? t('hifz.dueCount', { n: due }) : t('hifz.short')} onPress={() => router.push('/hifz')} />
        <ListRow icon={Chart} title={t('insights.title')} subtitle={t('insights.short')} onPress={() => router.push('/insights')} />
        <ListRow icon={MoonStar} title={t('special.title')} subtitle={t('special.short')} onPress={() => router.push('/special-times')} />
        <ListRow icon={Coins} title={t('zakat.title')} subtitle={t('zakat.short')} onPress={() => router.push('/zakat')} last />
      </Card>
    </>
  );
}

const styles = StyleSheet.create({ list: { paddingVertical: spacing.xs } });
