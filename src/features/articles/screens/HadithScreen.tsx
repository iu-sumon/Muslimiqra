import { memo, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, ArabicText, Card, EmptyState, IconButton, MAX_WIDTH, Screen, SegmentedControl } from '@/components/common';
import { Heart, Share } from '@/components/common/icons';
import { getHadiths, type Hadith } from '@/content';
import { toggleHadith } from '@/features/learning/slice';
import { useToday } from '@/features/prayer/hooks';
import { useI18n } from '@/i18n';
import { shareText } from '@/services/share';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';
import { toEpochDay } from '@/utils/date';
import { clamp } from '@/utils/number';

const Gap = () => <View style={{ height: spacing.md }} />;

export function HadithScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const today = useToday();
  const saved = useAppSelector((s) => s.learning.hadiths);
  const [view, setView] = useState<'all' | 'today' | 'saved'>('all');
  const all = getHadiths();
  const hadiths = useMemo(
    () => (view === 'all' ? all : view === 'saved' ? all.filter((h) => saved.includes(h.id)) : all.slice(toEpochDay(today) % all.length).slice(0, 1)),
    [all, view, saved, today],
  );
  const start = clamp((Number(id) || 1) - 1, 0, all.length - 1);
  return (
    <Screen scroll={false} title={t('hadith.title')} subtitle={t('discover.hadithBody')}>
      <View style={styles.tabs}>
        <SegmentedControl
          label={t('hadith.title')}
          options={[
            { value: 'all', label: t('common.all') },
            { value: 'today', label: t('common.today') },
            { value: 'saved', label: t('track.savedHadith') },
          ]}
          value={view}
          onChange={setView}
        />
      </View>
      <FlashList
        key={view}
        data={hadiths}
        keyExtractor={(h) => String(h.id)}
        initialScrollIndex={(view === 'all' && start) || undefined}
        ListEmptyComponent={<EmptyState icon={Heart} body={t('track.hadithNone')} />}
        renderItem={({ item }) => <HadithCard hadith={item} />}
        ItemSeparatorComponent={Gap}
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: insets.bottom + spacing.xxl, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' }}
      />
    </Screen>
  );
}

const HadithCard = memo(function HadithCard({ hadith }: { hadith: Hadith }) {
  const i18n = useI18n();
  const { t } = i18n;
  const source = t('hadith.source', { n: hadith.id });
  const dispatch = useAppDispatch();
  const saved = useAppSelector((s) => s.learning.hadiths.includes(hadith.id));
  return (
    <Card style={styles.card}>
      <View style={styles.top}>
        <AppText variant="title" color="accentText" style={styles.flex}>
          {t('hadith.number', { n: hadith.id })}
        </AppText>
        <IconButton icon={Heart} active={saved} label={`${t(saved ? 'track.hadithUnsave' : 'track.hadithSave')}: ${t('hadith.number', { n: hadith.id })}`} onPress={() => dispatch(toggleHadith(hadith.id))} />
        <IconButton icon={Share} label={t('common.share')} onPress={() => shareText([hadith.ar, i18n.pick(hadith), source].join('\n\n'))} />
      </View>
      <ArabicText size={23}>{hadith.ar}</ArabicText>
      <AppText selectable>{i18n.pick(hadith)}</AppText>
      <AppText variant="caption" color="textSecondary">
        {t('common.source')}: {source}
      </AppText>
    </Card>
  );
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { gap: spacing.md },
  tabs: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  top: { flexDirection: 'row', alignItems: 'center' },
});
