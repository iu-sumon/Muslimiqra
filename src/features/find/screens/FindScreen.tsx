import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { DuaCard } from '@/components/cards/DuaCard';
import { AppText, ArabicText, BottomSheet, Card, ChipRow, EmptyState, ListRow, Screen, SectionHeader } from '@/components/common';
import { Hands, History, Scroll, Search } from '@/components/common/icons';
import { SearchField } from '@/components/forms/SearchField';
import { getSurahMeta, getVerse, type Hadith } from '@/content';
import { searchDuas, type DuaEntry } from '@/features/dua/data';
import { searchQuran } from '@/features/quran/search';
import { addSearch, updateSettings } from '@/features/settings/slice';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';

import { findHadiths, findPages } from '../search';

const DEBOUNCE = 300;
const SHOWN = 5;
const REMEMBER = 1500;

export function FindScreen() {
  const i18n = useI18n();
  const { t, num } = i18n;
  const dispatch = useAppDispatch();
  const searches = useAppSelector((s) => s.settings.searches);
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<{ dua: DuaEntry } | { hadith: Hadith } | null>(null);
  useEffect(() => {
    const timer = setTimeout(() => setQuery(text.trim()), DEBOUNCE);
    return () => clearTimeout(timer);
  }, [text]);

  const found = useMemo(() => {
    const quran = searchQuran(query);
    const long = query.length > 1;
    return {
      pages: findPages(query),
      quran,
      surahs: quran.jump ? [] : quran.surahs,
      duas: long ? searchDuas(query) : [],
      hadiths: findHadiths(query),
    };
  }, [query]);
  const { pages, quran, surahs, duas, hadiths } = found;
  const nothing = !!query && !quran.jump && !(pages.length + surahs.length + quran.total + duas.length + hadiths.length);
  // Kept once the person stops to look at the results.
  useEffect(() => {
    if (query.length < 2 || nothing) return;
    const timer = setTimeout(() => dispatch(addSearch(query.slice(0, 80))), REMEMBER);
    return () => clearTimeout(timer);
  }, [query, nothing, dispatch]);
  const examples = t('find.examples').split('|').map((value) => ({ value, label: value }));

  return (
    <Screen title={t('find.title')}>
      <SearchField autoFocus value={text} onChangeText={setText} placeholder={t('find.placeholder')} />
      {query ? null : (
        <>
          <ChipRow label={t('find.try')} options={examples} value="" onChange={setText} />
          {searches.length ? (
            <View style={styles.group}>
              <SectionHeader title={t('track.recentSearches')} action={t('track.clearSearches')} onAction={() => dispatch(updateSettings({ searches: [] }))} />
              <Card style={styles.list}>
                {searches.map((x, i) => (
                  <ListRow key={x} icon={History} title={x} onPress={() => setText(x)} last={i === searches.length - 1} />
                ))}
              </Card>
            </View>
          ) : null}
          <EmptyState icon={Search} body={t('find.hint')} />
        </>
      )}
      {nothing ? <EmptyState icon={Search} body={t('quran.searchEmpty', { query })} /> : null}

      {quran.jump ? (
        <Card style={styles.list}>
          <ListRow title={t('quran.goTo', { ref: quran.jump.join(':') })} subtitle={i18n.pick(getSurahMeta(quran.jump[0]))} last onPress={() => quran.jump && router.push(`/quran/${quran.jump[0]}?ayah=${quran.jump[1]}`)} />
        </Card>
      ) : null}

      <Group title={t('find.pages')} total={pages.length}>
        {pages.slice(0, SHOWN).map((p, i, list) => (
          <ListRow key={String(p.href)} title={i18n.pick(p.title)} subtitle={p.body && i18n.pick(p.body)} onPress={() => router.push(p.href)} last={i === list.length - 1} />
        ))}
      </Group>
      <Group title={t('quran.surahs')} total={surahs.length}>
        {surahs.slice(0, SHOWN).map((s, i, list) => (
          <ListRow key={s.id} title={`${num(s.id)}. ${i18n.pick(s)}`} subtitle={i18n.pick({ bn: s.meaningBn, en: s.meaningEn })} onPress={() => router.push(`/quran/${s.id}`)} last={i === list.length - 1} />
        ))}
      </Group>
      <Group title={t('find.verses')} total={quran.total} action={quran.total > SHOWN ? t('find.allVerses') : undefined} onAction={() => router.push('/quran/search')}>
        {quran.verses.slice(0, SHOWN).map((ref, i, list) => (
          <ListRow
            key={ref.join(':')}
            title={t('quran.ayahRef', { surah: i18n.pick(getSurahMeta(ref[0])), ayah: ref.join(':') })}
            subtitle={snippet(i18n.pick(getVerse(...ref)))}
            onPress={() => router.push(`/quran/${ref[0]}?ayah=${ref[1]}`)}
            last={i === list.length - 1}
          />
        ))}
      </Group>
      <Group title={t('home.dua')} total={duas.length}>
        {duas.slice(0, SHOWN).map((dua, i, list) => (
          <ListRow key={dua.key} icon={Hands} title={snippet(i18n.pick(dua))} onPress={() => setOpen({ dua })} last={i === list.length - 1} />
        ))}
      </Group>
      <Group title={t('home.hadith')} total={hadiths.length}>
        {hadiths.slice(0, SHOWN).map((hadith, i, list) => (
          <ListRow key={hadith.id} icon={Scroll} title={t('hadith.number', { n: hadith.id })} subtitle={snippet(i18n.pick(hadith))} onPress={() => setOpen({ hadith })} last={i === list.length - 1} />
        ))}
      </Group>

      <BottomSheet visible={open !== null} onClose={() => setOpen(null)} title={open && 'hadith' in open ? t('hadith.number', { n: open.hadith.id }) : t('home.dua')}>
        {open && 'dua' in open ? <DuaCard dua={open.dua} /> : null}
        {open && 'hadith' in open ? (
          <>
            <ArabicText size={23}>{open.hadith.ar}</ArabicText>
            <AppText selectable>{i18n.pick(open.hadith)}</AppText>
            <AppText variant="caption" color="textSecondary">
              {t('common.source')}: {t('hadith.source', { n: open.hadith.id })}
            </AppText>
          </>
        ) : null}
      </BottomSheet>
    </Screen>
  );
}

/** Cuts at a space, so no Bangla letter is ever split. */
const snippet = (text: string, limit = 110) => (text.length <= limit ? text : `${text.slice(0, text.lastIndexOf(' ', limit))}…`);

interface GroupProps {
  title: string;
  total: number;
  action?: string;
  onAction?: () => void;
  children: React.ReactNode;
}

function Group({ title, total, action, onAction, children }: GroupProps) {
  const { num } = useI18n();
  if (!total) return null;
  return (
    <View style={styles.group}>
      <SectionHeader title={`${title} (${num(total)})`} action={action} onAction={onAction} />
      <Card style={styles.list}>{children}</Card>
    </View>
  );
}

const styles = StyleSheet.create({ list: { paddingVertical: spacing.xs }, group: { gap: spacing.md } });
