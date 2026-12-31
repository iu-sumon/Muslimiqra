import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { AppText, ArabicText, Card } from '@/components/common';
import { Check, Close } from '@/components/common/icons';
import { shuffle } from '@/features/learn/quiz';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n } from '@/i18n';
import { radius, spacing, useTheme } from '@/theme';

import type { Check as Question } from '../data';

/** One question with its answers in a random order. The right answer shows after the first tap. */
export function QuestionCard({ check, arabic, onAnswer }: { check: Question; arabic?: string; onAnswer: (right: boolean) => void }) {
  const { t, pick } = useI18n();
  const { colors } = useTheme();
  const haptics = useHaptics();
  const [order] = useState(() => shuffle(check.options.map((_, i) => i)));
  const [chosen, setChosen] = useState<number | null>(null);
  return (
    <Card style={styles.question}>
      {arabic ? (
        <ArabicText size={40} align="center">
          {arabic}
        </ArabicText>
      ) : null}
      <AppText variant="title">{pick(check.ask)}</AppText>
      {order.map((i) => {
        const option = check.options[i]!;
        const right = chosen !== null && i === 0;
        const wrong = chosen === i && i !== 0;
        return (
          <Pressable
            key={i}
            accessibilityRole="button"
            accessibilityState={{ selected: chosen === i, disabled: chosen !== null }}
            disabled={chosen !== null}
            onPress={() => {
              setChosen(i);
              if (i === 0) haptics.success();
              else haptics.tap();
              onAnswer(i === 0);
            }}
            style={({ pressed }) => [styles.option, { backgroundColor: right ? colors.accent : wrong ? colors.dangerSoft : colors.elevated, opacity: pressed ? 0.7 : 1 }]}
          >
            <AppText style={[styles.flex, { color: right ? colors.onAccent : colors.text }]}>{pick(option)}</AppText>
            {right ? <Check size={20} strokeWidth={3} color={colors.onAccent} /> : wrong ? <Close size={20} strokeWidth={3} color={colors.danger} /> : null}
          </Pressable>
        );
      })}
      {chosen !== null ? (
        <AppText variant="label" color={chosen === 0 ? 'accentText' : 'textSecondary'} accessibilityLiveRegion="polite">
          {t(chosen === 0 ? 'learning.right' : 'learning.wrong')}
        </AppText>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  question: { gap: spacing.sm },
  option: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 52, borderRadius: radius.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
});
