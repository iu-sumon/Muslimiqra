import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, BottomSheet, Card, IconButton, ListRow, ProgressBar, Screen, SectionHeader, SwitchRow } from '@/components/common';
import { Check, ChevronLeft, ChevronRight, Minus } from '@/components/common/icons';
import { useToday } from '@/features/prayer/hooks';
import { PRAYERS } from '@/features/prayer/types';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';
import { addDays, type DateKey } from '@/utils/date';

import { Heatmap } from '../components/Heatmap';
import { WeekReport } from '../components/WeekReport';
import { toggleExcused } from '../slice';
import { lastDays, prayerRates, streaks } from '../stats';

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

export function InsightsScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  const today = useToday();
  const log = useAppSelector((s) => s.prayer.log);
  const excused = useAppSelector((s) => s.insights.excused);
  const amal = useAppSelector((s) => s.amal.log);
  const dhikr = useAppSelector((s) => s.tasbih.history);
  const pages = useAppSelector((s) => s.khatm.log);
  const [selected, setSelected] = useState<DateKey | null>(null);

  const { current, best } = streaks(log, excused, today);
  const rates = prayerRates(log, excused, today);
  const week = lastDays(today, 7);
  const tracked = rates.some((r) => r.total > 0);

  return (
    <Screen title={t('insights.title')} subtitle={t('insights.private')}>
      <View style={styles.tiles}>
        <Tile label={t('insights.streak')} value={t('common.days', { n: current })} />
        <Tile label={t('insights.best')} value={t('common.days', { n: best })} />
      </View>

      <Card style={styles.card}>
        <View>
          <AppText variant="title" accessibilityRole="header">
            {t('insights.heatmap')}
          </AppText>
          <AppText variant="caption" color="textSecondary">
            {t('insights.heatmapBody')}
          </AppText>
        </View>
        <Heatmap today={today} onSelect={setSelected} />
      </Card>

      <Card style={styles.card}>
        <View>
          <AppText variant="title" accessibilityRole="header">
            {t('insights.rates')}
          </AppText>
          <AppText variant="caption" color="textSecondary">
            {t(tracked ? 'insights.ratesBody' : 'insights.ratesEmpty')}
          </AppText>
        </View>
        {tracked
          ? rates.map((r) => (
              <View key={r.prayer} style={styles.rate}>
                <AppText variant="label" style={styles.rateName} numberOfLines={1}>
                  {t(`prayer.${r.prayer}`)}
                </AppText>
                <View style={styles.flex}>
                  <ProgressBar value={r.total ? r.done / r.total : 0} height={10} />
                </View>
                <AppText variant="caption" color="textSecondary" align="right" style={styles.rateValue}>
                  {i18n.num(`${r.done}/${r.total}`)}
                </AppText>
              </View>
            ))
          : null}
      </Card>

      <SectionHeader title={t('insights.week')} />
      <View style={styles.tiles}>
        <Tile label={t('insights.prayers')} value={i18n.num(sum(week.map((d) => log[d]?.length ?? 0)))} />
        <Tile label={t('insights.dhikr')} value={i18n.decimal(sum(week.map((d) => sum(Object.values(dhikr[d] ?? {})))))} />
      </View>
      <View style={styles.tiles}>
        <Tile label={t('insights.amal')} value={i18n.num(sum(week.map((d) => amal[d]?.length ?? 0)))} />
        <Tile label={t('insights.pages')} value={i18n.num(sum(week.map((d) => pages[d] ?? 0)))} />
      </View>
      <WeekReport />
      <AppText variant="caption" color="textSecondary">
        {t('insights.note')}
      </AppText>

      <BottomSheet visible={selected !== null} onClose={() => setSelected(null)} title={selected ? i18n.date(selected) : ''}>
        {selected ? <DayDetail day={selected} today={today} onChange={setSelected} /> : null}
      </BottomSheet>
    </Screen>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View accessible style={[styles.tile, { backgroundColor: colors.surface }]}>
      <AppText variant="h1">{value}</AppText>
      <AppText variant="caption" color="textSecondary">
        {label}
      </AppText>
    </View>
  );
}

function DayDetail({ day, today, onChange }: { day: DateKey; today: DateKey; onChange: (day: DateKey) => void }) {
  const i18n = useI18n();
  const { t } = i18n;
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const done = useAppSelector((s) => s.prayer.log[day]);
  const excused = useAppSelector((s) => s.insights.excused.includes(day));
  return (
    <>
      <View style={styles.nav}>
        <IconButton icon={ChevronLeft} label={t('prayer.previousDay')} onPress={() => onChange(addDays(day, -1))} />
        <AppText variant="label" align="center" style={styles.flex}>
          {i18n.weekday(day)}
        </AppText>
        <IconButton icon={ChevronRight} label={t('prayer.nextDay')} disabled={day >= today} onPress={() => onChange(addDays(day, 1))} />
      </View>
      <View>
        {PRAYERS.map((p) => {
          const marked = !!done?.includes(p);
          return (
            <ListRow
              key={p}
              title={t(`prayer.${p}`)}
              value={t(marked ? 'insights.marked' : 'insights.unmarked')}
              right={marked ? <Check size={20} color={colors.accentText} /> : <Minus size={20} color={colors.textSecondary} />}
            />
          );
        })}
        <SwitchRow title={t('insights.excused')} subtitle={t('insights.excusedBody')} value={excused} onChange={() => dispatch(toggleExcused(day))} last />
      </View>
      <AppText variant="caption" color="textSecondary">
        {t('insights.editHint')}
      </AppText>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { gap: spacing.lg },
  tiles: { flexDirection: 'row', gap: spacing.md },
  tile: { flex: 1, borderRadius: radius.lg, padding: spacing.lg },
  rate: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  rateName: { width: 72 },
  rateValue: { minWidth: 44 },
  nav: { flexDirection: 'row', alignItems: 'center' },
});
