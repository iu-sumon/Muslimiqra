import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { AppText, Card, ListRow, Screen } from '@/components/common';
import { ScanSearch } from '@/components/common/icons';
import { useI18n } from '@/i18n';
import { radius, spacing, useTheme } from '@/theme';

import { TOPIC_IDS, TOPICS } from '../data';
import { TOPIC_ICONS } from '../icons';

export function LifestyleScreen() {
  const { t, pick } = useI18n();
  const { colors } = useTheme();
  return (
    <Screen title={t('lifestyle.title')} subtitle={t('lifestyle.short')}>
      <Card style={styles.list}>
        <ListRow icon={ScanSearch} title={t('lifestyle.ingredients')} subtitle={t('lifestyle.ingredientsShort')} onPress={() => router.push('/lifestyle/ingredients')} last />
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
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { paddingVertical: spacing.xs },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  tile: { flexGrow: 1, flexBasis: '45%', gap: spacing.lg, borderRadius: radius.lg, padding: spacing.lg },
  icon: { width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
});
