import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { AppText, Card, IconButton, ListRow, Screen, SectionHeader, Stepper } from '@/components/common';
import { ChevronLeft, ChevronRight, Minus, Plus, Reset } from '@/components/common/icons';
import { useToday } from '@/features/prayer/hooks';
import { updateSettings } from '@/features/settings/slice';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';
import { addDays, parseDateKey, toEpochDay, weekdayOf, type DateKey } from '@/utils/date';
import { fromHijri, hijriMonthLength, shiftHijriMonth, toHijri } from '@/utils/hijri';

import { ConvertDate } from '../components/ConvertDate';
import { OwnDays } from '../components/OwnDays';
import { nextOccurrence } from '../utils/ownDays';
import { eventsOn, upcomingEvents } from '../utils/events';

export function CalendarScreen() {
  const i18n = useI18n();
  const { t, num } = i18n;
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const today = useToday();
  const offset = useAppSelector((s) => s.settings.hijriOffset);
  const [selected, setSelected] = useState<DateKey>(today);
  const [view, setView] = useState(() => {
    const { year, month } = toHijri(today, offset);
    return { year, month };
  });

  const { days, blanks } = useMemo(() => {
    const start = fromHijri({ ...view, day: 1 }, offset);
    const length = hijriMonthLength(view.year, view.month);
    return { days: Array.from({ length }, (_, i) => addDays(start, i)), blanks: weekdayOf(start) };
  }, [view, offset]);
  const ownDays = useAppSelector((s) => s.calendar.days);
  // The own days that fall in the month on screen.
  const own = useMemo(() => {
    const found = new Map<DateKey, string[]>();
    for (const x of ownDays) {
      const on = days[0] ? nextOccurrence(x, days[0], offset) : null;
      if (on && on <= (days[days.length - 1] ?? '')) found.set(on, [...(found.get(on) ?? []), x.title]);
    }
    return found;
  }, [ownDays, days, offset]);
  const events = useMemo(() => upcomingEvents(today, offset), [today, offset]);

  const first = parseDateKey(days[0] ?? today);
  const last = parseDateKey(days[days.length - 1] ?? today);
  const gregorian =
    first.month === last.month
      ? `${i18n.monthName(first.month)} ${num(first.year)}`
      : `${i18n.monthName(first.month)} – ${i18n.monthName(last.month)} ${num(last.year)}`;
  const selectedEvents = [...eventsOn(selected, offset).map((e) => t(`events.${e}`)), ...(own.get(selected) ?? [])];

  const show = (date: DateKey) => {
    const { year, month } = toHijri(date, offset);
    setSelected(date);
    setView({ year, month });
  };

  return (
    <Screen title={t('calendar.title')} right={<IconButton icon={Reset} tone="surface" label={t('calendar.goToday')} onPress={() => show(today)} />}>
      <Card style={styles.card}>
        <View style={styles.month}>
          <IconButton icon={ChevronLeft} label={t('prayer.previousMonth')} onPress={() => setView((v) => shiftHijriMonth(v.year, v.month, -1))} />
          <View style={styles.flex}>
            <AppText variant="h2" align="center" accessibilityLiveRegion="polite">
              {i18n.hijriMonth(view.month)} {num(view.year)}
            </AppText>
            <AppText variant="caption" color="textSecondary" align="center">
              {gregorian}
            </AppText>
          </View>
          <IconButton icon={ChevronRight} label={t('prayer.nextMonth')} onPress={() => setView((v) => shiftHijriMonth(v.year, v.month, 1))} />
        </View>
        <View style={styles.grid}>
          {i18n.weekdaysShort.map((d) => (
            <AppText key={d} variant="caption" color="textSecondary" align="center" numberOfLines={1} maxFontSizeMultiplier={1.1} style={styles.cell}>
              {d}
            </AppText>
          ))}
          {Array.from({ length: blanks }, (_, i) => (
            <View key={`blank${i}`} style={styles.cell} />
          ))}
          {days.map((day, i) => {
            const isToday = day === today;
            const isSelected = day === selected;
            const marks = eventsOn(day, offset);
            const names = [...marks.map((e) => t(`events.${e}`)), ...(own.get(day) ?? [])].join(', ');
            return (
              <Pressable
                key={day}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`${num(i + 1)} ${i18n.hijriMonth(view.month)}, ${i18n.date(day)}${names ? `, ${names}` : ''}`}
                onPress={() => setSelected(day)}
                style={[styles.cell, styles.dayCell, isSelected && { borderColor: colors.accentText }, isToday && { backgroundColor: colors.accent }]}
              >
                <AppText variant="title" maxFontSizeMultiplier={1.1} style={isToday && { color: colors.onAccent }}>
                  {num(i + 1)}
                </AppText>
                <AppText maxFontSizeMultiplier={1.1} style={[styles.gregorian, { color: isToday ? colors.onAccent : colors.textSecondary }]}>
                  {num(parseDateKey(day).day)}
                </AppText>
                <View style={[styles.dot, names !== '' && { backgroundColor: isToday ? colors.onAccent : colors.accentText }]} />
              </Pressable>
            );
          })}
        </View>
      </Card>

      <Card>
        <AppText variant="title">{i18n.hijri(toHijri(selected, offset))}</AppText>
        <AppText variant="caption" color="textSecondary">
          {i18n.weekday(selected)}, {i18n.date(selected)}
        </AppText>
        <AppText color={selectedEvents.length ? 'accentText' : 'textSecondary'} style={styles.events}>
          {selectedEvents.length ? selectedEvents.join(', ') : t('calendar.noEvents')}
        </AppText>
      </Card>

      <ConvertDate />

      <SectionHeader title={t('calendar.events')} />
      <Card style={styles.list}>
        {events.map((e, i) => {
          const n = toEpochDay(e.date) - toEpochDay(today);
          return (
            <ListRow
              key={`${e.id}${e.date}`}
              title={t(`events.${e.id}`)}
              subtitle={`${i18n.date(e.date)}, ${i18n.weekday(e.date)}`}
              value={n === 0 ? t('common.today') : n === 1 ? t('common.tomorrow') : t('common.inDays', { n })}
              onPress={() => (e.id === 'ramadan' ? router.push('/ramadan') : show(e.date))}
              last={i === events.length - 1}
            />
          );
        })}
      </Card>

      <OwnDays day={selected} onShow={show} />

      <Card style={styles.list}>
        <ListRow
          title={t('calendar.adjust')}
          last
          right={
            <Stepper
              value={t('calendar.offset', { n: offset > 0 ? `+${offset}` : offset })}
              decreaseIcon={Minus}
              increaseIcon={Plus}
              decreaseLabel={`${t('calendar.adjust')}: ${t('common.decrease')}`}
              increaseLabel={`${t('calendar.adjust')}: ${t('common.increase')}`}
              canDecrease={offset > -2}
              canIncrease={offset < 2}
              onChange={(by) => dispatch(updateSettings({ hijriOffset: offset + by }))}
            />
          }
        />
        <AppText variant="caption" color="textSecondary" style={styles.note}>
          {t('calendar.adjustBody')}
        </AppText>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { paddingHorizontal: spacing.sm },
  month: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  // Slightly under a seventh. Android rounds an exact seventh up, and the seventh day then wraps.
  cell: { width: '14.28%', alignItems: 'center' },
  dayCell: { minHeight: 58, justifyContent: 'center', borderRadius: radius.md, borderWidth: 1.5, borderColor: 'transparent' },
  gregorian: { fontSize: 12, lineHeight: 16 },
  dot: { width: 5, height: 5, borderRadius: 3 },
  events: { marginTop: spacing.sm },
  list: { paddingVertical: spacing.xs },
  note: { paddingBottom: spacing.md },
});
