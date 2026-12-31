import { StyleSheet, View } from 'react-native';

import { AppText, Stepper } from '@/components/common';
import { Minus, Plus } from '@/components/common/icons';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';
import type { DateKey } from '@/utils/date';

import { stepTarget, UNITS } from '../progress';
import { AMAL_IDS, setAmalTarget } from '../slice';

/** All the daily targets in one place. */
export function AmalTargets({ today }: { today: DateKey }) {
  const { t, num } = useI18n();
  const dispatch = useAppDispatch();
  const targets = useAppSelector((s) => s.amal.targets);
  return (
    <>
      {AMAL_IDS.map((id) => {
        const target = targets[id];
        const label = `${t('amal.target')}, ${t(`amal.${id}`)}`;
        return (
          <View key={id} style={styles.row}>
            <View style={styles.flex}>
              <AppText variant="label">{t(`amal.${id}`)}</AppText>
              <AppText variant="caption" color="textSecondary">
                {t(`amal.per_${UNITS[id]}`)}
              </AppText>
            </View>
            <Stepper
              value={num(target)}
              decreaseIcon={Minus}
              increaseIcon={Plus}
              decreaseLabel={`${label}: ${t('common.decrease')}`}
              increaseLabel={`${label}: ${t('common.increase')}`}
              canDecrease={stepTarget(id, target, -1) !== target}
              canIncrease={stepTarget(id, target, 1) !== target}
              onChange={(by) => dispatch(setAmalTarget({ date: today, id, target: stepTarget(id, target, by) }))}
            />
          </View>
        );
      })}
      <AppText variant="caption" color="textSecondary">
        {t('amal.targetsNote')}
      </AppText>
    </>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 }, row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md } });
