import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { ProgressCard } from '@/components/cards/ProgressCard';
import { AppText, BottomSheet, Card, ChipRow, ListRow, PrimaryButton, Screen, SectionHeader, SegmentedControl, Stepper } from '@/components/common';
import { Bell, Book, BookCheck, Calendar, Check, Minus, Plus, Trash } from '@/components/common/icons';
import { getSurahMeta, quranNav, type VerseRef } from '@/content';
import { addAmal } from '@/features/amal/slice';
import { useToday } from '@/features/prayer/hooks';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';
import { dateKeyOf } from '@/utils/date';

import { PaceCard } from '../components/PaceCard';
import { endAfter, getJuzPages, pageOf, pagesPerDay, pageStart, todaysShare, TOTAL_PAGES } from '../plan';
import { readTo, setKhatmEnd, startKhatm, stopKhatm } from '../slice';

const DURATIONS = [7, 15, 30, 60, 90, 180, 365];
const openVerse = ([surah, ayah]: VerseRef) => router.push(`/quran/${surah}?ayah=${ayah}`);

export function KhatmScreen() {
  const { t } = useI18n();
  const active = useAppSelector((s) => s.khatm.start !== null);
  return (
    <Screen title={t('khatm.title')} subtitle={t('khatm.subtitle')}>
      {active ? <Plan /> : <NewPlan />}
    </Screen>
  );
}

function useDurations() {
  const { t } = useI18n();
  return DURATIONS.map((value) => ({ value, label: t('common.days', { n: value }) }));
}

function NewPlan({ onStarted }: { onStarted?: () => void }) {
  const i18n = useI18n();
  const { t } = i18n;
  const today = useToday();
  const dispatch = useAppDispatch();
  const lastRead = useAppSelector((s) => s.quran.lastRead);
  const resumePage = lastRead ? pageOf([lastRead.surah, lastRead.ayah]) : 1;
  const [days, setDays] = useState(30);
  const [from, setFrom] = useState<'start' | 'resume'>('start');
  const page = from === 'resume' ? resumePage - 1 : 0;
  const end = endAfter(today, days);
  const durations = useDurations();

  return (
    <Card style={styles.card}>
      <AppText variant="title">{t('khatm.howLong')}</AppText>
      <ChipRow label={t('khatm.howLong')} options={durations} value={days} onChange={setDays} />
      {resumePage > 1 ? (
        <>
          <AppText variant="title">{t('khatm.from')}</AppText>
          <SegmentedControl
            label={t('khatm.from')}
            options={[
              { value: 'start', label: t('khatm.fromStart') },
              { value: 'resume', label: t('khatm.fromPage', { n: resumePage }) },
            ]}
            value={from}
            onChange={setFrom}
          />
        </>
      ) : null}
      <AppText color="textSecondary">
        {t('khatm.preview', { n: pagesPerDay(page, days), date: i18n.date(end) })}
      </AppText>
      <PrimaryButton
        label={t('khatm.start')}
        onPress={() => {
          dispatch(startKhatm({ start: today, end, page }));
          onStarted?.();
        }}
      />
    </Card>
  );
}

function Plan() {
  const i18n = useI18n();
  const { t, num } = i18n;
  const { colors } = useTheme();
  const haptics = useHaptics();
  const today = useToday();
  const dispatch = useAppDispatch();
  const khatm = useAppSelector((s) => s.khatm);
  const lastRead = useAppSelector((s) => s.quran.lastRead);
  const tz = useAppSelector((s) => s.prayer.location.tz);
  const [sheet, setSheet] = useState<'end' | 'new' | null>(null);
  const [confirming, setConfirming] = useState(false);
  const durations = useDurations();

  const { page, end } = khatm;
  const share = todaysShare(khatm, today);
  const finished = page === TOTAL_PAGES;
  const start = pageStart(share.from);
  // The page on screen may be half read, so only the pages before it are offered.
  const readerPage = lastRead && dateKeyOf(new Date(lastRead.at), tz) === today ? pageOf([lastRead.surah, lastRead.ayah]) - 1 : 0;
  const total = khatm.completed.length + Number(finished);
  const moveTo = (to: number) => {
    dispatch(readTo({ date: today, page: to }));
    dispatch(addAmal({ date: today, id: 'quran', by: to - page }));
  };
  const mark = (to: number) => {
    haptics.success();
    moveTo(to);
  };

  return (
    <>
      <ProgressCard
        title={t('khatm.progress', { done: page, total: TOTAL_PAGES })}
        detail={
          finished
            ? t('khatm.finishedOn', { date: i18n.date(khatm.finishedOn ?? today) })
            : share.late
              ? t('khatm.late')
              : t('khatm.ends', { date: i18n.date(end ?? today), n: share.daysLeft })
        }
        value={page / TOTAL_PAGES}
      />

      {finished ? (
        <Card style={styles.card}>
          <AppText variant="h2">{t('khatm.done')}</AppText>
          <AppText color="textSecondary">{t('khatm.doneBody')}</AppText>
          <PrimaryButton label={t('khatm.again')} onPress={() => setSheet('new')} />
        </Card>
      ) : (
        <Card style={styles.card}>
          <View>
            <AppText variant="caption" color="textSecondary">
              {t(share.left ? 'khatm.today' : 'khatm.todayDone')}
            </AppText>
            <AppText variant="h1" accessibilityRole="header">
              {share.left ? (share.left === 1 ? t('khatm.onePage', { n: share.from }) : t('khatm.pages', { from: share.from, to: share.to })) : t('khatm.pagesRead', { n: khatm.log[today] ?? 0 })}
            </AppText>
            <AppText color="textSecondary">
              {t(share.left ? 'quran.startsAt' : 'khatm.nextStart', { surah: i18n.pick(getSurahMeta(start[0])), ayah: start.join(':') })}
            </AppText>
          </View>
          <PrimaryButton icon={Book} label={t('khatm.open')} onPress={() => openVerse(start)} />
          {share.left ? <PrimaryButton kind="soft" icon={Check} label={t('khatm.markToday')} onPress={() => mark(share.to)} /> : null}
          {readerPage > page && readerPage < share.to ? (
            <PrimaryButton kind="soft" label={t('khatm.markReader', { n: readerPage })} onPress={() => mark(readerPage)} />
          ) : null}
        </Card>
      )}

      <Card style={styles.list}>
        <ListRow
          title={t('khatm.lastPage')}
          subtitle={t('khatm.lastPageBody')}
          right={
            <Stepper
              value={num(page)}
              decreaseIcon={Minus}
              increaseIcon={Plus}
              decreaseLabel={`${t('khatm.lastPage')}: ${t('common.decrease')}`}
              increaseLabel={`${t('khatm.lastPage')}: ${t('common.increase')}`}
              canDecrease={page > 0}
              canIncrease={page < TOTAL_PAGES}
              onChange={(by) => moveTo(page + by)}
            />
          }
        />
        <ListRow icon={Calendar} title={t('khatm.changeEnd')} onPress={() => setSheet('end')} />
        <ListRow icon={Bell} title={t('khatm.reminder')} onPress={() => router.push('/settings/notifications')} />
        <ListRow
          icon={Trash}
          danger
          last
          title={t(confirming ? 'khatm.stopConfirm' : 'khatm.stop')}
          onPress={() => (confirming ? dispatch(stopKhatm()) : setConfirming(true))}
        />
      </Card>

      {finished ? null : <PaceCard />}

      <SectionHeader title={t('quran.juz')} />
      <Card style={styles.grid}>
        {getJuzPages().map((first, i, pages) => {
          const last = (pages[i + 1] ?? TOTAL_PAGES + 1) - 1;
          const done = Math.min(1, Math.max(0, (page - first + 1) / (last - first + 1)));
          return (
            <Pressable
              key={first}
              accessibilityRole="button"
              accessibilityLabel={t('khatm.juzLabel', { n: i + 1, percent: Math.round(done * 100) })}
              onPress={() => openVerse(quranNav.juz[i] ?? [1, 1])}
              style={({ pressed }) => [styles.juz, { backgroundColor: done === 1 ? colors.accent : colors.elevated, opacity: pressed ? 0.6 : 1 }]}
            >
              <AppText variant="label" maxFontSizeMultiplier={1.2} style={{ color: done === 1 ? colors.onAccent : colors.text }}>
                {num(i + 1)}
              </AppText>
              {done > 0 && done < 1 ? <View style={[styles.part, { width: `${done * 100}%`, backgroundColor: colors.accent }]} /> : null}
            </Pressable>
          );
        })}
      </Card>

      {total ? (
        <Card style={styles.list}>
          <ListRow icon={BookCheck} title={t('khatm.count')} value={num(total)} last />
        </Card>
      ) : null}

      <BottomSheet visible={sheet !== null} onClose={() => setSheet(null)} title={t(sheet === 'new' ? 'khatm.again' : 'khatm.changeEnd')}>
        {sheet === 'new' ? (
          <NewPlan onStarted={() => setSheet(null)} />
        ) : (
          <View>
            {durations.map((d, i) => (
              <ListRow
                key={d.value}
                title={d.label}
                subtitle={t('khatm.preview', { n: pagesPerDay(page, d.value), date: i18n.date(endAfter(today, d.value)) })}
                last={i === durations.length - 1}
                onPress={() => {
                  dispatch(setKhatmEnd(endAfter(today, d.value)));
                  setSheet(null);
                }}
              />
            ))}
          </View>
        )}
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.lg },
  list: { paddingVertical: spacing.xs },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center' },
  juz: { width: 46, height: 46, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  part: { position: 'absolute', left: 0, bottom: 0, height: 5 },
});
