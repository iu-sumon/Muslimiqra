import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Card, EmptyState, goBack, IconButton, MAX_WIDTH, PrimaryButton, Screen, SegmentedControl, Toggle } from '@/components/common';
import { Brain, Play, Trash } from '@/components/common/icons';
import { getSurahMeta, getSurahText } from '@/content';
import { useToday } from '@/features/prayer/hooks';
import { PlayerBar } from '@/features/quran/components/PlayerBar';
import { playFrom, stop, useRecitation } from '@/features/quran/recitation';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';

import { CoveredVerse, type Cover } from '../components/CoveredVerse';
import { intervalOf, nextLevel, removePassage, reviewPassage, type Passage, type Recall } from '../slice';

const RECALLS: Recall[] = ['again', 'shaky', 'clean'];
const PLAYER_SPACE = 150;

export function PracticeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useI18n();
  const passage = useAppSelector((s) => s.hifz.passages.find((p) => p.id === id));
  if (passage) return <Practice passage={passage} />;
  return (
    <Screen title={t('hifz.title')}>
      <EmptyState icon={Brain} body={t('hifz.missing')} />
    </Screen>
  );
}

function Practice({ passage }: { passage: Passage }) {
  const i18n = useI18n();
  const { t, num } = i18n;
  const insets = useSafeAreaInsets();
  const haptics = useHaptics();
  const dispatch = useAppDispatch();
  const today = useToday();
  const { arabicSize, reciterId } = useAppSelector((s) => s.quran.prefs);
  const [cover, setCover] = useState<Cover>('none');
  const [meaning, setMeaning] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const { surah, from, to } = passage;
  const text = getSurahText(surah);

  // Recitation runs to the end of the surah, so stop it where the passage ends and when leaving.
  const recitation = useRecitation();
  const started = useRef(false);
  const past = !!recitation && (recitation.surah !== surah || recitation.ayah > to);
  useEffect(() => {
    if (started.current && past) stop();
  }, [past]);
  useEffect(
    () => () => {
      if (started.current) stop();
    },
    [],
  );

  const finish = (recall: Recall) => {
    if (recall === 'again') haptics.tap();
    else haptics.success();
    dispatch(reviewPassage({ id: passage.id, recall, today }));
    goBack();
  };

  return (
    <Screen
      scroll={false}
      title={i18n.pick(getSurahMeta(surah))}
      subtitle={t('hifz.verses', { from, to })}
      right={
        <IconButton
          icon={Play}
          tone="surface"
          label={t('quran.play')}
          onPress={() => {
            started.current = true;
            playFrom(surah, from, reciterId);
          }}
        />
      }
    >
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + (recitation ? PLAYER_SPACE : spacing.xxl) }]}>
        <SegmentedControl
          label={t('hifz.cover')}
          options={[
            { value: 'none', label: t('hifz.coverNone') },
            { value: 'half', label: t('hifz.coverHalf') },
            { value: 'all', label: t('hifz.coverAll') },
          ]}
          value={cover}
          onChange={setCover}
        />
        <View style={styles.meaning}>
          <AppText variant="label" style={styles.flex}>
            {t('quran.showTranslation')}
          </AppText>
          <Toggle label={t('quran.showTranslation')} value={meaning} onChange={setMeaning} />
        </View>
        {cover === 'none' ? null : (
          <AppText variant="caption" color="textSecondary">
            {t('hifz.tapWord')}
          </AppText>
        )}
        <Card style={styles.verses}>
          {Array.from({ length: to - from + 1 }, (_, i) => from + i).map((ayah) => (
            <View key={ayah}>
              <AppText variant="caption" color="accentText">
                {num(`${surah}:${ayah}`)}
              </AppText>
              <CoveredVerse key={cover} arabic={text.ar[ayah - 1] ?? ''} size={arabicSize} cover={cover} />
              {meaning ? <AppText color="textSecondary">{text[i18n.lang][ayah - 1]}</AppText> : null}
            </View>
          ))}
        </Card>

        <AppText variant="h2" accessibilityRole="header">
          {t('hifz.rate')}
        </AppText>
        {RECALLS.map((recall) => {
          const days = intervalOf(nextLevel(passage, recall, today));
          return (
            <PrimaryButton
              key={recall}
              kind={recall === 'clean' ? 'filled' : 'soft'}
              label={`${t(`hifz.${recall}`)} (${days === 1 ? t('common.tomorrow') : t('common.inDays', { n: days })})`}
              onPress={() => finish(recall)}
            />
          );
        })}
        <PrimaryButton
          kind="soft"
          icon={Trash}
          label={t(confirming ? 'hifz.removeConfirm' : 'hifz.remove')}
          onPress={() => {
            if (!confirming) return setConfirming(true);
            goBack();
            dispatch(removePassage(passage.id));
          }}
          style={styles.remove}
        />
      </ScrollView>
      <PlayerBar bottom={insets.bottom + spacing.md} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: spacing.lg, gap: spacing.md, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  meaning: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 44 },
  verses: { gap: spacing.xl },
  remove: { marginTop: spacing.xl },
});
