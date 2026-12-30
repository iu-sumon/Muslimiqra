import { memo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, ArabicText, Card, IconButton } from '@/components/common';
import { Check, Heart, Reset, Share } from '@/components/common/icons';
import { getSurahMeta } from '@/content';
import type { DuaEntry } from '@/features/dua/data';
import { toggleFavorite } from '@/features/dua/slice';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n } from '@/i18n';
import { shareText } from '@/services/share';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';

export const DuaCard = memo(function DuaCard({ dua }: { dua: DuaEntry }) {
  const i18n = useI18n();
  const { t, lang } = i18n;
  const { colors } = useTheme();
  const haptics = useHaptics();
  const dispatch = useAppDispatch();
  const favorite = useAppSelector((s) => s.dua.favorites.includes(dua.key));
  const [count, setCount] = useState(0);
  const finished = count >= dua.repeat;

  const source = dua.verse
    ? t('quran.ayahRef', { surah: i18n.pick(getSurahMeta(dua.verse[0])), ayah: dua.verse.join(':') })
    : t('dua.hisn', { n: dua.hisnId ?? '' });
  // Citations exist in Bangla and Arabic only, so English readers see the Arabic one first.
  const citation = lang === 'bn' ? (dua.refBn ?? dua.refAr) : (dua.refAr ?? dua.refBn);

  const onCount = () => {
    if (finished) return;
    if (count + 1 === dua.repeat) haptics.success();
    else haptics.tap();
    setCount(count + 1);
  };

  return (
    <Card style={styles.card}>
      <ArabicText size={25}>{dua.ar}</ArabicText>
      {lang === 'en' && dua.transliteration ? (
        <AppText color="accentText" style={styles.italic}>
          {dua.transliteration}
        </AppText>
      ) : null}
      <AppText>{i18n.pick(dua)}</AppText>
      <View style={[styles.source, { borderLeftColor: colors.accent }]}>
        <AppText variant="caption" color="textSecondary">
          {t('common.source')}: {source}
        </AppText>
        {citation ? (
          <AppText variant="caption" color="textSecondary">
            {citation}
          </AppText>
        ) : null}
      </View>
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('dua.counter', { count, total: dua.repeat })}
          accessibilityState={{ disabled: finished }}
          onPress={onCount}
          style={({ pressed }) => [styles.counter, { backgroundColor: finished ? colors.accent : colors.accentSoft, opacity: pressed ? 0.75 : 1 }]}
        >
          {finished ? <Check size={17} color={colors.onAccent} strokeWidth={3} /> : null}
          <AppText variant="label" style={{ color: finished ? colors.onAccent : colors.accentText }}>
            {count ? i18n.num(`${count}/${dua.repeat}`) : t('dua.repeat', { n: dua.repeat })}
          </AppText>
        </Pressable>
        {count ? <IconButton icon={Reset} size={40} label={t('dua.resetCounter')} onPress={() => setCount(0)} /> : null}
        <View style={styles.flex} />
        <IconButton icon={Heart} active={favorite} label={t(favorite ? 'dua.unfavorite' : 'dua.favorite')} onPress={() => dispatch(toggleFavorite(dua.key))} />
        <IconButton icon={Share} label={t('common.share')} onPress={() => shareText([dua.ar, i18n.pick(dua), source].join('\n\n'))} />
      </View>
    </Card>
  );
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { gap: spacing.md },
  italic: { fontStyle: 'italic' },
  source: { borderLeftWidth: 2, paddingLeft: spacing.md },
  actions: { flexDirection: 'row', alignItems: 'center' },
  counter: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, borderRadius: radius.pill, paddingHorizontal: spacing.xl },
});
