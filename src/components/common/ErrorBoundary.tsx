import type { ErrorBoundaryProps } from 'expo-router';
import { View } from 'react-native';

import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

import { Warning } from './icons';
import { EmptyState } from './states';

/** Shown by the router when a screen throws. Other screens keep working. */
export function ScreenErrorBoundary({ retry }: ErrorBoundaryProps) {
  const { t } = useI18n();
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, justifyContent: 'center', backgroundColor: colors.background }}>
      <EmptyState icon={Warning} title={t('common.crashTitle')} body={t('common.crashBody')} action={t('common.retry')} onAction={() => void retry()} />
    </View>
  );
}
