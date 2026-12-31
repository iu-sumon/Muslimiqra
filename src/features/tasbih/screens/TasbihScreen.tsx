import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { z } from 'zod';

import { AppText, ArabicText, BottomSheet, Card, ChipRow, EmptyState, IconButton, ListRow, PrimaryButton, Screen, SectionHeader } from '@/components/common';
import { Book, Check, ChevronRight, Hands, History, Plus, Reset, Trash } from '@/components/common/icons';
import { TextField } from '@/components/forms/TextField';
import { getVerse } from '@/content';
import { addAmal } from '@/features/amal/slice';
import { useToday } from '@/features/prayer/hooks';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n, type I18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';
import { toLatinDigits } from '@/utils/number';

import { AfterPrayerSteps } from '../components/AfterPrayer';
import { Counter } from '../components/Counter';
import { TasbihStats } from '../components/TasbihStats';
import { PRESETS, TARGETS } from '../data';
import { addDhikr, AFTER_PRAYER, increment, removeDhikr, resetCount, selectDhikr, setTarget, startSet, stopSet, type CustomDhikr } from '../slice';

const CONFIRM_MS = 3000;
const BODY_WIDTH = 520;

type Sheet = 'choose' | 'add' | 'history' | null;

interface Dhikr {
  id: string;
  title: string;
  arabic: string;
  target: number;
}

const listDhikr = (custom: CustomDhikr[], { t }: I18n): Dhikr[] => [...PRESETS.map((p) => ({ ...p, title: t(`dhikr.${p.id}`) })), ...custom];

export function TasbihScreen() {
  useKeepAwake();
  const i18n = useI18n();
  const { t, num } = i18n;
  const { colors } = useTheme();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const haptics = useHaptics();
  const dispatch = useAppDispatch();
  const today = useToday();
  const { activeId, counts, targets, custom, history, set, goal } = useAppSelector((s) => s.tasbih);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!confirming) return;
    const timer = setTimeout(() => setConfirming(false), CONFIRM_MS);
    return () => clearTimeout(timer);
  }, [confirming]);

  const all = listDhikr(custom, i18n);
  // During the tasbih after a prayer, its steps decide what is counted.
  const step = set ? AFTER_PRAYER[set.step] : undefined;
  const active = all.find((d) => d.id === (step?.id ?? activeId)) ?? all[0]!;
  const count = set ? set.count : (counts[active.id] ?? 0);
  const target = step?.count ?? targets[active.id] ?? active.target;
  const finished = !!set && !step;
  const forgiveness = active.id === 'istighfar';
  // These two also count towards today's worship on Home.
  const amal = active.id === 'istighfar' || active.id === 'durood' ? active.id : null;
  const amalCount = useAppSelector((s) => (amal ? (s.amal.counts[today]?.[amal] ?? 0) : 0));
  const amalTarget = useAppSelector((s) => (amal ? s.amal.targets[amal] : 0));
  const todayTotal = Object.values(history[today] ?? {}).reduce((a, b) => a + b, 0);

  const onCount = () => {
    if (target && (count + 1) % target === 0) haptics.success();
    else haptics.tap();
    setConfirming(false);
    dispatch(increment(today));
    if (amal) dispatch(addAmal({ date: today, id: amal, by: 1 }));
  };
  const onReset = () => {
    if (!confirming) return setConfirming(true);
    dispatch(resetCount());
    setConfirming(false);
  };

  return (
    <Screen
      scroll={false}
      title={t('tasbih.title')}
      subtitle={goal ? t('track.goalLine', { done: todayTotal, goal }) : `${t('tasbih.todayTotal')}: ${num(todayTotal)}`}
      right={<IconButton icon={History} tone="surface" label={t('tasbih.history')} onPress={() => setSheet('history')} />}
    >
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + spacing.lg }]}>
        <AfterPrayerSteps />
        {finished ? null : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${t('tasbih.choose')}: ${active.title}`}
            onPress={() => setSheet('choose')}
            style={({ pressed }) => [styles.dhikr, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}
          >
            <View style={styles.flex}>
              {active.arabic ? (
                <ArabicText size={26} align="center">
                  {active.arabic}
                </ArabicText>
              ) : null}
              <AppText variant="title" align="center">
                {active.title}
              </AppText>
            </View>
            <ChevronRight size={20} color={colors.textSecondary} />
          </Pressable>
        )}

        {finished ? null : <Counter count={count} target={target} label={active.title} size={Math.min(width - 88, height * 0.34, 320)} onPress={onCount} />}
        {amal ? (
          <AppText variant="label" align="center" color={amalCount >= amalTarget ? 'accentText' : 'textSecondary'}>
            {t('amal.today', { done: amalCount, target: amalTarget })}
          </AppText>
        ) : null}

        {set ? null : (
          <ChipRow
            label={t('tasbih.target')}
            options={TARGETS.map((value) => ({ value: value as number, label: value ? num(value) : t('tasbih.noTarget') }))}
            value={target}
            onChange={(value) => dispatch(setTarget(value))}
          />
        )}
        {finished ? null : <PrimaryButton kind="soft" icon={Reset} disabled={count === 0} label={t(confirming ? 'tasbih.resetConfirm' : 'tasbih.reset')} onPress={onReset} />}
        <PrimaryButton
          kind={finished ? 'filled' : 'soft'}
          icon={Hands}
          label={t(finished ? 'track.setAgain' : set ? 'track.setStop' : 'track.afterPrayer')}
          onPress={() => dispatch(set && !finished ? stopSet() : startSet())}
        />
        {finished ? <PrimaryButton kind="soft" label={t('track.setStop')} onPress={() => dispatch(stopSet())} /> : null}
        {forgiveness ? (
          <VerseNote surah={71} ayah={10} source={t('tasbih.forgiveRef')}>
            <AppText style={styles.noteText}>{t('tasbih.hundred')}</AppText>
            <AppText variant="caption" color="textSecondary">
              {t('tasbih.hundredRef')}
            </AppText>
          </VerseNote>
        ) : (
          <VerseNote surah={13} ayah={28} source={t('tasbih.rememberRef')} />
        )}
      </ScrollView>

      <BottomSheet visible={sheet === 'choose'} onClose={() => setSheet(null)} title={t('tasbih.choose')}>
        <View>
          {all.map((d) => (
            <ListRow
              key={d.id}
              title={d.title}
              subtitle={d.target ? t('dua.repeat', { n: d.target }) : undefined}
              selected={d.id === active.id}
              onPress={() => {
                dispatch(selectDhikr(d.id));
                setSheet(null);
              }}
              right={
                custom.some((c) => c.id === d.id) ? (
                  <IconButton icon={Trash} label={t('tasbih.remove', { name: d.title })} onPress={() => dispatch(removeDhikr(d.id))} />
                ) : d.id === active.id ? (
                  <Check size={20} color={colors.accentText} />
                ) : (
                  <View />
                )
              }
            />
          ))}
        </View>
        <PrimaryButton kind="soft" icon={Plus} label={t('tasbih.add')} onPress={() => setSheet('add')} />
      </BottomSheet>

      <BottomSheet visible={sheet === 'add'} onClose={() => setSheet(null)} title={t('tasbih.add')}>
        <AddDhikrForm onDone={() => setSheet(null)} />
      </BottomSheet>

      <BottomSheet visible={sheet === 'history'} onClose={() => setSheet(null)} title={t('tasbih.history')}>
        <TasbihStats />
        <CountHistory all={all} />
      </BottomSheet>
    </Screen>
  );
}

interface VerseNoteProps {
  surah: number;
  ayah: number;
  source: string;
  children?: ReactNode;
}

/** What the Quran says about this remembrance. */
function VerseNote({ surah, ayah, source, children }: VerseNoteProps) {
  const i18n = useI18n();
  return (
    <Card style={styles.note}>
      <ListRow icon={Book} title={i18n.pick(getVerse(surah, ayah))} subtitle={source} onPress={() => router.push(`/quran/${surah}?ayah=${ayah}`)} last={!children} />
      {children}
    </Card>
  );
}

const formSchema = z.object({
  title: z.string().trim().min(1).max(60),
  arabic: z.string().trim().max(300),
  target: z.string().refine((v) => {
    const n = Number(toLatinDigits(v));
    return Number.isInteger(n) && n >= 1 && n <= 99_999;
  }),
});
type FormValues = z.infer<typeof formSchema>;

function AddDhikrForm({ onDone }: { onDone: () => void }) {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const { control, handleSubmit, formState } = useForm<FormValues>({ resolver: zodResolver(formSchema), defaultValues: { title: '', arabic: '', target: '100' } });
  const add = (v: FormValues) => {
    dispatch(addDhikr({ id: `custom-${Date.now()}`, title: v.title, arabic: v.arabic, target: Number(toLatinDigits(v.target)) }));
    onDone();
  };
  const submit = () => void handleSubmit(add)();
  const { errors } = formState;
  return (
    <>
      <Controller
        control={control}
        name="title"
        render={({ field }) => (
          <TextField label={t('tasbih.name')} value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} maxLength={60} error={errors.title && t('tasbih.nameRequired')} />
        )}
      />
      <Controller
        control={control}
        name="arabic"
        render={({ field }) => (
          <TextField label={t('tasbih.arabic')} value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} maxLength={300} style={styles.arabicInput} />
        )}
      />
      <Controller
        control={control}
        name="target"
        render={({ field }) => (
          <TextField label={t('tasbih.target')} value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} keyboardType="number-pad" maxLength={5} error={errors.target && t('tasbih.targetRequired')} />
        )}
      />
      <PrimaryButton label={t('common.save')} onPress={() => void submit()} />
    </>
  );
}

function CountHistory({ all }: { all: Dhikr[] }) {
  const i18n = useI18n();
  const { t, num } = i18n;
  const history = useAppSelector((s) => s.tasbih.history);
  const days = Object.keys(history).sort().reverse().slice(0, 30);
  if (!days.length) return <EmptyState icon={History} body={t('tasbih.historyEmpty')} />;
  return days.map((day) => (
    <View key={day}>
      <SectionHeader title={i18n.date(day)} />
      <Card style={styles.historyCard}>
        {Object.entries(history[day] ?? {}).map(([id, n], i, list) => (
          <ListRow key={id} title={all.find((d) => d.id === id)?.title ?? t('common.all')} value={num(n)} last={i === list.length - 1} />
        ))}
      </Card>
    </View>
  ));
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  body: { flexGrow: 1, paddingHorizontal: spacing.lg, gap: spacing.lg, width: '100%', maxWidth: BODY_WIDTH, alignSelf: 'center' },
  dhikr: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: radius.lg, padding: spacing.lg },
  arabicInput: { textAlign: 'right', writingDirection: 'rtl' },
  note: { paddingTop: spacing.xs, gap: spacing.xs },
  noteText: { paddingTop: spacing.sm },
  historyCard: { paddingVertical: spacing.xs, marginTop: spacing.sm },
});
