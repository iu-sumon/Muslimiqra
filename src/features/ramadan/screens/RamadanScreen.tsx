import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { ProgressCard } from '@/components/cards/ProgressCard';
import { AppText, Card, Checkbox, ListRow, Screen, SegmentedControl, Stepper } from '@/components/common';
import { Hands, Layers, Minus, Moon, MoonStar, Plus } from '@/components/common/icons';
import { isFastingForbidden, nextSunnahFast } from '@/features/calendar/utils/events';
import { useToday } from '@/features/prayer/hooks';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';
import { toEpochDay, type DateKey } from '@/utils/date';
import { toHijri } from '@/utils/hijri';

import { FastingPanel } from '../components/FastingPanel';
import { MonthTab } from '../components/MonthTab';
import { PlanTab } from '../components/PlanTab';
import { RamadanCounter } from '../components/RamadanCounter';
import { RAMADAN_TASKS, setFast, setImsakMinutes, toggleRamadanTask, type FastStatus } from '../slice';
import { getRamadan, ramadanYear } from '../utils/month';

type Tab = 'today' | 'month' | 'plan';

export function RamadanScreen() {
  const { t, hijri: hijriDate } = useI18n();
  const dispatch = useAppDispatch();
  const offset = useAppSelector((s) => s.settings.hijriOffset);
  const log = useAppSelector((s) => s.fasting.log);
  const today = useToday();
  const [tab, setTab] = useState<Tab>('today');

  const hijri = toHijri(today, offset);
  const inRamadan = hijri.month === 9;
  const month = getRamadan(ramadanYear(today, offset), offset);

  const mark = (date: DateKey, status: FastStatus | null) =>
    dispatch(setFast({ date, status, previous: log[date] ?? null, obligatory: toHijri(date, offset).month === 9 }));

  return (
    <Screen title={t('ramadan.title')} subtitle={inRamadan ? t('ramadan.dayOf', { n: hijri.day }) : hijriDate(hijri)}>
      {inRamadan ? <FastingPanel month={month} /> : <RamadanCounter month={month} />}
      <SegmentedControl
        label={t('ramadan.title')}
        options={[
          { value: 'today', label: t('common.today') },
          { value: 'month', label: t('ramadan.monthTab') },
          { value: 'plan', label: t('ramadan.planTab') },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === 'today' ? <TodayTab today={today} eidIn={inRamadan ? toEpochDay(month.eid) - toEpochDay(today) : null} onMark={mark} /> : null}
      {tab === 'month' ? <MonthTab today={today} onMark={mark} /> : null}
      {tab === 'plan' ? <PlanTab month={month} today={today} /> : null}
    </Screen>
  );
}

interface TodayTabProps {
  today: DateKey;
  /** Days until Eid. Null outside Ramadan. */
  eidIn: number | null;
  onMark: (date: DateKey, status: FastStatus | null) => void;
}

function TodayTab({ today, eidIn, onMark }: TodayTabProps) {
  const i18n = useI18n();
  const { t, num } = i18n;
  const dispatch = useAppDispatch();
  const offset = useAppSelector((s) => s.settings.hijriOffset);
  const { log, imsakMinutes } = useAppSelector((s) => s.fasting);
  const owed = useAppSelector((s) => s.qaza.remaining.fast);
  const forbidden = isFastingForbidden(today, offset);
  const sunnah = nextSunnahFast(today, offset);
  const sunnahDays = sunnah ? toEpochDay(sunnah.date) - toEpochDay(today) : 0;

  return (
    <>
      {eidIn === null ? <FastingPanel /> : null}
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
            onChange={(v) => onMark(today, v === 'none' ? null : v)}
          />
        )}
        <AppText variant="caption" color="textSecondary">
          {t('ramadan.missedNote')}
        </AppText>
      </Card>

      {eidIn === null ? null : <RamadanChecklist today={today} />}

      <Card style={styles.list}>
        {eidIn === null ? null : <ListRow icon={MoonStar} title={t('events.eidFitr')} value={eidIn === 1 ? t('common.tomorrow') : t('common.inDays', { n: eidIn })} />}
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
      <AppText variant="caption" color="textSecondary">
        {t('ramadan.moonNote')}
      </AppText>
    </>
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
              aria-checked={checked}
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

const styles = StyleSheet.create({
  stack: { gap: spacing.md },
  list: { paddingVertical: spacing.xs },
  task: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 48 },
});
