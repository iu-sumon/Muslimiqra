import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { RefSheet } from '@/components/cards/References';
import { readRef, type Ref } from '@/components/cards/refs';
import { AppText, Card, ListRow, Screen } from '@/components/common';
import { Book, ScanSearch } from '@/components/common/icons';
import { useToday } from '@/features/prayer/hooks';
import { useI18n } from '@/i18n';
import { radius, spacing, useTheme } from '@/theme';
import { toEpochDay } from '@/utils/date';

import { pointOfTheDay } from '../daily';
import { TOPIC_IDS, TOPICS } from '../data';
import { TOPIC_ICONS } from '../icons';

export function LifestyleScreen() {
  const i18n = useI18n();
  const { t, pick } = i18n;
  const today = useToday();
  const daily = pointOfTheDay(toEpochDay(today));
  const [open, setOpen] = useState<Ref | null>(null);
  const { colors } = useTheme();
  return (
    <Screen title={t('lifestyle.title')} subtitle={t('lifestyle.short')}>
      <Card style={styles.list}>
        <ListRow icon={ScanSearch} title={t('lifestyle.ingredients')} subtitle={t('lifestyle.ingredientsShort')} onPress={() => router.push('/lifestyle/ingredients')} last />
      </Card>
      <Card style={styles.daily}>
        <AppText variant="caption" color="accentText">
          {t('track.todayPoint')}
        </AppText>
        <AppText variant="title">{pick(daily.point)}</AppText>
        <ListRow icon={Book} title={readRef(daily.point.ref, i18n).title} subtitle={pick(TOPICS[daily.topic].title)} onPress={() => setOpen(daily.point.ref)} last />
      </Card>
      <View style={styles.grid}>
        {TOPIC_IDS.map((id) => {
          const Icon = TOPIC_ICONS[id];
          return (
            <Pressable
              key={id}
              accessibilityRole="button"
              onPress={() => router.push(`/lifestyle/${id}`)}
              style={({ pressed }) => [styles.tile, { backgroundColor: colors.surface, opacity: pressed ? 0.7 : 1 }]}
            >
              <View style={[styles.icon, { backgroundColor: colors.accentSoft }]}>
                <Icon size={24} color={colors.accentText} strokeWidth={1.9} />
              </View>
              <AppText variant="title">{pick(TOPICS[id].title)}</AppText>
            </Pressable>
          );
        })}
      </View>
      <AppText variant="caption" color="textSecondary">
        {t('lifestyle.note')}
      </AppText>
      <RefSheet value={open} onClose={() => setOpen(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  daily: { gap: spacing.sm, paddingBottom: spacing.xs },
  list: { paddingVertical: spacing.xs },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  tile: { flexGrow: 1, flexBasis: '45%', gap: spacing.lg, borderRadius: radius.lg, padding: spacing.lg },
  icon: { width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
});
