import { StyleSheet, View } from 'react-native';

import { AppText, Card, ProgressBar } from '@/components/common';
import { useI18n } from '@/i18n';
import { useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';

import { BADGES, nextBadge } from '../badges';

/** Earned with stars from the games. */
export function Badges() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const stars = useAppSelector((s) => s.learn.stars);
  const next = nextBadge(stars);
  return (
    <Card style={styles.card}>
      <AppText variant="title" accessibilityRole="header">
        {t('track.badges')}
      </AppText>
      <View style={styles.row}>
        {BADGES.map((b) => {
          const owned = stars >= b.stars;
          const name = t(`track.${b.key}`);
          return (
            <View key={b.key} accessible accessibilityLabel={owned ? t('track.badgeOwned', { name }) : t('track.badgeLocked', { name, n: b.stars })} style={styles.badge}>
              <View style={[styles.medal, { backgroundColor: owned ? colors.accentSoft : colors.elevated }]}>
                <AppText maxFontSizeMultiplier={1.1} style={[styles.picture, !owned && styles.locked]}>
                  {b.picture}
                </AppText>
              </View>
              <AppText variant="caption" align="center" color={owned ? 'text' : 'textSecondary'} maxFontSizeMultiplier={1.1} style={styles.name}>
                {name}
              </AppText>
            </View>
          );
        })}
      </View>
      {next ? <ProgressBar value={stars / next.stars} /> : null}
      <AppText variant="caption" color="textSecondary">
        {next ? t('track.badgeNext', { n: next.stars - stars }) : t('track.badgeAll')}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  row: { flexDirection: 'row', gap: spacing.xs },
  badge: { flex: 1, alignItems: 'center', gap: spacing.xs },
  medal: { width: 48, height: 48, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  picture: { fontSize: 24, lineHeight: 34 },
  locked: { opacity: 0.3 },
  name: { fontSize: 11, lineHeight: 16 },
});
