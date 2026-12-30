import type { ComponentProps } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/common';
import { fonts, radius, spacing, useTheme } from '@/theme';

type TextFieldProps = ComponentProps<typeof TextInput> & { label: string; error?: string };

export function TextField({ label, error, style, ...input }: TextFieldProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.field}>
      <AppText variant="label">{label}</AppText>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={error}
        placeholderTextColor={colors.textSecondary}
        {...input}
        style={[
          styles.input,
          { color: colors.text, backgroundColor: colors.elevated, borderColor: error ? colors.danger : colors.border },
          style,
        ]}
      />
      {error ? (
        <AppText variant="caption" color="danger" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.xs },
  input: {
    minHeight: 52,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    fontFamily: fonts.regular,
    fontSize: 16,
  },
});
