import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, BottomSheet, Card, EmptyState, IconButton, PrimaryButton, ProgressBar, Screen, SectionHeader } from '@/components/common';
import { Pencil, Plus, Sprout } from '@/components/common/icons';
import { lastDays } from '@/features/insights/stats';
import { useToday } from '@/features/prayer/hooks';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';
import type { DateKey } from '@/utils/date';

import { HabitDetails } from '../components/HabitDetails';
import { HabitForm } from '../components/HabitForm';
import { HabitRow } from '../components/HabitRow';
import { Suggestions } from '../components/Suggestions';
import { habitName } from '../names';
import { addHabit, changeHabit, MAX_HABITS } from '../slice';
import { dayProgress } from '../stats';

type Sheet = 'add' | 'own' | 'details' | 'edit' | null;

export function HabitsScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  const dispatch = useAppDispatch();
  const today = useToday();
  const { list, log } = useAppSelector((s) => s.habits);
  const [picked, setPicked] = useState<DateKey | null>(null);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [openId, setOpenId] = useState('');
  // Follows midnight unless an earlier day was chosen.
  const day = picked ?? today;
  const { due, done } = dayProgress(list, log, day);
  const others = list.filter((h) => !due.includes(h));
  const open = list.find((h) => h.id === openId);
  const close = () => setSheet(null);
  const show = (id: string) => {
    setOpenId(id);
    setSheet('details');
  };
  const full = list.length >= MAX_HABITS;
  const title = sheet === 'add' ? t('habits.add') : sheet === 'own' ? t('habits.ownTitle') : sheet === 'edit' ? t('habits.editTitle') : open ? habitName(open, i18n) : '';

  return (
    <Screen
      title={t('habits.title')}
      subtitle={t('habits.short')}
      right={list.length ? <IconButton icon={Plus} tone="accent" label={t('habits.add')} onPress={() => setSheet('add')} /> : undefined}
    >
      {list.length ? (
        <>
          <DayStrip today={today} value={day} onChange={(d) => setPicked(d === today ? null : d)} />
          <Card style={styles.card}>
            <View>
              <AppText variant="h2" accessibilityRole="header">
                {day === today ? t('common.today') : `${i18n.weekday(day)}, ${i18n.dateShort(day)}`}
              </AppText>
              <AppText variant="caption" color="textSecondary" accessibilityLiveRegion="polite">
                {!due.length ? t('habits.nothingDue') : done === due.length ? t('habits.allDone') : t('habits.progress', { done, total: due.length })}
              </AppText>
            </View>
            {due.length ? (
              <>
                <ProgressBar value={done / due.length} />
                <View>
                  {due.map((h, i) => (
                    <HabitRow key={h.id} habit={h} day={day} today={today} onOpen={() => show(h.id)} last={i === due.length - 1} />
                  ))}
                </View>
              </>
            ) : null}
          </Card>
          {others.length ? (
            <>
              <SectionHeader title={t('habits.otherDays')} />
              <Card style={styles.others}>
                {others.map((h) => (
                  <PrimaryButton key={h.id} kind="soft" label={habitName(h, i18n)} onPress={() => show(h.id)} style={styles.other} />
                ))}
              </Card>
            </>
          ) : null}
        </>
      ) : (
        <>
          <EmptyState icon={Sprout} title={t('habits.empty')} body={t('habits.emptyBody')} />
          <PrimaryButton icon={Plus} label={t('habits.add')} onPress={() => setSheet('add')} />
        </>
      )}
      <AppText variant="caption" color="textSecondary">
        {t('habits.privacy')}
      </AppText>

      <BottomSheet visible={sheet !== null} onClose={close} title={title}>
        {sheet === 'add' ? (
          <>
            {full ? <AppText color="danger">{t('habits.full')}</AppText> : <PrimaryButton kind="soft" icon={Pencil} label={t('habits.own')} onPress={() => setSheet('own')} />}
            <Suggestions today={today} />
            <PrimaryButton label={t('common.done')} onPress={close} />
          </>
        ) : sheet === 'own' ? (
          <HabitForm
            onSave={(details) => {
              dispatch(addHabit({ ...details, id: `own-${Date.now().toString(36)}`, today }));
              close();
            }}
          />
        ) : sheet === 'edit' && open ? (
          <HabitForm
            start={{ title: habitName(open, i18n), icon: open.icon, days: open.days, target: open.target }}
            onSave={(details) => {
              // An untouched ready-made name keeps following the language.
              const kept = open.preset && details.title === t(`habit.${open.preset}`);
              dispatch(changeHabit({ ...details, title: kept ? '' : details.title, id: open.id }));
              setSheet('details');
            }}
          />
        ) : open ? (
          <HabitDetails habit={open} day={day} today={today} onEdit={() => setSheet('edit')} onClose={close} />
        ) : null}
      </BottomSheet>
    </Screen>
  );
}

/** The last seven days. A bar under each date shows how much of it was done. */
function DayStrip({ today, value, onChange }: { today: DateKey; value: DateKey; onChange: (day: DateKey) => void }) {
  const i18n = useI18n();
  const { t, num } = i18n;
  const { colors } = useTheme();
  const { list, log } = useAppSelector((s) => s.habits);
  return (
    <View style={styles.strip}>
      {lastDays(today, 7).map((day) => {
        const { due, done } = dayProgress(list, log, day);
        const on = day === value;
        return (
          <Pressable
            key={day}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            accessibilityLabel={`${i18n.weekday(day)}, ${i18n.date(day)}: ${due.length ? t('habits.progress', { done, total: due.length }) : t('habits.nothingDue')}`}
            onPress={() => onChange(day)}
            style={[styles.day, { backgroundColor: on ? colors.accent : colors.surface }]}
          >
            <AppText variant="caption" numberOfLines={1} maxFontSizeMultiplier={1.1} style={{ color: on ? colors.onAccent : colors.textSecondary }}>
              {i18n.weekday(day, true)}
            </AppText>
            <AppText variant="title" maxFontSizeMultiplier={1.2} style={{ color: on ? colors.onAccent : colors.text }}>
              {num(Number(day.slice(8)))}
            </AppText>
            <View style={[styles.bar, { backgroundColor: due.length ? (on ? 'rgba(128,128,128,0.45)' : colors.track) : 'transparent' }]}>
              <View style={{ height: 4, width: `${due.length ? (done / due.length) * 100 : 0}%`, backgroundColor: on ? colors.onAccent : colors.accent }} />
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  others: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  other: { minHeight: 44, paddingVertical: spacing.sm, paddingHorizontal: spacing.lg },
  strip: { flexDirection: 'row', gap: 6 },
  day: { flex: 1, alignItems: 'center', gap: 2, borderRadius: radius.md, paddingVertical: spacing.sm },
  bar: { width: 24, height: 4, borderRadius: 2, overflow: 'hidden', marginTop: 2 },
});
