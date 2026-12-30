import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { ProgressCard } from '@/components/cards/ProgressCard';
import { AppText, Card, Checkbox, ListRow, Screen, SegmentedControl, Stepper } from '@/components/common';
import { Countdown } from '@/components/common/Countdown';
import { Hands, Layers, Minus, Moon, Plus } from '@/components/common/icons';
import { isFastingForbidden, nextSunnahFast } from '@/features/calendar/utils/events';
import { Sky } from '@/features/prayer/components/Sky';
import { usePrayerMoment } from '@/features/prayer/hooks';
import { getDayTimes } from '@/features/prayer/utils/times';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';
import { addDays, toEpochDay, type DateKey } from '@/utils/date';
import { fromHijri, hijriMonthLength, toHijri } from '@/utils/hijri';

import { RAMADAN_TASKS, setFast, setImsakMinutes, toggleRamadanTask, type FastStatus } from '../slice';

const NEXT_STATUS: Record<'none' | FastStatus, FastStatus | null> = { none: 'kept', kept: 'missed', missed: null };

export function RamadanScreen() {
  const i18n = useI18n();
  const { t, num } = i18n;
  const dispatch = useAppDispatch();
  const offset = useAppSelector((s) => s.settings.hijriOffset);
  const { log, imsakMinutes } = useAppSelector((s) => s.fasting);
  const owed = useAppSelector((s) => s.qaza.remaining.fast);
  const { today } = usePrayerMoment();

  const hijri = toHijri(today, offset);
  const inRamadan = hijri.month === 9;
  const year = hijri.month > 9 ? hijri.year + 1 : hijri.year;
  const start = fromHijri({ year, month: 9, day: 1 }, offset);
  const days = Array.from({ length: hijriMonthLength(year, 9) }, (_, i) => addDays(start, i));
  const kept = days.filter((d) => log[d] === 'kept').length;
  const forbidden = isFastingForbidden(today, offset);
  const sunnah = nextSunnahFast(today, offset);
  const sunnahDays = sunnah ? toEpochDay(sunnah.date) - toEpochDay(today) : 0;

  const mark = (date: DateKey, status: FastStatus | null) =>
    dispatch(setFast({ date, status, previous: log[date] ?? null, obligatory: toHijri(date, offset).month === 9 }));

  return (
    <Screen
      title={t('ramadan.title')}
      subtitle={inRamadan ? t('ramadan.dayOf', { n: hijri.day }) : t('ramadan.daysLeft', { n: toEpochDay(days[0] ?? today) - toEpochDay(today) })}
    >
      <Sky style={styles.hero}>
        <FastingHero />
      </Sky>

      <Card style={styles.stack}>
        <AppText variant="title">{t('ramadan.todayFast')}</AppText>
        {forbidden ? (
          <AppText color="textSecondary">{t('ramadan.forbidden')}</AppText>
        ) : (
          <SegmentedControl
            label={t('ramadan.todayFast')}
            options={[
              { value: 'none', label: t('ramadan.notSet') },
              { value: 'kept', label: t('ramadan.kept') },
              { value: 'missed', label: t('ramadan.missed') },
            ]}
            value={log[today] ?? 'none'}
            onChange={(v) => mark(today, v === 'none' ? null : v)}
          />
        )}
        <AppText variant="caption" color="textSecondary">
          {t('ramadan.missedNote')}
        </AppText>
      </Card>

      {inRamadan ? <RamadanChecklist today={today} /> : null}

      <Card style={styles.list}>
        {sunnah ? (
          <ListRow
            icon={Moon}
            title={t(`sunnahFasts.${sunnah.id}`)}
            subtitle={t('ramadan.nextSunnah')}
            value={sunnahDays === 0 ? t('common.today') : sunnahDays === 1 ? t('common.tomorrow') : i18n.dateShort(sunnah.date)}
          />
        ) : null}
        <ListRow icon={Layers} title={t('ramadan.owed')} value={num(owed)} onPress={() => router.push('/qaza')} />
        <ListRow icon={Hands} title={t('ramadan.duas')} onPress={() => router.push('/dua/fasting')} />
        <ListRow
          title={t('ramadan.imsakSetting')}
          last
          right={
            <Stepper
              value={t('common.minutes', { n: imsakMinutes })}
              decreaseIcon={Minus}
              increaseIcon={Plus}
              decreaseLabel={`${t('ramadan.imsakSetting')}: ${t('common.decrease')}`}
              increaseLabel={`${t('ramadan.imsakSetting')}: ${t('common.increase')}`}
              canDecrease={imsakMinutes > 0}
              canIncrease={imsakMinutes < 30}
              onChange={(by) => dispatch(setImsakMinutes(imsakMinutes + by))}
            />
          }
        />
      </Card>

      <ProgressCard title={t('ramadan.calendar', { year })} detail={t('ramadan.progress', { kept, total: days.length })} value={kept / days.length}>
        <RamadanTable days={days} today={today} log={log} onMark={mark} />
        <AppText variant="caption" color="textSecondary">
          {t('ramadan.tapDay')}
        </AppText>
      </ProgressCard>
      <AppText variant="caption" color="textSecondary">
        {t('ramadan.moonNote')}
      </AppText>
    </Screen>
  );
}

/** Counts down to iftar during the day and to the end of suhoor at night. */
function FastingHero() {
  const i18n = useI18n();
  const { t } = i18n;
  const { colors } = useTheme();
  const { location, calculation } = useAppSelector((s) => s.prayer);
  const imsakMinutes = useAppSelector((s) => s.fasting.imsakMinutes);
  const { today, next, times } = usePrayerMoment();
  // The next prayer is Dhuhr, Asr or Maghrib exactly while a fast is under way.
  const fasting = next === 'dhuhr' || next === 'asr' || next === 'maghrib';
  const afterIftar = next === 'isha' || new Date() >= times.maghrib;
  const day = !fasting && afterIftar ? addDays(today, 1) : today;
  const shown = getDayTimes(location, calculation, day);
  const imsak = new Date(shown.fajr.getTime() - imsakMinutes * 60_000);

  const cells = [
    { label: t('ramadan.imsak'), at: imsak },
    { label: t('ramadan.suhoor'), at: shown.fajr },
    { label: t('ramadan.iftar'), at: shown.maghrib },
  ];
  return (
    <View style={styles.heroBody}>
      <AppText variant="label" color="textSecondary">
        {t(fasting ? 'ramadan.iftarIn' : 'ramadan.suhoorEnds')}
      </AppText>
      <Countdown to={fasting ? shown.maghrib : shown.fajr} />
      <View style={[styles.cells, { borderTopColor: colors.border }]}>
        {cells.map((c) => (
          <View key={c.label} style={styles.cell}>
            <AppText variant="caption" color="textSecondary" align="center">
              {c.label}
            </AppText>
            <AppText variant="title" align="center">
              {i18n.time(c.at, location.tz)}
            </AppText>
          </View>
        ))}
      </View>
      <AppText variant="caption" color="textSecondary">
        {i18n.pick(location)}, {i18n.dateShort(day)}
      </AppText>
    </View>
  );
}

function RamadanChecklist({ today }: { today: DateKey }) {
  const { t } = useI18n();
  const haptics = useHaptics();
  const dispatch = useAppDispatch();
  const done = useAppSelector((s) => s.fasting.tasks[today]);
  const count = done?.length ?? 0;
  return (
    <ProgressCard title={t('ramadan.checklist')} detail={t('home.amalDone', { done: count, total: RAMADAN_TASKS.length })} value={count / RAMADAN_TASKS.length}>
      <View>
        {RAMADAN_TASKS.map((task) => {
          const checked = !!done?.includes(task);
          return (
            <Pressable
              key={task}
              accessibilityRole="checkbox"
              accessibilityState={{ checked }}
              onPress={() => {
                if (checked) haptics.tap();
                else haptics.success();
                dispatch(toggleRamadanTask({ date: today, task }));
              }}
              style={styles.task}
            >
              <Checkbox checked={checked} />
              <AppText variant="label" color={checked ? 'textSecondary' : 'text'}>
                {t(`ramadanTasks.${task}`)}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </ProgressCard>
  );
}

interface RamadanTableProps {
  days: DateKey[];
  today: DateKey;
  log: Record<DateKey, FastStatus>;
  onMark: (date: DateKey, status: FastStatus | null) => void;
}

function RamadanTable({ days, today, log, onMark }: RamadanTableProps) {
  const i18n = useI18n();
  const { t, num } = i18n;
  const { colors } = useTheme();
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
        const label = t(status ? `ramadan.${status}` : 'ramadan.notSet');
        return (
          <Pressable
            key={day}
            accessibilityRole="button"
            accessibilityLabel={`${num(i + 1)}, ${i18n.dateShort(day)}, ${label}`}
            accessibilityState={{ disabled: future }}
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

const styles = StyleSheet.create({
  flex: { flex: 1 },
  stack: { gap: spacing.md },
  list: { paddingVertical: spacing.xs },
  hero: { borderRadius: radius.xl, padding: spacing.xl },
  heroBody: { alignItems: 'center', gap: spacing.xs },
  cells: { flexDirection: 'row', alignSelf: 'stretch', borderTopWidth: 1, paddingVertical: spacing.md, marginTop: spacing.md },
  cell: { flex: 1 },
  task: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 48 },
  tableRow: { flexDirection: 'row', alignItems: 'center', minHeight: 44, borderRadius: radius.sm, paddingHorizontal: spacing.xs },
  dayNumber: { width: 30 },
  timeCell: { width: 58 },
  status: { width: 34, alignItems: 'center' },
  missed: { width: 20, height: 20, borderRadius: 10, borderWidth: 5 },
});
