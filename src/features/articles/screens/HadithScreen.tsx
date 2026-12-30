import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, ArabicText, Card, IconButton, MAX_WIDTH, Screen } from '@/components/common';
import { Share } from '@/components/common/icons';
import { getHadiths, type Hadith } from '@/content';
import { useI18n } from '@/i18n';
import { shareText } from '@/services/share';
import { spacing } from '@/theme';
import { clamp } from '@/utils/number';

const Gap = () => <View style={{ height: spacing.md }} />;

export function HadithScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const hadiths = getHadiths();
  const start = clamp((Number(id) || 1) - 1, 0, hadiths.length - 1);
  return (
    <Screen scroll={false} title={t('hadith.title')} subtitle={t('discover.hadithBody')}>
      <FlashList
        data={hadiths}
        keyExtractor={(h) => String(h.id)}
        initialScrollIndex={start || undefined}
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
  return (
    <Card style={styles.card}>
      <View style={styles.top}>
        <AppText variant="title" color="accentText" style={styles.flex}>
          {t('hadith.number', { n: hadith.id })}
        </AppText>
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
  top: { flexDirection: 'row', alignItems: 'center' },
});
