import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import { AppText, Card, EmptyState, IconButton, Screen } from '@/components/common';
import { Scroll, Share } from '@/components/common/icons';
import { articles } from '@/content';
import { useI18n } from '@/i18n';
import { shareText } from '@/services/share';
import { spacing } from '@/theme';

export function ArticleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const i18n = useI18n();
  const { t } = i18n;
  const article = articles.find((a) => a.id === id);
  if (!article) {
    return (
      <Screen title={t('home.articles')}>
        <EmptyState icon={Scroll} title={t('common.crashTitle')} body={t('discover.learn')} />
      </Screen>
    );
  }
  const { title, summary, paragraphs } = i18n.pick(article);
  return (
    <Screen
      title={t('home.articles')}
      right={<IconButton icon={Share} tone="surface" label={t('common.share')} onPress={() => shareText([title, ...paragraphs].join('\n\n'))} />}
    >
      <View style={styles.head}>
        <AppText variant="h1" accessibilityRole="header">
          {title}
        </AppText>
        <AppText color="textSecondary">{summary}</AppText>
      </View>
      {paragraphs.map((p) => (
        <AppText key={p} selectable style={styles.paragraph}>
          {p}
        </AppText>
      ))}
      <Card style={styles.sources}>
        <AppText variant="label">{t('articles.sources')}</AppText>
        {article.sources.map((s) => (
          <AppText key={s} variant="caption" color="textSecondary">
            {s}
          </AppText>
        ))}
        <AppText variant="caption" color="textSecondary">
          {t('articles.label')}
        </AppText>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { gap: spacing.xs },
  paragraph: { fontSize: 16, lineHeight: 29 },
  sources: { gap: spacing.xs },
});
