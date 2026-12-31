import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Card, ProgressBar } from '@/components/common';
import { spacing } from '@/theme';

interface ProgressCardProps {
  title: string;
  detail?: string;
  value: number;
  children?: ReactNode;
}

export function ProgressCard({ title, detail, value, children }: ProgressCardProps) {
  return (
    <Card style={styles.card}>
      <View>
        <AppText variant="h2" accessibilityRole="header">
          {title}
        </AppText>
        {detail ? (
          <AppText variant="caption" color="textSecondary">
            {detail}
          </AppText>
        ) : null}
      </View>
      <ProgressBar value={value} />
      {children}
    </Card>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.md } });
