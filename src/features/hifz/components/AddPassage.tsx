import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import { AppText, EmptyState, ListRow, PrimaryButton } from '@/components/common';
import { Search } from '@/components/common/icons';
import { SearchField } from '@/components/forms/SearchField';
import { TextField } from '@/components/forms/TextField';
import type { SurahMeta } from '@/content';
import { useToday } from '@/features/prayer/hooks';
import { findSurahs } from '@/features/quran/search';
import { useI18n } from '@/i18n';
import { useAppDispatch } from '@/store/hooks';
import { spacing } from '@/theme';
import { toLatinDigits } from '@/utils/number';

import { addPassage, MAX_VERSES } from '../slice';

const SHOWN = 8;

export function AddPassage({ onDone }: { onDone: () => void }) {
  const i18n = useI18n();
  const { t, num } = i18n;
  const [query, setQuery] = useState('');
  const [surah, setSurah] = useState<SurahMeta | null>(null);
  if (surah) return <VerseRange surah={surah} onBack={() => setSurah(null)} onDone={onDone} />;

  // The short surahs at the end are where most people begin.
  const found = query.trim() ? findSurahs(query) : [...findSurahs('')].reverse();
  return (
    <>
      <SearchField value={query} onChangeText={setQuery} placeholder={t('hifz.searchSurah')} />
      {found.length ? (
        <View>
          {found.slice(0, SHOWN).map((s, i, list) => (
            <ListRow key={s.id} title={`${num(s.id)}. ${i18n.pick(s)}`} subtitle={t('quran.ayahs', { n: s.count })} onPress={() => setSurah(s)} last={i === list.length - 1} />
          ))}
        </View>
      ) : (
        <EmptyState icon={Search} body={t('hifz.noSurah')} />
      )}
    </>
  );
}

const whole = (value: string) => (/^\d{1,3}$/.test(toLatinDigits(value.trim())) ? Number(toLatinDigits(value.trim())) : NaN);

function VerseRange({ surah, onBack, onDone }: { surah: SurahMeta; onBack: () => void; onDone: () => void }) {
  const i18n = useI18n();
  const { t, num } = i18n;
  const today = useToday();
  const dispatch = useAppDispatch();
  const [schema] = useState(() =>
    z.object({ from: z.string(), to: z.string() }).refine(({ from, to }) => {
      const [a, b] = [whole(from), whole(to)];
      return a >= 1 && a <= b && b <= surah.count && b - a < MAX_VERSES;
    }, { path: ['to'] }),
  );
  const { control, handleSubmit, formState } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { from: num(1), to: num(Math.min(surah.count, surah.count <= 11 ? surah.count : 5)) },
  });
  const submit = handleSubmit(({ from, to }) => {
    dispatch(addPassage({ surah: surah.id, from: whole(from), to: whole(to), today }));
    onDone();
  });
  return (
    <>
      <ListRow title={i18n.pick(surah)} subtitle={t('quran.ayahs', { n: surah.count })} value={t('hifz.change')} onPress={onBack} last />
      <View style={styles.range}>
        {(['from', 'to'] as const).map((name) => (
          <View key={name} style={styles.flex}>
            <Controller
              control={control}
              name={name}
              render={({ field }) => (
                <TextField label={t(`hifz.${name}`)} value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} keyboardType="number-pad" maxLength={3} selectTextOnFocus />
              )}
            />
          </View>
        ))}
      </View>
      {formState.errors.to ? (
        <AppText variant="caption" color="danger" accessibilityLiveRegion="polite">
          {t('hifz.rangeError', { count: surah.count, max: MAX_VERSES })}
        </AppText>
      ) : null}
      <PrimaryButton label={t('hifz.add')} onPress={() => void submit()} />
    </>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 }, range: { flexDirection: 'row', gap: spacing.md } });
