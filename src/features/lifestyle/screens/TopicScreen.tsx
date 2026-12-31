import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { RefCard, RefSheet } from '@/components/cards/References';
import { readRef, type Ref } from '@/components/cards/refs';
import { AppText, Card, EmptyState, PrimaryButton, Screen, SectionHeader } from '@/components/common';
import { Check, Close, Salad, Sprout } from '@/components/common/icons';
import { addPreset } from '@/features/habits/slice';
import { useToday } from '@/features/prayer/hooks';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing, useTheme } from '@/theme';

import { TOPICS, type Point, type TopicId } from '../data';

export function TopicScreen() {
  const { topic: id } = useLocalSearchParams<{ topic: string }>();
  const { t, pick } = useI18n();
  const haptics = useHaptics();
  const dispatch = useAppDispatch();
  const today = useToday();
  const [open, setOpen] = useState<Ref | null>(null);
  const topic = Object.hasOwn(TOPICS, id) ? TOPICS[id as TopicId] : undefined;
  const habit = topic?.habit;
  const added = useAppSelector((s) => s.habits.list.some((h) => h.preset === habit));
  if (!topic) {
    return (
      <Screen title={t('lifestyle.title')}>
        <EmptyState icon={Salad} title={t('common.crashTitle')} body={t('lifestyle.short')} />
      </Screen>
    );
  }
  return (
    <Screen title={pick(topic.title)} subtitle={t('lifestyle.title')}>
      <AppText>{pick(topic.intro)}</AppText>
      <RefCard value={topic.lead} />
      <SectionHeader title={t('lifestyle.choose')} />
      <Points items={topic.choose} good onOpen={setOpen} />
      <SectionHeader title={t('lifestyle.avoid')} />
      <Points items={topic.avoid} good={false} onOpen={setOpen} />
      {habit ? (
        <PrimaryButton
          kind="soft"
          icon={added ? Check : Sprout}
          label={t(added ? 'lifestyle.habitAdded' : 'lifestyle.addHabit', { name: t(`habit.${habit}`) })}
          onPress={() => {
            if (added) return router.push('/habits');
            haptics.success();
            dispatch(addPreset({ preset: habit, today }));
          }}
        />
      ) : null}
      <AppText variant="caption" color="textSecondary">
        {t('lifestyle.note')}
      </AppText>
      <RefSheet value={open} onClose={() => setOpen(null)} />
    </Screen>
  );
}

function Points({ items, good, onOpen }: { items: Point[]; good: boolean; onOpen: (ref: Ref) => void }) {
  const i18n = useI18n();
  const { colors } = useTheme();
  const Icon = good ? Check : Close;
  return (
    <Card style={styles.list}>
      {items.map((x, i) => {
        const source = readRef(x.ref, i18n).title;
        return (
          <Pressable
            key={x.en}
            accessibilityRole="button"
            accessibilityLabel={`${i18n.pick(x)} ${i18n.t('common.source')}: ${source}`}
            onPress={() => onOpen(x.ref)}
            style={({ pressed }) => [styles.point, i < items.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border }, pressed && styles.pressed]}
          >
            <View style={[styles.mark, { backgroundColor: good ? colors.accentSoft : colors.dangerSoft }]}>
              <Icon size={16} strokeWidth={3} color={good ? colors.accentText : colors.danger} />
            </View>
            <View style={styles.flex}>
              <AppText>{i18n.pick(x)}</AppText>
              <AppText variant="caption" color="accentText">
                {source}
              </AppText>
            </View>
          </Pressable>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.6 },
  list: { paddingVertical: spacing.xs },
  point: { flexDirection: 'row', gap: spacing.md, paddingVertical: spacing.md },
  mark: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
