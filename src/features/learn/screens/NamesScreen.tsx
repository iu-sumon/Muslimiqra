import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, ArabicText, BottomSheet, Card, EmptyState, IconButton, ListRow, MAX_WIDTH, PrimaryButton, ProgressBar, Screen, SegmentedControl } from '@/components/common';
import { Book, Brain, Check, ChevronLeft, ChevronRight, Layers, Play, Search, Share } from '@/components/common/icons';
import { SearchField } from '@/components/forms/SearchField';
import { useToday } from '@/features/prayer/hooks';
import { Sky } from '@/features/prayer/components/Sky';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n } from '@/i18n';
import { shareText } from '@/services/share';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fade, palette, radius, spacing, useTheme } from '@/theme';
import { toEpochDay } from '@/utils/date';

import { NameMedallion } from '../components/NameArt';
import { playNames } from '../namePlayer';
import { findNames, meaningOf, NAMES, type NameOfAllah } from '../names';
import { toggleName } from '../slice';

type Filter = 'all' | 'left' | 'known';

export function NamesScreen() {
  const i18n = useI18n();
  const { t, num } = i18n;
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const today = useToday();
  const known = useAppSelector((s) => s.learn.names);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [openId, setOpenId] = useState<number | null>(null);
  const list = useMemo(() => findNames(query).filter((n) => filter === 'all' || known.includes(n.id) === (filter === 'known')), [query, filter, known]);
  const daily = NAMES[toEpochDay(today) % NAMES.length] ?? NAMES[0];
  const open = NAMES.find((n) => n.id === openId) ?? null;

  return (
    <Screen scroll={false} title={t('names.title')} subtitle={t('names.progress', { n: known.length })}>
      <FlatList
        data={list}
        numColumns={2}
        keyExtractor={(n) => String(n.id)}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        columnWrapperStyle={styles.columns}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxl }]}
        ListHeaderComponent={
          <View style={styles.head}>
            <ListenCard />
            {daily ? (
              <Pressable accessibilityRole="button" onPress={() => setOpenId(daily.id)}>
                <Sky style={styles.daily}>
                  <AppText variant="caption" color="textSecondary" align="center">
                    {t('names.today')}
                  </AppText>
                  <ArabicText size={40} align="center">
                    {daily.ar}
                  </ArabicText>
                  <AppText variant="title" align="center">
                    {i18n.pick(daily)}
                  </AppText>
                  <AppText align="center" color="textSecondary">
                    {meaningOf(daily, i18n.lang)}
                  </AppText>
                </Sky>
              </Pressable>
            ) : null}
            <ProgressBar value={known.length / NAMES.length} />
            <PrimaryButton icon={Layers} label={t('names.practise')} onPress={() => router.push('/names/practice')} />
            <PrimaryButton kind="soft" icon={Brain} label={t('track.namesQuiz')} onPress={() => router.push('/names/quiz')} />
            <SearchField value={query} onChangeText={setQuery} placeholder={t('names.search')} />
            <SegmentedControl
              label={t('names.filter')}
              options={[
                { value: 'all', label: t('common.all') },
                { value: 'left', label: t('names.left') },
                { value: 'known', label: t('names.known') },
              ]}
              value={filter}
              onChange={setFilter}
            />
          </View>
        }
        ListEmptyComponent={<EmptyState icon={Search} body={t(query ? 'names.none' : filter === 'known' ? 'names.noneKnown' : 'names.allKnown')} />}
        ListFooterComponent={
          <Card style={styles.about}>
            <AppText>{t('names.hadith')}</AppText>
            <AppText variant="caption" color="textSecondary">
              {t('names.hadithRef')}
            </AppText>
            <AppText variant="caption" color="textSecondary">
              {t('names.listNote')}
            </AppText>
            <ListRow icon={Book} title={t('names.verse')} subtitle={t('names.verseRef')} onPress={() => router.push('/quran/59?ayah=22')} last />
          </Card>
        }
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${num(item.id)}. ${i18n.pick(item)}, ${meaningOf(item, i18n.lang)}${known.includes(item.id) ? `, ${t('names.known')}` : ''}`}
            onPress={() => setOpenId(item.id)}
            style={({ pressed }) => [styles.tile, { backgroundColor: colors.surface, opacity: pressed ? 0.7 : 1 }]}
          >
            <View style={styles.tileTop}>
              <AppText variant="caption" color="textSecondary">
                {num(item.id)}
              </AppText>
              {known.includes(item.id) ? <Check size={16} color={colors.accentText} strokeWidth={3} /> : null}
            </View>
            <ArabicText size={27} align="center">
              {item.ar}
            </ArabicText>
            <AppText variant="label" align="center">
              {i18n.pick(item)}
            </AppText>
            <AppText variant="caption" color="textSecondary" align="center">
              {meaningOf(item, i18n.lang)}
            </AppText>
          </Pressable>
        )}
      />
      <BottomSheet visible={open !== null} onClose={() => setOpenId(null)} title={open ? `${num(open.id)}. ${i18n.pick(open)}` : ''}>
        {open ? <NameDetail name={open} known={known.includes(open.id)} onMove={setOpenId} onClose={() => setOpenId(null)} /> : null}
      </BottomSheet>
    </Screen>
  );
}

/** Starts the sound here: browsers only allow it straight after a press. */
function listen(id: number) {
  playNames(id);
  router.push(`/names/player?id=${id}`);
}

function ListenCard() {
  const { brand } = useTheme();
  const { t } = useI18n();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={t('names.listenAll')} onPress={() => listen(1)} style={({ pressed }) => pressed && styles.pressed}>
      <LinearGradient colors={brand.night} style={[styles.listen, { borderColor: fade(brand.nightEdge, 0.35) }]}>
        <NameMedallion size={104} />
        <View style={styles.listenText}>
          <AppText variant="h2" style={{ color: brand.nightInk }}>
            {t('names.short')}
          </AppText>
          <LinearGradient colors={brand.button} style={styles.listenButton}>
            <Play size={16} color={palette.white} fill={palette.white} />
            <AppText variant="label" style={styles.white}>
              {t('names.listen')}
            </AppText>
          </LinearGradient>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

function NameDetail({ name, known, onMove, onClose }: { name: NameOfAllah; known: boolean; onMove: (id: number) => void; onClose: () => void }) {
  const i18n = useI18n();
  const { t } = i18n;
  const dispatch = useAppDispatch();
  const haptics = useHaptics();
  const meaning = meaningOf(name, i18n.lang);
  return (
    <>
      <View style={styles.detail}>
        <IconButton icon={ChevronLeft} label={t('names.previous')} disabled={name.id === 1} onPress={() => onMove(name.id - 1)} />
        <View style={styles.flex}>
          <ArabicText size={46} align="center">
            {name.ar}
          </ArabicText>
          <AppText variant="title" align="center">
            {meaning}
          </AppText>
        </View>
        <IconButton icon={ChevronRight} label={t('names.next')} disabled={name.id === NAMES.length} onPress={() => onMove(name.id + 1)} />
      </View>
      <PrimaryButton
        icon={Play}
        kind="soft"
        label={t('names.listen')}
        onPress={() => {
          onClose();
          listen(name.id);
        }}
      />
      <PrimaryButton
        icon={Check}
        kind={known ? 'soft' : 'filled'}
        label={t(known ? 'names.unmark' : 'names.mark')}
        onPress={() => {
          haptics.success();
          dispatch(toggleName(name.id));
        }}
      />
      <PrimaryButton icon={Share} kind="soft" label={t('common.share')} onPress={() => shareText(`${name.ar}\n${i18n.pick(name)}\n${meaning}`)} />
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.8 },
  white: { color: palette.white },
  listen: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1 },
  listenText: { flex: 1, alignItems: 'flex-start', gap: spacing.sm },
  listenButton: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderRadius: radius.pill, paddingHorizontal: spacing.lg, minHeight: 40 },
  content: { paddingHorizontal: spacing.lg, gap: spacing.md, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  columns: { gap: spacing.md },
  head: { gap: spacing.lg },
  daily: { borderRadius: radius.lg, padding: spacing.xl, gap: spacing.sm },
  tile: { flex: 1, maxWidth: '50%', borderRadius: radius.lg, padding: spacing.md, gap: spacing.xs },
  tileTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  detail: { flexDirection: 'row', alignItems: 'center', paddingBottom: spacing.md },
  about: { gap: spacing.sm, marginTop: spacing.md },
});
