import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { AppText, Card, ListRow, PrimaryButton, Screen, SectionHeader, SegmentedControl } from '@/components/common';
import { Book, Reset } from '@/components/common/icons';
import { TextField } from '@/components/forms/TextField';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';

import { calculateZakat, cleanAmount, formatMoney } from '../calculate';
import { ZakatYear } from '../components/ZakatYear';
import { clearZakat, setZakatUnit, setZakatValue, updateZakat, type WeightUnit, type ZakatField } from '../slice';

export function ZakatScreen() {
  const i18n = useI18n();
  const { t, num, lang } = i18n;
  const dispatch = useAppDispatch();
  const zakat = useAppSelector((s) => s.zakat);
  const unit: WeightUnit = zakat.unit ?? (lang === 'bn' ? 'bhori' : 'gram');
  const result = calculateZakat(zakat, unit);
  const money = (value: number) => num(formatMoney(value, lang));
  const unitName = t(`zakat.${unit}`);

  const field = (name: ZakatField, label: string) => (
    <View key={name} style={styles.flex}>
      <TextField
        label={label}
        value={num(zakat.values[name])}
        placeholder={num(0)}
        onChangeText={(text) => dispatch(setZakatValue({ field: name, value: cleanAmount(text), unit }))}
        keyboardType="decimal-pad"
        maxLength={18}
      />
    </View>
  );

  return (
    <Screen title={t('zakat.title')} subtitle={t('zakat.private')}>
      <Card style={styles.card}>
        <View accessibilityLiveRegion="polite">
          <AppText variant="caption" color="textSecondary">
            {t('zakat.due')}
          </AppText>
          <AppText variant="display" adjustsFontSizeToFit numberOfLines={1}>
            {money(result.zakat)}
          </AppText>
          <AppText color="textSecondary">
            {result.status === 'needsPrice'
              ? t(result.missing === 'gold' ? 'zakat.needsGold' : 'zakat.needsSilver')
              : t(result.status === 'due' ? 'zakat.above' : result.status === 'below' ? 'zakat.below' : 'zakat.start')}
          </AppText>
        </View>
        {result.status === 'empty' ? null : (
          <View>
            <ListRow title={t('zakat.net')} value={money(result.net)} last={!result.nisab} />
            {result.nisab ? <ListRow title={t('zakat.nisab')} value={money(result.nisab)} last /> : null}
          </View>
        )}
      </Card>

      <SectionHeader title={t('zakat.metals')} />
      <Card style={styles.card}>
        <SegmentedControl
          label={t('zakat.unit')}
          options={[
            { value: 'bhori', label: t('zakat.bhori') },
            { value: 'gram', label: t('zakat.gram') },
          ]}
          value={unit}
          onChange={(to) => dispatch(setZakatUnit({ from: unit, to }))}
        />
        <View style={styles.pair}>
          {field('gold', t('zakat.gold', { unit: unitName }))}
          {field('goldPrice', t('zakat.price', { unit: unitName }))}
        </View>
        <View style={styles.pair}>
          {field('silver', t('zakat.silver', { unit: unitName }))}
          {field('silverPrice', t('zakat.price', { unit: unitName }))}
        </View>
        <AppText variant="caption" color="textSecondary">
          {t('zakat.priceNote')}
        </AppText>
      </Card>

      <SectionHeader title={t('zakat.wealth')} />
      <Card style={styles.card}>
        {field('cash', t('zakat.cash'))}
        {field('goods', t('zakat.goods'))}
        {field('shares', t('zakat.shares'))}
        {field('receivable', t('zakat.receivable'))}
        {field('debts', t('zakat.debts'))}
        <AppText variant="caption" color="textSecondary">
          {t('zakat.currencyNote')}
        </AppText>
      </Card>

      <SectionHeader title={t('zakat.nisabTitle')} />
      <Card style={styles.card}>
        <SegmentedControl
          label={t('zakat.nisabTitle')}
          options={[
            { value: 'silver', label: t('zakat.basisSilver') },
            { value: 'gold', label: t('zakat.basisGold') },
          ]}
          value={zakat.basis}
          onChange={(basis) => dispatch(updateZakat({ basis }))}
        />
        <SegmentedControl
          label={t('zakat.weights')}
          options={[
            { value: 'tola', label: t(zakat.basis === 'gold' ? 'zakat.tolaGold' : 'zakat.tolaSilver') },
            { value: 'gram', label: t(zakat.basis === 'gold' ? 'zakat.gramGold' : 'zakat.gramSilver') },
          ]}
          value={zakat.weights}
          onChange={(weights) => dispatch(updateZakat({ weights }))}
        />
        <AppText variant="caption" color="textSecondary">
          {t('zakat.basisNote')}
        </AppText>
      </Card>

      <ZakatYear due={result.zakat} />

      <SectionHeader title={t('zakat.about')} />
      <Card style={styles.card}>
        <AppText>{t('zakat.rule')}</AppText>
        <AppText variant="caption" color="textSecondary">
          {t('zakat.ruleRef')}
        </AppText>
        <ListRow icon={Book} title={t('zakat.recipients')} subtitle={t('zakat.recipientsRef')} onPress={() => router.push('/quran/9?ayah=60')} last />
        <AppText variant="caption" color="textSecondary">
          {t('zakat.differ')}
        </AppText>
      </Card>
      <PrimaryButton kind="soft" icon={Reset} label={t('zakat.clear')} disabled={!Object.values(zakat.values).some(Boolean)} onPress={() => dispatch(clearZakat())} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { gap: spacing.lg },
  pair: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-end' },
});
