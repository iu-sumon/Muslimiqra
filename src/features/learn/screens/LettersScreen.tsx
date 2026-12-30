import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, ArabicText, BottomSheet, IconButton, PrimaryButton, ProgressBar, Screen } from '@/components/common';
import { ChevronLeft, ChevronRight, Star } from '@/components/common/icons';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { palette, radius, spacing, useTheme } from '@/theme';

import { letterForms, LETTERS, type Letter } from '../data/kids';
import { toggleLetter } from '../slice';

export function LettersScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  const { colors } = useTheme();
  const known = useAppSelector((s) => s.learn.letters);
  const [openId, setOpenId] = useState<number | null>(null);
  const open = LETTERS.find((l) => l.id === openId) ?? null;
  return (
    <Screen title={t('kids.letters')} subtitle={t('kids.lettersKnown', { n: known.length, total: LETTERS.length })}>
      <ProgressBar value={known.length / LETTERS.length} height={12} />
      <View style={styles.grid}>
        {LETTERS.map((l) => (
          <Pressable
            key={l.id}
            accessibilityRole="button"
            accessibilityLabel={i18n.pick(l.name)}
            accessibilityState={{ selected: known.includes(l.id) }}
            onPress={() => setOpenId(l.id)}
            style={({ pressed }) => [styles.cell, { backgroundColor: colors.surface, opacity: pressed ? 0.7 : 1 }]}
          >
            <ArabicText size={34} align="center">
              {l.ar}
            </ArabicText>
            <AppText variant="caption" align="center" numberOfLines={1} maxFontSizeMultiplier={1.2}>
              {i18n.pick(l.name)}
            </AppText>
            {known.includes(l.id) ? (
              <View style={styles.mark}>
                <Star size={16} color={palette.gold} fill={palette.gold} />
              </View>
            ) : null}
          </Pressable>
        ))}
      </View>
      <BottomSheet visible={open !== null} onClose={() => setOpenId(null)} title={open ? i18n.pick(open.name) : ''}>
        {open ? <LetterDetail letter={open} known={known.includes(open.id)} onMove={setOpenId} /> : null}
      </BottomSheet>
    </Screen>
  );
}

function LetterDetail({ letter, known, onMove }: { letter: Letter; known: boolean; onMove: (id: number) => void }) {
  const i18n = useI18n();
  const { t } = i18n;
  const { colors } = useTheme();
  const haptics = useHaptics();
  const dispatch = useAppDispatch();
  return (
    <>
      <View style={styles.big}>
        <IconButton icon={ChevronLeft} label={t('kids.previousLetter')} disabled={letter.id === 1} onPress={() => onMove(letter.id - 1)} />
        <ArabicText size={84} align="center" style={styles.flex}>
          {letter.ar}
        </ArabicText>
        <IconButton icon={ChevronRight} label={t('kids.nextLetter')} disabled={letter.id === LETTERS.length} onPress={() => onMove(letter.id + 1)} />
      </View>
      <View style={[styles.word, { backgroundColor: colors.elevated }]}>
        <AppText style={styles.picture}>{letter.picture}</AppText>
        <AppText variant="title" style={styles.flex}>
          {i18n.pick(letter.meaning)}
        </AppText>
        <ArabicText size={32}>{letter.word}</ArabicText>
      </View>
      <AppText variant="caption" color="textSecondary">
        {t('kids.shapes')}
      </AppText>
      <View style={styles.forms}>
        {letterForms(letter.ar).map((f) => (
          <View key={f.place} style={[styles.form, { backgroundColor: colors.elevated }]}>
            <ArabicText size={34} align="center">
              {f.text}
            </ArabicText>
            <AppText variant="caption" color="textSecondary" align="center">
              {t(`kids.${f.place}`)}
            </AppText>
          </View>
        ))}
      </View>
      <PrimaryButton
        icon={Star}
        kind={known ? 'soft' : 'filled'}
        label={t(known ? 'kids.forget' : 'kids.know')}
        onPress={() => {
          haptics.success();
          dispatch(toggleLetter(letter.id));
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  // The alphabet runs from right to left.
  grid: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: spacing.sm },
  cell: { flexBasis: '22%', flexGrow: 1, borderRadius: radius.lg, paddingBottom: spacing.sm },
  mark: { position: 'absolute', top: 8, right: 8 },
  big: { flexDirection: 'row', alignItems: 'center' },
  word: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderRadius: radius.lg, paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  picture: { fontSize: 38, lineHeight: 54 },
  forms: { flexDirection: 'row-reverse', gap: spacing.sm },
  form: { flex: 1, borderRadius: radius.md, paddingBottom: spacing.sm },
});
