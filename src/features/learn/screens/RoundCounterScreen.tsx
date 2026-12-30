import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useKeepAwake } from 'expo-keep-awake';
import { useLocalSearchParams } from 'expo-router';

import { AppText, Card, IconButton, ListRow, PrimaryButton, Screen, SegmentedControl } from '@/components/common';
import { Hands, Reset, Undo } from '@/components/common/icons';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing, useTheme } from '@/theme';

import { DuaSheet } from '../components/DuaSheet';
import { changeRounds, resetRounds, ROUNDS, type RoundKind } from '../slice';

export function RoundCounterScreen() {
  const params = useLocalSearchParams<{ kind?: string }>();
  const { t, num } = useI18n();
  const { colors } = useTheme();
  const haptics = useHaptics();
  const dispatch = useAppDispatch();
  useKeepAwake();
  const [kind, setKind] = useState<RoundKind>(params.kind === 'sai' ? 'sai' : 'tawaf');
  const [dua, setDua] = useState<string | null>(null);
  const done = useAppSelector((s) => s.learn.rounds[kind]);
  const finished = done === ROUNDS;
  // Odd laps of sa'i run from Safa to Marwah, even ones back again.
  const hint = finished ? t(`hajj.${kind}Done`) : kind === 'tawaf' ? t('hajj.tawafHint') : t(done % 2 === 0 ? 'hajj.toMarwah' : 'hajj.toSafa');

  const add = () => {
    if (finished) return;
    if (done + 1 === ROUNDS) haptics.success();
    else haptics.tap();
    dispatch(changeRounds({ kind, by: 1 }));
  };

  return (
    <Screen title={t('hajj.counter')} subtitle={t('hajj.counterAwake')}>
      <SegmentedControl
        label={t('hajj.counter')}
        options={[
          { value: 'tawaf', label: t('hajj.tawaf') },
          { value: 'sai', label: t('hajj.sai') },
        ]}
        value={kind}
        onChange={setKind}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('hajj.countLabel', { n: done, total: ROUNDS })}
        accessibilityState={{ disabled: finished }}
        onPress={add}
        style={({ pressed }) => [styles.circle, { backgroundColor: colors.surface, borderColor: finished ? colors.accent : colors.track, transform: [{ scale: pressed && !finished ? 0.97 : 1 }] }]}
      >
        <AppText variant="display" style={styles.number} maxFontSizeMultiplier={1.1}>
          {num(done)}
        </AppText>
        <AppText color="textSecondary">{t('hajj.ofSeven', { total: ROUNDS })}</AppText>
      </Pressable>
      <View style={styles.dots}>
        {Array.from({ length: ROUNDS }, (_, i) => (
          <View key={i} style={[styles.dot, { backgroundColor: i < done ? colors.accent : colors.track }]} />
        ))}
      </View>
      <AppText variant="title" align="center" accessibilityLiveRegion="polite">
        {hint}
      </AppText>
      <View style={styles.actions}>
        <IconButton icon={Undo} tone="surface" label={t('hajj.undo')} disabled={!done} onPress={() => dispatch(changeRounds({ kind, by: -1 }))} size={54} />
        <PrimaryButton kind="soft" icon={Reset} label={t('hajj.restart')} disabled={!done} onPress={() => dispatch(resetRounds(kind))} style={styles.flex} />
      </View>
      <Card style={styles.list}>
        <ListRow icon={Hands} title={t(kind === 'tawaf' ? 'hajj.cornerDua' : 'hajj.safaDua')} onPress={() => setDua(kind === 'tawaf' ? 'h:235' : 'h:236')} last />
      </Card>
      <DuaSheet duaKey={dua} onClose={() => setDua(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  circle: { width: '78%', maxWidth: 320, aspectRatio: 1, borderRadius: 999, borderWidth: 12, alignSelf: 'center', alignItems: 'center', justifyContent: 'center' },
  number: { fontSize: 88, lineHeight: 112 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: spacing.sm },
  dot: { width: 14, height: 14, borderRadius: 7 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  list: { paddingVertical: spacing.xs },
});
