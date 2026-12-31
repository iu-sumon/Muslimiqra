import { useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';

import { AppText, ArabicText, Card, Checkbox, IconButton, ListRow, ProgressBar, SegmentedControl } from '@/components/common';
import { Book, ChevronLeft, ChevronRight, Star } from '@/components/common/icons';
import { getDayTimes } from '@/features/prayer/utils/times';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';
import type { DateKey } from '@/utils/date';

import { QADR_DUA } from '../data';
import { toggleNight, type FastStatus } from '../slice';
import { fastStats, getRamadan, lastTenNights, ramadanYear, type RamadanMonth } from '../utils/month';

const NEXT_STATUS: Record<'none' | FastStatus, FastStatus | null> = { none: 'kept', kept: 'missed', missed: null };
/** How many earlier years can be looked up. */
const YEARS_BACK = 5;

interface MonthProps {
  today: DateKey;
  onMark: (date: DateKey, status: FastStatus | null) => void;
}

export function MonthTab({ today, onMark }: MonthProps) {
  const { t, num } = useI18n();
  const offset = useAppSelector((s) => s.settings.hijriOffset);
  const log = useAppSelector((s) => s.fasting.log);
  const [shift, setShift] = useState(0);
  const [view, setView] = useState<'fasts' | 'times'>('fasts');
  const month = getRamadan(ramadanYear(today, offset) + shift, offset);
  const { days } = month;
  const stats = fastStats(days, log, today);
  const tiles = [
    { label: t('ramadan.kept'), value: stats.kept },
    { label: t('ramadan.missedShort'), value: stats.missed },
    { label: t('ramadan.streak'), value: stats.streak },
    { label: t('ramadan.ahead'), value: stats.ahead },
  ];

  return (
    <>
      <Card style={styles.card}>
        <View style={styles.header}>
          <IconButton icon={ChevronLeft} label={t('ramadan.previousYear')} disabled={shift <= -YEARS_BACK} onPress={() => setShift(shift - 1)} />
          <View style={styles.flex}>
            <AppText variant="h2" align="center" accessibilityRole="header">
              {t('ramadan.name', { year: month.year })}
            </AppText>
            <AppText variant="caption" color="textSecondary" align="center">
              {t('ramadan.progress', { kept: stats.kept, total: days.length })}
            </AppText>
          </View>
          <IconButton icon={ChevronRight} label={t('ramadan.nextYear')} disabled={shift >= 1} onPress={() => setShift(shift + 1)} />
        </View>
        <ProgressBar value={stats.kept / days.length} />
        <View style={styles.tiles}>
          {tiles.map((x) => (
            <Tile key={x.label} label={x.label} value={num(x.value)} />
          ))}
        </View>
        <SegmentedControl
          label={t('ramadan.calendar', { year: month.year })}
          options={[
            { value: 'fasts', label: t('ramadan.fasts') },
            { value: 'times', label: t('ramadan.times') },
          ]}
          value={view}
          onChange={setView}
        />
        {view === 'fasts' ? <FastGrid days={days} today={today} log={log} onMark={onMark} /> : <TimesTable days={days} today={today} log={log} onMark={onMark} />}
        <AppText variant="caption" color="textSecondary">
          {t('ramadan.tapDay')}
        </AppText>
      </Card>
      <LastTen month={month} today={today} />
      <AppText variant="caption" color="textSecondary">
        {t('ramadan.moonNote')}
      </AppText>
    </>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} style={[styles.tile, { backgroundColor: colors.elevated }]}>
      <AppText variant="h2" align="center" maxFontSizeMultiplier={1.2}>
        {value}
      </AppText>
      <AppText variant="caption" color="textSecondary" align="center" numberOfLines={1} maxFontSizeMultiplier={1.15}>
        {label}
      </AppText>
    </View>
  );
}

interface DaysProps extends MonthProps {
  days: DateKey[];
  log: Record<DateKey, FastStatus>;
}

function useDayLabel() {
  const i18n = useI18n();
  return (day: DateKey, i: number, status?: FastStatus) => `${i18n.num(i + 1)}, ${i18n.dateShort(day)}, ${i18n.t(status ? `ramadan.${status}` : 'ramadan.notSet')}`;
}

/** One circle for each fast. */
function FastGrid({ days, today, log, onMark }: DaysProps) {
  const { t, num } = useI18n();
  const { colors } = useTheme();
  const label = useDayLabel();
  const narrow = useWindowDimensions().width < 365;
  const look = {
    kept: { backgroundColor: colors.accent, borderColor: colors.accent, color: colors.onAccent },
    missed: { backgroundColor: colors.dangerSoft, borderColor: colors.danger, color: colors.danger },
    none: { backgroundColor: colors.elevated, borderColor: colors.elevated, color: colors.text },
  };
  return (
    <View style={styles.gridBox}>
      <View style={styles.grid}>
        {days.map((day, i) => {
          const status = log[day];
          const { color, ...circle } = look[status ?? 'none'];
          return (
            <Pressable
              key={day}
              accessibilityRole="button"
              accessibilityLabel={label(day, i, status)}
              disabled={day > today}
              onPress={() => onMark(day, NEXT_STATUS[status ?? 'none'])}
              style={({ pressed }) => [styles.dayCell, day > today && styles.future, pressed && styles.pressed]}
            >
              <View style={[styles.day, narrow && styles.smallDay, circle, day === today && { borderColor: colors.accentText }]}>
                <AppText variant="label" maxFontSizeMultiplier={1.2} style={{ color }}>
                  {num(i + 1)}
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </View>
      <View aria-hidden style={styles.legend}>
        {(['kept', 'missed', 'none'] as const).map((k) => (
          <View key={k} style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: look[k].backgroundColor, borderColor: look[k].borderColor }]} />
            <AppText variant="caption" color="textSecondary">
              {t(k === 'none' ? 'ramadan.notSet' : k === 'missed' ? 'ramadan.missedShort' : 'ramadan.kept')}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}

function TimesTable({ days, today, log, onMark }: DaysProps) {
  const i18n = useI18n();
  const { t, num } = i18n;
  const { colors } = useTheme();
  const label = useDayLabel();
  const { location, calculation } = useAppSelector((s) => s.prayer);
  return (
    <View>
      <View style={styles.tableRow}>
        <View style={styles.dayNumber} />
        <View style={styles.flex} />
        <AppText variant="caption" color="textSecondary" align="center" style={styles.timeCell}>
          {t('prayer.fajr')}
        </AppText>
        <AppText variant="caption" color="textSecondary" align="center" style={styles.timeCell}>
          {t('ramadan.iftar')}
        </AppText>
        <View style={styles.status} />
      </View>
      {days.map((day, i) => {
        const times = getDayTimes(location, calculation, day);
        const status = log[day];
        const future = day > today;
        return (
          <Pressable
            key={day}
            accessibilityRole="button"
            accessibilityLabel={label(day, i, status)}
            disabled={future}
            onPress={() => onMark(day, NEXT_STATUS[status ?? 'none'])}
            style={[styles.tableRow, day === today && { backgroundColor: colors.accentSoft }]}
          >
            <AppText variant="label" color="accentText" style={styles.dayNumber}>
              {num(i + 1)}
            </AppText>
            <AppText variant="caption" color="textSecondary" numberOfLines={1} style={styles.flex}>
              {i18n.dateShort(day)}
            </AppText>
            <AppText variant="label" align="center" style={styles.timeCell}>
              {i18n.time(times.fajr, location.tz)}
            </AppText>
            <AppText variant="label" align="center" style={styles.timeCell}>
              {i18n.time(times.maghrib, location.tz)}
            </AppText>
            <View style={styles.status}>
              {status === 'missed' ? <View style={[styles.missed, { borderColor: colors.danger }]} /> : future ? null : <Checkbox checked={status === 'kept'} size={20} />}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

/** The nights among which Laylatul Qadr is looked for. */
function LastTen({ month, today }: { month: RamadanMonth; today: DateKey }) {
  const i18n = useI18n();
  const { t, num } = i18n;
  const { colors } = useTheme();
  const haptics = useHaptics();
  const dispatch = useAppDispatch();
  const done = useAppSelector((s) => s.fasting.nights);
  return (
    <Card style={styles.card}>
      <View>
        <AppText variant="h2" accessibilityRole="header">
          {t('ramadan.lastTen')}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {t('ramadan.lastTenBody')}
        </AppText>
      </View>
      <View style={styles.grid}>
        {lastTenNights(month.days).map((n) => {
          const checked = done.includes(n.evening);
          const ahead = n.evening > today;
          return (
            <Pressable
              key={n.number}
              accessibilityRole="checkbox"
              aria-checked={checked}
              accessibilityLabel={t('ramadan.night', { n: n.number, date: i18n.dateShort(n.evening) })}
              disabled={ahead}
              onPress={() => {
                if (checked) haptics.tap();
                else haptics.success();
                dispatch(toggleNight(n.evening));
              }}
              style={({ pressed }) => [styles.nightCell, pressed && styles.pressed]}
            >
              <View style={[styles.night, { backgroundColor: checked ? colors.accent : colors.elevated, borderColor: n.odd ? colors.accentText : 'transparent' }]}>
                <AppText variant="title" maxFontSizeMultiplier={1.2} style={{ color: checked ? colors.onAccent : colors.text }}>
                  {num(n.number)}
                </AppText>
                <Star size={13} color={checked ? colors.onAccent : colors.accentText} fill={checked ? colors.onAccent : colors.accentText} opacity={n.odd ? 1 : 0} />
              </View>
              <AppText variant="caption" color="textSecondary" align="center" maxFontSizeMultiplier={1.1} style={styles.nightDate}>
                {i18n.dateShort(n.evening)}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      <AppText variant="caption" color="textSecondary">
        {t('ramadan.oddNote')}
      </AppText>
      <View style={[styles.dua, { backgroundColor: colors.elevated }]}>
        <AppText variant="label" color="accentText">
          {t('ramadan.qadrDua')}
        </AppText>
        <ArabicText size={25}>{QADR_DUA.ar}</ArabicText>
        <AppText selectable>{i18n.pick(QADR_DUA)}</AppText>
        <AppText variant="caption" color="textSecondary">
          {t('common.source')}: {t('ramadan.qadrSource')}
        </AppText>
      </View>
      <ListRow icon={Book} title={t('ramadan.surahQadr')} onPress={() => router.push('/quran/97')} last />
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { gap: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  tiles: { flexDirection: 'row', gap: spacing.sm },
  tile: { flex: 1, borderRadius: radius.md, paddingVertical: spacing.sm, paddingHorizontal: 2 },
  gridBox: { gap: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.sm },
  dayCell: { width: `${100 / 6}%`, alignItems: 'center' },
  day: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  smallDay: { width: 38, height: 38 },
  future: { opacity: 0.45 },
  pressed: { opacity: 0.6 },
  legend: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: spacing.lg },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 12, height: 12, borderRadius: 6, borderWidth: 2 },
  tableRow: { flexDirection: 'row', alignItems: 'center', minHeight: 44, borderRadius: radius.sm, paddingHorizontal: spacing.xs },
  dayNumber: { width: 30 },
  timeCell: { width: 58 },
  status: { width: 34, alignItems: 'center' },
  missed: { width: 20, height: 20, borderRadius: 10, borderWidth: 5 },
  nightCell: { width: '19.9%', alignItems: 'center', gap: 2 },
  night: { width: 50, height: 58, borderRadius: radius.md, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  nightDate: { fontSize: 11, lineHeight: 18 },
  dua: { borderRadius: radius.lg, padding: spacing.lg, gap: spacing.sm },
});
