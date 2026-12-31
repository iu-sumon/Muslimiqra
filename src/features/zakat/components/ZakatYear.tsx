import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { AppText, BottomSheet, Card, IconButton, ListRow, PrimaryButton, SectionHeader } from '@/components/common';
import { Calendar, Plus, Trash } from '@/components/common/icons';
import { DatePicker } from '@/components/forms/DatePicker';
import { TextField } from '@/components/forms/TextField';
import { useToday } from '@/features/prayer/hooks';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';
import { toEpochDay } from '@/utils/date';
import { HIJRI_FIRST, toHijri } from '@/utils/hijri';

import { cleanAmount, formatMoney } from '../calculate';
import { addPayment, removePayment, setZakatSince } from '../slice';
import { paidSince, zakatYear } from '../year';

const SHOWN = 20;

/** When the next zakat is due, and what has been paid towards it. */
export function ZakatYear({ due }: { due: number }) {
  const i18n = useI18n();
  const { t, num, lang } = i18n;
  const dispatch = useAppDispatch();
  const today = useToday();
  const offset = useAppSelector((s) => s.settings.hijriOffset);
  const { since, payments } = useAppSelector((s) => s.zakat);
  const [choosing, setChoosing] = useState(false);
  const [amount, setAmount] = useState('');
  const money = (value: number) => num(formatMoney(value, lang));
  const year = since ? zakatYear(since, today, offset) : null;
  const paid = paidSince(payments, year?.from ?? null);
  const value = Number(amount);
  const left = year ? toEpochDay(year.due) - toEpochDay(today) : 0;
  return (
    <>
      <SectionHeader title={t('track.zakatYear')} />
      <Card style={styles.list}>
        <AppText variant="caption" color="textSecondary" style={styles.note}>
          {t('track.zakatYearBody')}
        </AppText>
        <ListRow icon={Calendar} title={t('track.nisabDay')} subtitle={since ? `${i18n.date(since)}, ${i18n.hijri(toHijri(since, offset))}` : t('track.chooseDay')} onPress={() => setChoosing(true)} last={!year} />
        {year ? <ListRow title={t('track.nextZakat')} subtitle={`${i18n.date(year.due)}, ${i18n.hijri(toHijri(year.due, offset))}`} value={left === 1 ? t('common.tomorrow') : t('common.inDays', { n: left })} last /> : null}
      </Card>

      <SectionHeader title={t('track.payments')} />
      <Card style={styles.card}>
        <TextField label={t('track.amountPaid')} value={num(amount)} placeholder={num(0)} onChangeText={(text) => setAmount(cleanAmount(text))} keyboardType="decimal-pad" maxLength={15} />
        <PrimaryButton
          kind="soft"
          icon={Plus}
          label={t('track.addPayment')}
          disabled={!(value > 0)}
          onPress={() => {
            dispatch(addPayment({ id: Date.now().toString(36), date: today, amount: value }));
            setAmount('');
          }}
        />
        {payments.length ? (
          <Card style={styles.inner}>
            <ListRow title={t('track.paidThisYear')} value={money(paid)} />
            {due > 0 ? <ListRow title={t('track.stillToPay')} value={money(Math.max(0, due - paid))} /> : null}
            {payments.slice(0, SHOWN).map((x, i, list) => (
              <ListRow
                key={x.id}
                title={money(x.amount)}
                subtitle={i18n.date(x.date)}
                right={<IconButton icon={Trash} label={t('track.removePayment', { name: `${money(x.amount)}, ${i18n.date(x.date)}` })} onPress={() => dispatch(removePayment(x.id))} />}
                last={i === list.length - 1}
              />
            ))}
          </Card>
        ) : null}
      </Card>

      <BottomSheet visible={choosing} onClose={() => setChoosing(false)} title={t('track.nisabDay')}>
        {choosing ? (
          <>
            <DatePicker
              value={since ?? today}
              min={HIJRI_FIRST}
              max={today}
              onChange={(day) => {
                dispatch(setZakatSince(day));
                setChoosing(false);
              }}
            />
            {since ? (
              <PrimaryButton
                kind="soft"
                icon={Trash}
                label={t('track.clearDay')}
                onPress={() => {
                  dispatch(setZakatSince(null));
                  setChoosing(false);
                }}
              />
            ) : null}
          </>
        ) : null}
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  list: { paddingVertical: spacing.xs },
  note: { paddingTop: spacing.md },
  card: { gap: spacing.md },
  inner: { padding: 0 },
});
