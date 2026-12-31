import { StyleSheet, View } from 'react-native';

import { AppText, Stepper } from '@/components/common';
import { Minus, Plus } from '@/components/common/icons';
import { useI18n } from '@/i18n';
import { spacing } from '@/theme';

interface CountRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
}

/** A label with a number that can be raised and lowered. */
export function CountRow({ label, value, min, max, onChange }: CountRowProps) {
  const { t, num } = useI18n();
  return (
    <View style={styles.row}>
      <AppText variant="label" style={styles.flex}>
        {label}
      </AppText>
      <Stepper
        value={num(value)}
        decreaseIcon={Minus}
        increaseIcon={Plus}
        decreaseLabel={`${label}: ${t('common.decrease')}`}
        increaseLabel={`${label}: ${t('common.increase')}`}
        canDecrease={value > min}
        canIncrease={value < max}
        onChange={(by) => onChange(value + by)}
      />
    </View>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 }, row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md } });
