import { Pressable, StyleSheet, View } from 'react-native';
import { router, type Href } from 'expo-router';

import { ProgressCard } from '@/components/cards/ProgressCard';
import { AppText, Card, Checkbox, IconButton, ListRow, PrimaryButton, Stepper, SwitchRow } from '@/components/common';
import { AlarmClock, BookCheck, ChevronRight, Minus, Plus } from '@/components/common/icons';
import { TextField } from '@/components/forms/TextField';
import { TOTAL_PAGES } from '@/features/khatm/plan';
import { startKhatm } from '@/features/khatm/slice';
import { toggleReminder } from '@/features/notifications/slice';
import { cleanAmount, formatMoney } from '@/features/zakat/calculate';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';
import type { DateKey } from '@/utils/date';

import { MAX_KHATMS, MAX_PEOPLE, PREPARATIONS, setFitra, setKhatms, togglePreparation, type Preparation } from '../slice';
import { khatmShare, type RamadanMonth } from '../utils/month';

const LINKS: Partial<Record<Preparation, Href>> = {
  qaza: '/qaza',
  quran: '/quran',
  duas: '/dua/fasting',
  rules: '/learning/lesson/fasting',
  zakat: '/zakat',
};

interface PlanProps {
  month: RamadanMonth;
  today: DateKey;
}

export function PlanTab({ month, today }: PlanProps) {
  return (
    <>
      <Preparations year={month.year} />
      <QuranPlan month={month} today={today} />
      <SuhoorReminder />
      <Fitra />
    </>
  );
}

function Preparations({ year }: { year: number }) {
  const { t, num } = useI18n();
  const haptics = useHaptics();
  const dispatch = useAppDispatch();
  const saved = useAppSelector((s) => s.fasting.preparation);
  const owed = useAppSelector((s) => s.qaza.remaining.fast);
  // The list starts afresh for each Ramadan.
  const done = saved.year === year ? saved.done : [];
  return (
    <ProgressCard title={t('ramadan.prepare')} detail={t('home.amalDone', { done: done.length, total: PREPARATIONS.length })} value={done.length / PREPARATIONS.length}>
      <View>
        {PREPARATIONS.map((item) => {
          const checked = done.includes(item);
          const href = LINKS[item];
          const label = t(`ramadanPrep.${item}`);
          return (
            <View key={item} style={styles.row}>
              <Pressable
                accessibilityRole="checkbox"
                aria-checked={checked}
                accessibilityLabel={label}
                onPress={() => {
                  if (checked) haptics.tap();
                  else haptics.success();
                  dispatch(togglePreparation({ year, item }));
                }}
                style={styles.check}
              >
                <Checkbox checked={checked} />
                <View style={styles.flex}>
                  <AppText variant="label" color={checked ? 'textSecondary' : 'text'}>
                    {label}
                  </AppText>
                  {item === 'qaza' && owed ? (
                    <AppText variant="caption" color="textSecondary">
                      {t('ramadan.owed')}: {num(owed)}
                    </AppText>
                  ) : null}
                </View>
              </Pressable>
              {href ? <IconButton icon={ChevronRight} label={t('ramadan.openPage', { name: label })} onPress={() => router.push(href)} /> : null}
            </View>
          );
        })}
      </View>
    </ProgressCard>
  );
}

/** How many pages a day finish the Quran within the month. */
function QuranPlan({ month, today }: PlanProps) {
  const { t, num } = useI18n();
  const dispatch = useAppDispatch();
  const khatms = useAppSelector((s) => s.fasting.khatms);
  const khatm = useAppSelector((s) => s.khatm);
  const last = month.days[month.days.length - 1]!;
  const left = month.days.filter((d) => d >= today).length;
  const { perDay, perPrayer } = khatmShare(khatms, left);
  const canStart = khatm.start === null && month.days[0]! <= today;
  return (
    <Card style={styles.card}>
      <AppText variant="h2" accessibilityRole="header">
        {t('ramadan.quranPlan')}
      </AppText>
      <View style={styles.between}>
        <AppText variant="label" style={styles.flex}>
          {t('ramadan.khatms')}
        </AppText>
        <Stepper
          value={num(khatms)}
          decreaseIcon={Minus}
          increaseIcon={Plus}
          decreaseLabel={`${t('ramadan.khatms')}: ${t('common.decrease')}`}
          increaseLabel={`${t('ramadan.khatms')}: ${t('common.increase')}`}
          canDecrease={khatms > 1}
          canIncrease={khatms < MAX_KHATMS}
          onChange={(by) => dispatch(setKhatms(khatms + by))}
        />
      </View>
      <View style={styles.pair}>
        <Fact value={t('ramadan.pages', { n: perDay })} label={t('ramadan.perDay')} />
        <Fact value={t('ramadan.pages', { n: perPrayer })} label={t('ramadan.perPrayer')} />
      </View>
      {canStart ? <PrimaryButton kind="soft" label={t('ramadan.startKhatm')} onPress={() => dispatch(startKhatm({ start: today, end: last, page: 0 }))} /> : null}
      <ListRow icon={BookCheck} title={t('khatm.title')} value={khatm.start ? `${num(khatm.page)}/${num(TOTAL_PAGES)}` : undefined} onPress={() => router.push('/khatm')} last />
    </Card>
  );
}

function Fact({ value, label }: { value: string; label: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.fact, { backgroundColor: colors.accentSoft }]}>
      <AppText variant="title" align="center" color="accentText">
        {value}
      </AppText>
      <AppText variant="caption" color="textSecondary" align="center">
        {label}
      </AppText>
    </View>
  );
}

function SuhoorReminder() {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const { enabled, reminders } = useAppSelector((s) => s.notifications);
  return (
    <Card style={styles.list}>
      <SwitchRow
        icon={AlarmClock}
        title={t('ramadan.remindSuhoor')}
        subtitle={t('ramadan.remindSuhoorBody')}
        value={enabled && reminders.suhoor}
        onChange={(on) => {
          if (reminders.suhoor !== on) dispatch(toggleReminder('suhoor'));
          // Reminders need permission first, which is asked for on their own page.
          if (on && !enabled) router.push('/settings/notifications');
        }}
        last
      />
    </Card>
  );
}

/** Multiplies the local rate, which the user enters, by the people in the family. */
function Fitra() {
  const { t, num, lang } = useI18n();
  const dispatch = useAppDispatch();
  const { people, rate } = useAppSelector((s) => s.fasting.fitra);
  return (
    <Card style={styles.card}>
      <AppText variant="h2" accessibilityRole="header">
        {t('ramadan.fitra')}
      </AppText>
      <View style={styles.between}>
        <AppText variant="label" style={styles.flex}>
          {t('ramadan.people')}
        </AppText>
        <Stepper
          value={num(people)}
          decreaseIcon={Minus}
          increaseIcon={Plus}
          decreaseLabel={`${t('ramadan.people')}: ${t('common.decrease')}`}
          increaseLabel={`${t('ramadan.people')}: ${t('common.increase')}`}
          canDecrease={people > 1}
          canIncrease={people < MAX_PEOPLE}
          onChange={(by) => dispatch(setFitra({ people: people + by }))}
        />
      </View>
      <TextField label={t('ramadan.rate')} value={num(rate)} placeholder={num(0)} keyboardType="decimal-pad" maxLength={10} onChangeText={(text) => dispatch(setFitra({ rate: cleanAmount(text).slice(0, 10) }))} />
      <View style={styles.between} accessibilityLiveRegion="polite">
        <AppText variant="label" color="textSecondary" style={styles.flex}>
          {t('ramadan.fitraTotal')}
        </AppText>
        <AppText variant="h2">{num(formatMoney((Number(rate) || 0) * people, lang))}</AppText>
      </View>
      <AppText variant="caption" color="textSecondary">
        {t('ramadan.fitraNote')}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { gap: spacing.md },
  list: { paddingVertical: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center' },
  check: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 52 },
  between: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  pair: { flexDirection: 'row', gap: spacing.sm },
  fact: { flex: 1, borderRadius: radius.md, padding: spacing.md },
});
