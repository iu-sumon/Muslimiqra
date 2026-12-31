import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useKeepAwake } from 'expo-keep-awake';
import { useLocalSearchParams } from 'expo-router';

import { AppText, ArabicText, Card, EmptyState, goBack, PrimaryButton, ProgressBar, Screen, Stepper } from '@/components/common';
import { BadgeCheck, Minus, Plus, Search } from '@/components/common/icons';
import { getSurahMeta } from '@/content';
import { addAmal } from '@/features/amal/slice';
import { useToday } from '@/features/prayer/hooks';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';

import { getByKey, getCategoryEntries, isCategory, type DuaEntry } from '../data';
import { advance } from '../session';
import { DUA_SIZES, setDuaSize } from '../slice';

/** One dua at a time with a large counter, for a whole category or the favourites. */
export function DuaSessionScreen() {
  const { category = '' } = useLocalSearchParams<{ category: string }>();
  const { t } = useI18n();
  const favorites = useAppSelector((s) => s.dua.favorites);
  // Fixed at the start, so the list cannot change halfway through.
  const [entries] = useState<DuaEntry[]>(() => (isCategory(category) ? getCategoryEntries(category) : category === 'favorites' ? favorites.map(getByKey).filter((d) => d !== null) : []));
  const title = isCategory(category) ? t(`duaCategories.${category}`) : t('dua.favorites');
  return (
    <Screen title={title} subtitle={t('track.session')}>
      {entries.length ? <Session entries={entries} category={category} /> : <EmptyState icon={Search} body={t('dua.noResults')} />}
    </Screen>
  );
}

function Session({ entries, category }: { entries: DuaEntry[]; category: string }) {
  useKeepAwake();
  const i18n = useI18n();
  const { t, num, lang } = i18n;
  const { colors } = useTheme();
  const haptics = useHaptics();
  const dispatch = useAppDispatch();
  const today = useToday();
  const size = useAppSelector((s) => s.dua.size);
  const marked = useAppSelector((s) => s.amal.log[today]);
  const counted = useAppSelector((s) => s.amal.counts[today]);
  const [step, setStep] = useState({ index: 0, count: 0 });
  // Only the duas counted to the end. Skipped ones do not count as read.
  const [read, setRead] = useState<readonly number[]>([]);
  const amal = category === 'morning' || category === 'evening' ? category : 'dua';
  const total = useMemo(() => entries.reduce((n, d) => n + d.repeat, 0), [entries]);
  const said = entries.slice(0, step.index).reduce((n, d) => n + d.repeat, 0) + step.count;
  const dua = entries[step.index];

  if (!dua) {
    return (
      <Card style={styles.end}>
        <BadgeCheck size={44} color={colors.accentText} />
        <AppText variant="h2" align="center" accessibilityLiveRegion="polite">
          {t(read.length === entries.length ? 'track.sessionDone' : 'track.sessionEnd')}
        </AppText>
        <AppText color="textSecondary" align="center">
          {t('track.sessionDoneBody', { n: read.length })}
          {read.length > 0 && marked?.includes(amal) ? ` ${t('track.sessionMarked')}` : ''}
        </AppText>
        <PrimaryButton label={t('common.done')} onPress={goBack} style={styles.stretch} />
        <PrimaryButton kind="soft" label={t('track.setAgain')} onPress={() => {
            setRead([]);
            setStep({ index: 0, count: 0 });
          }}
          style={styles.stretch} />
      </Card>
    );
  }

  const onTap = () => {
    const next = advance(step, entries);
    const all = next.index === step.index || read.includes(step.index) ? read : [...read, step.index];
    setRead(all);
    if (next.index === step.index) haptics.tap();
    else haptics.success();
    // Reading the morning or evening duas again does not count them twice.
    const by = amal === 'dua' ? all.length - read.length : all.length - (counted?.[amal] ?? 0);
    if (by > 0) dispatch(addAmal({ date: today, id: amal, by }));
    setStep(next);
  };
  const at = Math.max(0, DUA_SIZES.findIndex((s) => s >= size));
  const source = dua.verse ? t('quran.ayahRef', { surah: i18n.pick(getSurahMeta(dua.verse[0])), ayah: dua.verse.join(':') }) : t('dua.hisn', { n: dua.hisnId ?? '' });
  const citation = lang === 'bn' ? (dua.refBn ?? dua.refAr) : (dua.refAr ?? dua.refBn);
  return (
    <>
      <View style={styles.progress}>
        <ProgressBar value={said / total} />
        <AppText variant="caption" color="textSecondary">
          {t('track.sessionPlace', { n: step.index + 1, total: entries.length })}
        </AppText>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={`${t('track.sessionTap')}: ${num(step.count)}/${num(dua.repeat)}`} onPress={onTap} style={({ pressed }) => [styles.count, { backgroundColor: colors.accent, opacity: pressed ? 0.8 : 1 }]}>
        <AppText variant="display" align="center" color="onAccent" maxFontSizeMultiplier={1.2}>
          {num(`${step.count}/${dua.repeat}`)}
        </AppText>
        <AppText variant="label" align="center" color="onAccent">
          {t('track.sessionTap')}
        </AppText>
      </Pressable>
      <Card style={styles.dua}>
        <ArabicText size={size}>{dua.ar}</ArabicText>
        {lang === 'en' && dua.transliteration ? (
          <AppText color="accentText" style={styles.italic}>
            {dua.transliteration}
          </AppText>
        ) : null}
        <AppText>{i18n.pick(dua)}</AppText>
        <AppText variant="caption" color="textSecondary">
          {t('common.source')}: {source}
          {citation ? `\n${citation}` : ''}
        </AppText>
      </Card>
      <View style={styles.row}>
        <PrimaryButton kind="soft" label={t('track.sessionPrevious')} disabled={step.index === 0} onPress={() => setStep({ index: step.index - 1, count: 0 })} style={styles.flex} />
        <PrimaryButton kind="soft" label={t('track.sessionSkip')} disabled={step.index === entries.length - 1} onPress={() => setStep({ index: step.index + 1, count: 0 })} style={styles.flex} />
      </View>
      <View style={styles.row}>
        <AppText variant="label" style={styles.flex}>
          {t('track.textSize')}
        </AppText>
        <Stepper
          value={num(size)}
          decreaseIcon={Minus}
          increaseIcon={Plus}
          decreaseLabel={`${t('track.textSize')}: ${t('common.decrease')}`}
          increaseLabel={`${t('track.textSize')}: ${t('common.increase')}`}
          canDecrease={at > 0}
          canIncrease={at < DUA_SIZES.length - 1}
          onChange={(by) => dispatch(setDuaSize(DUA_SIZES[at + by] ?? size))}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  stretch: { alignSelf: 'stretch' },
  progress: { gap: spacing.sm },
  count: { borderRadius: radius.xl, paddingVertical: spacing.lg, alignItems: 'center' },
  dua: { gap: spacing.md },
  italic: { fontStyle: 'italic' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  end: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xxl },
});
