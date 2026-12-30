import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, ArabicText, Card, EmptyState, goBack, PrimaryButton, ProgressBar, Screen } from '@/components/common';
import { Star } from '@/components/common/icons';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';

import { meaningOf, NAMES } from '../names';
import { shuffle } from '../quiz';
import { toggleName } from '../slice';

const DECK = 10;

/** Ten cards at a time. Names not memorised yet come first. */
export function NamesPracticeScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  const haptics = useHaptics();
  const dispatch = useAppDispatch();
  const known = useAppSelector((s) => s.learn.names);
  const makeDeck = () => {
    const left = NAMES.filter((n) => !known.includes(n.id)).slice(0, DECK);
    return shuffle(left.length ? left : shuffle(NAMES).slice(0, DECK));
  };
  const [deck, setDeck] = useState(makeDeck);
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(false);
  const [learned, setLearned] = useState(0);
  const name = deck[index];

  const answer = (knows: boolean) => {
    if (!name) return;
    if (knows) {
      haptics.success();
      setLearned(learned + 1);
    } else haptics.tap();
    if (known.includes(name.id) !== knows) dispatch(toggleName(name.id));
    setShown(false);
    setIndex(index + 1);
  };

  return (
    <Screen title={t('names.practise')} subtitle={name ? t('names.card', { n: index + 1, total: deck.length }) : undefined}>
      <ProgressBar value={index / deck.length} />
      {name ? (
        <>
          <Pressable accessibilityRole="button" accessibilityHint={shown ? undefined : t('names.reveal')} onPress={() => setShown(true)}>
            <Card style={styles.card}>
              <ArabicText size={56} align="center">
                {name.ar}
              </ArabicText>
              {shown ? (
                <View>
                  <AppText variant="h2" align="center">
                    {i18n.pick(name)}
                  </AppText>
                  <AppText align="center" color="textSecondary">
                    {meaningOf(name, i18n.lang)}
                  </AppText>
                </View>
              ) : (
                <AppText align="center" color="textSecondary">
                  {t('names.reveal')}
                </AppText>
              )}
            </Card>
          </Pressable>
          {shown ? (
            <>
              <PrimaryButton label={t('names.iKnow')} onPress={() => answer(true)} />
              <PrimaryButton kind="soft" label={t('names.notYet')} onPress={() => answer(false)} />
            </>
          ) : null}
        </>
      ) : (
        <>
          <EmptyState icon={Star} title={t('names.finished')} body={t('names.finishedBody', { n: learned, total: deck.length })} />
          <PrimaryButton
            label={t('names.more')}
            onPress={() => {
              setDeck(makeDeck());
              setIndex(0);
              setLearned(0);
            }}
          />
          <PrimaryButton kind="soft" label={t('common.done')} onPress={goBack} />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({ card: { minHeight: 280, justifyContent: 'center', gap: spacing.lg } });
