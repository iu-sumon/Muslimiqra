import { StyleSheet, View } from 'react-native';

import { AppText, Card, ListRow, RadioList, Screen, SectionHeader, SegmentedControl, Stepper } from '@/components/common';
import { Minus, Plus } from '@/components/common/icons';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';

import { useToday } from '../hooks';
import { adjustTime, setMethod, updateCalculation } from '../slice';
import { HIGH_LATITUDE_RULES, METHODS, TIME_NAMES, type AsrRule, type MethodId } from '../types';
import { regionFor } from '../utils/region';
import { getDayTimes } from '../utils/times';

export function CalculationScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  const dispatch = useAppDispatch();
  const { location, calculation, autoMethod } = useAppSelector((s) => s.prayer);
  const suggested = regionFor(location.cc).method;
  const times = getDayTimes(location, calculation, useToday());
  const asr: { value: AsrRule; label: string }[] = [
    { value: 'hanafi', label: t('prayer.hanafi') },
    { value: 'shafi', label: t('prayer.shafi') },
  ];
  return (
    <Screen title={t('prayer.settings')}>
      <SectionHeader title={t('prayer.asrRule')} />
      <SegmentedControl label={t('prayer.asrRule')} options={asr} value={calculation.asr} onChange={(value) => dispatch(updateCalculation({ asr: value }))} />

      <SectionHeader title={t('prayer.method')} />
      <Card style={styles.list}>
        <RadioList<MethodId | 'auto'>
          options={[
            { value: 'auto', label: t('prayer.autoMethod', { method: t(`methods.${suggested}`) }) },
            ...METHODS.map((m) => ({ value: m, label: t(`methods.${m}`) })),
          ]}
          value={autoMethod ? 'auto' : calculation.method}
          onChange={(m) => dispatch(setMethod(m === 'auto' ? { method: suggested, auto: true } : { method: m, auto: false }))}
        />
      </Card>

      <View>
        <SectionHeader title={t('prayer.adjustments')} />
        <AppText variant="caption" color="textSecondary">
          {t('prayer.adjustmentsBody')}
        </AppText>
      </View>
      <Card style={styles.list}>
        {TIME_NAMES.map((name, i) => {
          const value = calculation.adjustments[name];
          const label = t(`prayer.${name}`);
          return (
            <ListRow
              key={name}
              title={label}
              subtitle={i18n.timeWithPeriod(times[name], location.tz)}
              last={i === TIME_NAMES.length - 1}
              right={
                <Stepper
                  value={i18n.num(value > 0 ? `+${value}` : value)}
                  decreaseIcon={Minus}
                  increaseIcon={Plus}
                  decreaseLabel={`${label}: ${t('common.decrease')}`}
                  increaseLabel={`${label}: ${t('common.increase')}`}
                  canDecrease={value > -60}
                  canIncrease={value < 60}
                  onChange={(by) => dispatch(adjustTime({ name, by }))}
                />
              }
            />
          );
        })}
      </Card>

      <View>
        <SectionHeader title={t('prayer.highLatitude')} />
        <AppText variant="caption" color="textSecondary">
          {t('prayer.highLatitudeBody')}
        </AppText>
      </View>
      <Card style={styles.list}>
        <RadioList
          options={HIGH_LATITUDE_RULES.map((r) => ({ value: r, label: t(`prayer.${r}`) }))}
          value={calculation.highLatitude}
          onChange={(highLatitude) => dispatch(updateCalculation({ highLatitude }))}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({ list: { paddingVertical: spacing.xs } });
