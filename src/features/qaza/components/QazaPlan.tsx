import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Tiles } from '@/components/cards/Tiles';
import { AppText, BottomSheet, Card, PrimaryButton, SwitchRow } from '@/components/common';
import { Calculator } from '@/components/common/icons';
import { CountRow } from '@/components/forms/CountRow';
import { useToday } from '@/features/prayer/hooks';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';

import { finishDate, missedDays, type MissedSpan } from '../plan';
import { addQazaDays, MAX_PER_DAY, setQazaPerDay } from '../slice';

const LIMITS: Record<keyof MissedSpan, number> = { years: 70, months: 11, excused: 15 };

/** When everything will be made up at a chosen pace, and an estimate for those who do not know how much they owe. */
export function QazaPlan() {
  const i18n = useI18n();
  const { t } = i18n;
  const dispatch = useAppDispatch();
  const today = useToday();
  const { remaining, perDay } = useAppSelector((s) => s.qaza);
  const [open, setOpen] = useState(false);
  const end = finishDate(remaining, perDay, today);
  return (
    <Card style={styles.card}>
      <AppText variant="h2" accessibilityRole="header">
        {t('track.qazaPlan')}
      </AppText>
      <CountRow label={t('track.qazaPerDay')} value={perDay} min={1} max={MAX_PER_DAY} onChange={(n) => dispatch(setQazaPerDay(n))} />
      {end ? (
        <Tiles
          items={[
            { label: t('track.timeNeeded'), value: t('common.days', { n: end.days }) },
            { label: t('track.finishes'), value: i18n.date(end.date) },
          ]}
        />
      ) : null}
      <PrimaryButton kind="soft" icon={Calculator} label={t('track.qazaEstimate')} onPress={() => setOpen(true)} />
      <BottomSheet visible={open} onClose={() => setOpen(false)} title={t('track.qazaEstimate')}>
        {open ? <Estimate onDone={() => setOpen(false)} /> : null}
      </BottomSheet>
    </Card>
  );
}

function Estimate({ onDone }: { onDone: () => void }) {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const [span, setSpan] = useState<MissedSpan>({ years: 0, months: 0, excused: 0 });
  const [witr, setWitr] = useState(true);
  const days = missedDays(span);
  const labels: Record<keyof MissedSpan, string> = { years: t('track.years'), months: t('track.months'), excused: t('track.excused') };
  return (
    <>
      <AppText color="textSecondary">{t('track.estimateBody')}</AppText>
      {(['years', 'months', 'excused'] as const).map((k) => (
        <CountRow key={k} label={labels[k]} value={span[k]} min={0} max={LIMITS[k]} onChange={(n) => setSpan({ ...span, [k]: n })} />
      ))}
      <SwitchRow title={t('track.withWitr')} value={witr} onChange={setWitr} last />
      <AppText variant="title">{t('track.estimateTotal', { n: days, total: days * (witr ? 6 : 5) })}</AppText>
      <PrimaryButton
        label={t('track.addToQaza')}
        disabled={!days}
        onPress={() => {
          dispatch(addQazaDays({ days, witr }));
          onDone();
        }}
      />
      <AppText variant="caption" color="textSecondary">
        {t('track.estimateNote')}
      </AppText>
    </>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.md } });
