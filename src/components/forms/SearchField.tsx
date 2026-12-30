import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { IconButton } from '@/components/common';
import { Close, Search } from '@/components/common/icons';
import { useI18n } from '@/i18n';
import { fonts, radius, spacing, useTheme } from '@/theme';

interface SearchFieldProps extends Omit<TextInputProps, 'onChange'> {
  value: string;
  onChangeText: (text: string) => void;
}

export function SearchField({ value, onChangeText, placeholder, ...rest }: SearchFieldProps) {
  const { colors } = useTheme();
  const { t } = useI18n();
  return (
    <View style={[styles.box, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Search size={19} color={colors.textSecondary} />
      <TextInput
        accessibilityLabel={placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        value={value}
        onChangeText={onChangeText}
        {...rest}
        style={[styles.input, { color: colors.text }]}
      />
      {value ? <IconButton icon={Close} size={36} label={t('common.clear')} onPress={() => onChangeText('')} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 52, borderWidth: 1, borderRadius: radius.md, paddingLeft: spacing.lg, paddingRight: spacing.sm },
  input: { flex: 1, minHeight: 50, fontFamily: fonts.regular, fontSize: 15, outlineWidth: 0 },
});
