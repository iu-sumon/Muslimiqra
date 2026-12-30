import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useIsFocused, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, ArabicText, Card, goBack, IconButton, ListRow, MAX_WIDTH, PrimaryButton } from '@/components/common';
import { ArrowLeft, Book, Check, Pause, Play, Repeat, Share, SkipBack, SkipForward, type LucideIcon } from '@/components/common/icons';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n } from '@/i18n';
import { shareText } from '@/services/share';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { palette, radius, spacing, ThemeOverride, useTheme } from '@/theme';

import { NameWave } from '../components/NameWave';
import { goToName, showIfOther, stopNames, toggleNameRepeat, toggleNames, useNamePlayer } from '../namePlayer';
import { meaningOf, NAMES, type NameOfAllah } from '../names';
import { toggleName } from '../slice';

const TABS = ['player', 'details'] as const;
type Tab = (typeof TABS)[number];

/** The 99 names, spoken one after another. A night page, except in the Light theme. */
export function NamePlayerScreen() {
  return (
    <ThemeOverride mode="night">
      <PlayerPage />
    </ThemeOverride>
  );
}

function PlayerPage() {
  const i18n = useI18n();
  const { t } = i18n;
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const asked = Number(useLocalSearchParams<{ id?: string }>().id);
  const id = useNamePlayer('id');
  const [tab, setTab] = useState<Tab>('player');
  const { brand } = useTheme();
  const name = NAMES[id - 1] ?? NAMES[0]!;

  // A link can open the page at a name. Coming from a Listen button, that name is already playing.
  useEffect(() => {
    if (NAMES[asked - 1]) showIfOther(asked);
  }, [asked]);
  useEffect(() => stopNames, []);

  return (
    <LinearGradient colors={brand.night} style={styles.flex}>
      {focused ? <StatusBar style={brand.skyIsDark ? 'light' : 'dark'} /> : null}
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <IconButton icon={ArrowLeft} tone="surface" label={t('common.back')} onPress={goBack} />
        <AppText variant="label" color="textSecondary" align="center" accessibilityRole="header" style={styles.flex}>
          {t('names.count', { n: id })}
        </AppText>
        <RoundButton icon={Share} size={44} label={t('common.share')} onPress={() => shareText(`${name.ar}\n${i18n.pick(name)}\n${meaningOf(name, i18n.lang)}`)} />
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <NameTitle name={name} />
        {tab === 'player' ? <Player id={id} /> : <Details name={name} />}
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.xl }]}>
        <Tabs value={tab} onChange={setTab} />
      </View>
    </LinearGradient>
  );
}

function NameTitle({ name }: { name: NameOfAllah }) {
  const i18n = useI18n();
  const { width } = useWindowDimensions();
  const ink = { color: useTheme().brand.nightInk };
  const letters = name.ar.replace(/[\u064B-\u065F\u0670]/g, '').length;
  const size = Math.min(92, (Math.min(width, 460) - 48) / Math.max(3.1, letters * 0.37));
  return (
    <View accessible accessibilityLiveRegion="polite" accessibilityLabel={`${i18n.pick(name)}, ${meaningOf(name, i18n.lang)}`} style={styles.title}>
      <ArabicText size={size} align="center" maxFontSizeMultiplier={1} style={ink}>
        {name.ar}
      </ArabicText>
      <AppText variant="h2" align="center" style={ink}>
        {i18n.pick(name)}
      </AppText>
      <AppText align="center" color="textSecondary">
        {meaningOf(name, i18n.lang)}
      </AppText>
    </View>
  );
}

function Player({ id }: { id: number }) {
  const { t } = useI18n();
  const playing = useNamePlayer('playing');
  const repeat = useNamePlayer('repeat');
  const failed = useNamePlayer('failed');
  return (
    <View style={styles.player}>
      <NameWave id={id} />
      {failed ? (
        <AppText variant="caption" color="danger" align="center" accessibilityLiveRegion="polite">
          {t('names.failed')}
        </AppText>
      ) : null}
      <View style={styles.controls}>
        <IconButton icon={Repeat} tone={repeat ? 'accent' : 'plain'} label={t(repeat ? 'names.repeatOn' : 'names.repeatOff')} onPress={toggleNameRepeat} />
        <IconButton icon={SkipBack} size={52} label={t('names.previous')} disabled={id === 1} onPress={() => goToName(id - 1)} />
        <RoundButton icon={playing ? Pause : Play} size={76} label={t(playing ? 'quran.pause' : 'quran.play')} onPress={toggleNames} />
        <IconButton icon={SkipForward} size={52} label={t('names.next')} disabled={id === NAMES.length} onPress={() => goToName(id + 1)} />
        <KnownButton id={id} />
      </View>
    </View>
  );
}

function useKnown(id: number) {
  const dispatch = useAppDispatch();
  const haptics = useHaptics();
  const known = useAppSelector((s) => s.learn.names.includes(id));
  const toggle = () => {
    haptics.success();
    dispatch(toggleName(id));
  };
  return { known, toggle };
}

function KnownButton({ id }: { id: number }) {
  const { t } = useI18n();
  const { known, toggle } = useKnown(id);
  return <IconButton icon={Check} tone={known ? 'accent' : 'plain'} label={t(known ? 'names.unmark' : 'names.mark')} onPress={toggle} />;
}

function Details({ name }: { name: NameOfAllah }) {
  const { t } = useI18n();
  const { known, toggle } = useKnown(name.id);
  return (
    <View style={styles.details}>
      <PrimaryButton icon={Check} kind={known ? 'soft' : 'filled'} label={t(known ? 'names.unmark' : 'names.mark')} onPress={toggle} />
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
      <AppText variant="caption" color="textSecondary">
        {t('names.recordings')}
      </AppText>
    </View>
  );
}

function RoundButton({ icon: Icon, size, label, onPress }: { icon: LucideIcon; size: number; label: string; onPress: () => void }) {
  const { brand } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => pressed && styles.pressed}>
      <LinearGradient colors={brand.button} style={[styles.round, { width: size, height: size }]}>
        <Icon size={size * 0.42} color={palette.white} fill={Icon === Share ? 'none' : palette.white} />
      </LinearGradient>
    </Pressable>
  );
}

/** One pill in two halves. The open half is filled. */
function Tabs({ value, onChange }: { value: Tab; onChange: (tab: Tab) => void }) {
  const { t } = useI18n();
  const { colors, brand } = useTheme();
  return (
    <View accessibilityRole="tablist" style={[styles.tabs, { borderColor: brand.nightEdge }]}>
      {TABS.map((tab) => {
        const selected = tab === value;
        return (
          <Pressable key={tab} accessibilityRole="tab" aria-selected={selected} onPress={() => onChange(tab)} style={styles.flex}>
            <LinearGradient colors={selected ? brand.button : ['transparent', 'transparent']} style={styles.tab}>
              <AppText variant="title" align="center" style={{ color: selected ? palette.white : colors.textSecondary }}>
                {t(`names.${tab}`)}
              </AppText>
            </LinearGradient>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', paddingHorizontal: spacing.lg },
  content: { flexGrow: 1, justifyContent: 'space-evenly', width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.lg, gap: spacing.xl },
  title: { alignItems: 'center' },
  player: { gap: spacing.huge },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%', maxWidth: 400, alignSelf: 'center' },
  round: { borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  details: { gap: spacing.lg },
  about: { gap: spacing.sm },
  footer: { alignItems: 'center', paddingTop: spacing.sm, paddingHorizontal: spacing.lg },
  tabs: { flexDirection: 'row', width: '100%', maxWidth: 300, borderRadius: radius.pill, borderWidth: 2, overflow: 'hidden' },
  tab: { minHeight: 46, alignItems: 'center', justifyContent: 'center' },
});
