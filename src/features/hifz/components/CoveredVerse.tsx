import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ArabicText } from '@/components/common';
import { useI18n } from '@/i18n';
import { spacing, useTheme } from '@/theme';

import { splitWords } from '../words';

export type Cover = 'none' | 'half' | 'all';

/** A verse whose words can be covered. Tapping a covered word shows it. */
export function CoveredVerse({ arabic, size, cover }: { arabic: string; size: number; cover: Cover }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const words = useMemo(() => splitWords(arabic), [arabic]);
  const [shown, setShown] = useState<ReadonlySet<number>>(new Set());
  if (cover === 'none') return <ArabicText size={size}>{arabic}</ArabicText>;
  return (
    <View style={styles.line}>
      {words.map((word, i) => {
        const covered = (cover === 'all' || i % 2 === 1) && !shown.has(i);
        return covered ? (
          <Pressable
            key={i}
            accessibilityRole="button"
            accessibilityLabel={t('hifz.coveredWord', { n: i + 1 })}
            onPress={() => setShown(new Set(shown).add(i))}
          >
            <ArabicText size={size} style={styles.hidden} accessible={false} aria-hidden>
              {word}
            </ArabicText>
            <View style={[styles.cover, { backgroundColor: colors.track, top: size * 0.62, bottom: size * 0.42 }]} />
          </Pressable>
        ) : (
          <ArabicText key={i} size={size}>
            {word}
          </ArabicText>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row-reverse', flexWrap: 'wrap', columnGap: spacing.sm },
  hidden: { opacity: 0 },
  cover: { position: 'absolute', left: 0, right: 0, borderRadius: 8 },
});
