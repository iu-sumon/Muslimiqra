import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Card, EmptyState, Screen } from '@/components/common';
import { ScanSearch } from '@/components/common/icons';
import { SearchField } from '@/components/forms/SearchField';
import { useI18n } from '@/i18n';
import { spacing, useTheme } from '@/theme';

import { findIngredients, type Origin } from '../data';

const ORIGINS: Origin[] = ['forbidden', 'depends', 'insect'];

export function IngredientsScreen() {
  const { t, pick } = useI18n();
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const found = findIngredients(query);
  return (
    <Screen title={t('lifestyle.ingredients')} subtitle={t('lifestyle.ingredientsShort')}>
      <SearchField value={query} onChangeText={setQuery} placeholder={t('lifestyle.search')} />
      {found.length ? null : <EmptyState icon={ScanSearch} title={t('lifestyle.none')} body={t('lifestyle.noneBody')} />}
      {ORIGINS.map((origin) => {
        const items = found.filter((x) => x.origin === origin);
        if (!items.length) return null;
        const strict = origin === 'forbidden';
        return (
          <Card key={origin} style={styles.card}>
            <View>
              <AppText variant="h2" accessibilityRole="header" color={strict ? 'danger' : 'text'}>
                {t(`lifestyle.${origin}`)}
              </AppText>
              <AppText variant="caption" color="textSecondary">
                {t(`lifestyle.${origin}Body`)}
              </AppText>
            </View>
            {items.map((x) => (
              <View key={x.id} accessible style={[styles.item, { borderTopColor: colors.border }]}>
                <AppText variant="label">{pick(x.name)}</AppText>
                <AppText variant="caption" color="textSecondary">
                  {pick(x.about)}
                </AppText>
              </View>
            ))}
          </Card>
        );
      })}
      <AppText variant="caption" color="textSecondary">
        {t('lifestyle.ingredientsNote')}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  item: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: spacing.md },
});
