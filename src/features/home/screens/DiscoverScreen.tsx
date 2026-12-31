import { Pressable, StyleSheet, View } from 'react-native';
import { router, type Href } from 'expo-router';

import { AppText, Card, ListRow, Screen, SectionHeader } from '@/components/common';
import { Calendar, Compass, Counter, GraduationCap, Hands, Layers, Moon, Salad, Scroll, Sprout, type LucideIcon } from '@/components/common/icons';
import { articles } from '@/content';
import { LearnTiles } from '@/features/learn/components/LearnTiles';
import { useI18n, type TranslationKey } from '@/i18n';
import { radius, spacing, useTheme } from '@/theme';

import { HelperTools } from '../components/HelperTools';

interface Item {
  href: Href;
  icon: LucideIcon;
  title: TranslationKey;
  body: TranslationKey;
}

const WORSHIP: Item[] = [
  { href: '/dua', icon: Hands, title: 'dua.title', body: 'discover.duaBody' },
  { href: '/tasbih', icon: Counter, title: 'tasbih.title', body: 'discover.tasbihBody' },
  { href: '/ramadan', icon: Moon, title: 'ramadan.title', body: 'discover.ramadanBody' },
  { href: '/qaza', icon: Layers, title: 'qaza.title', body: 'discover.qazaBody' },
];
const TOOLS: Item[] = [
  { href: '/qibla', icon: Compass, title: 'qibla.title', body: 'discover.qiblaBody' },
  { href: '/calendar', icon: Calendar, title: 'calendar.title', body: 'discover.calendarBody' },
];

const LIFE: Item[] = [
  { href: '/learning', icon: GraduationCap, title: 'learning.title', body: 'learning.short' },
  { href: '/lifestyle', icon: Salad, title: 'lifestyle.title', body: 'lifestyle.short' },
  { href: '/habits', icon: Sprout, title: 'habits.title', body: 'habits.short' },
];

export function DiscoverScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  const { colors } = useTheme();
  return (
    <Screen root title={t('discover.title')}>
      <SectionHeader title={t('discover.worship')} />
      <View style={styles.grid}>
        {WORSHIP.map(({ href, icon: Icon, title, body }) => (
          <Pressable
            key={title}
            accessibilityRole="button"
            onPress={() => router.push(href)}
            style={({ pressed }) => [styles.tile, { backgroundColor: colors.surface, opacity: pressed ? 0.7 : 1 }]}
          >
            <View style={[styles.icon, { backgroundColor: colors.accentSoft }]}>
              <Icon size={24} color={colors.accentText} strokeWidth={1.9} />
            </View>
            <View>
              <AppText variant="title">{t(title)}</AppText>
              <AppText variant="caption" color="textSecondary">
                {t(body)}
              </AppText>
            </View>
          </Pressable>
        ))}
      </View>
      <SectionHeader title={t('discover.tools')} />
      <Card style={styles.list}>
        {TOOLS.map((x, i) => (
          <ListRow key={x.title} icon={x.icon} title={t(x.title)} subtitle={t(x.body)} onPress={() => router.push(x.href)} last={i === TOOLS.length - 1} />
        ))}
      </Card>
      <SectionHeader title={t('discover.life')} />
      <Card style={styles.list}>
        {LIFE.map((x, i) => (
          <ListRow key={x.title} icon={x.icon} title={t(x.title)} subtitle={t(x.body)} onPress={() => router.push(x.href)} last={i === LIFE.length - 1} />
        ))}
      </Card>
      <LearnTiles />
      <HelperTools />
      <SectionHeader title={t('discover.learn')} />
      <Card style={styles.list}>
        <ListRow icon={Scroll} title={t('hadith.title')} subtitle={t('discover.hadithBody')} onPress={() => router.push('/hadith')} />
        {articles.map((a, i) => (
          <ListRow key={a.id} title={i18n.pick(a).title} subtitle={i18n.pick(a).summary} onPress={() => router.push(`/article/${a.id}`)} last={i === articles.length - 1} />
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  tile: { flexGrow: 1, flexBasis: '45%', gap: spacing.xl, borderRadius: radius.lg, padding: spacing.lg },
  icon: { width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  list: { paddingVertical: spacing.xs },
});
