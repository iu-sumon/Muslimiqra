import { useEffect } from 'react';
import { StyleSheet, View, type DimensionValue } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { useI18n } from '@/i18n';
import type { FetchError } from '@/services/cachedFetch';
import { radius, spacing, useTheme } from '@/theme';

import { AppText } from './AppText';
import { PrimaryButton } from './buttons';
import { Offline, Warning, type LucideIcon } from './icons';

interface EmptyStateProps {
  icon: LucideIcon;
  title?: string;
  body: string;
  action?: string;
  onAction?: () => void;
}

export function EmptyState({ icon: Icon, title, body, action, onAction }: EmptyStateProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.empty}>
      <View style={[styles.emptyIcon, { backgroundColor: colors.accentSoft }]}>
        <Icon size={26} color={colors.accentText} />
      </View>
      {title ? (
        <AppText variant="title" align="center">
          {title}
        </AppText>
      ) : null}
      <AppText color="textSecondary" align="center" style={styles.emptyBody}>
        {body}
      </AppText>
      {action && onAction ? <PrimaryButton kind="soft" label={action} onPress={onAction} style={styles.emptyAction} /> : null}
    </View>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const { t } = useI18n();
  const offline = (error as FetchError | undefined)?.kind !== 'server';
  return (
    <EmptyState
      icon={offline ? Offline : Warning}
      title={t(offline ? 'common.offlineTitle' : 'common.serverTitle')}
      body={t(offline ? 'common.offlineBody' : 'common.serverBody')}
      action={t('common.retry')}
      onAction={onRetry}
    />
  );
}

/** Placeholder lines shown while content loads. */
export function LoadingSkeleton({ lines = 4, height = 16 }: { lines?: number; height?: number }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (!reduced) opacity.set(withRepeat(withTiming(0.45, { duration: 800 }), -1, true));
    return () => cancelAnimation(opacity);
  }, [opacity, reduced]);

  const animated = useAnimatedStyle(() => ({ opacity: opacity.get() }));
  const widths: DimensionValue[] = ['100%', '92%', '97%', '64%'];
  return (
    <Animated.View accessible accessibilityLabel={t('common.loading')} style={[styles.skeleton, animated]}>
      {Array.from({ length: lines }, (_, i) => (
        <View key={i} style={{ height, width: widths[i % widths.length], borderRadius: height / 2, backgroundColor: colors.track }} />
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xxl, paddingHorizontal: spacing.xl },
  emptyIcon: { width: 60, height: 60, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm },
  emptyBody: { maxWidth: 340 },
  emptyAction: { marginTop: spacing.md },
  skeleton: { gap: spacing.md, paddingVertical: spacing.sm },
});
