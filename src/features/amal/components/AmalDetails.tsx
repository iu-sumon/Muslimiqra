import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, type Href } from 'expo-router';

import { Ring } from '@/components/cards/Ring';
import { AppText, ChipRow, IconButton, PrimaryButton } from '@/components/common';
import { Check, Minus, Plus, Reset } from '@/components/common/icons';
import { TextField } from '@/components/forms/TextField';
import { selectDhikr } from '@/features/tasbih/slice';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n } from '@/i18n';
import { useAppDispatch } from '@/store/hooks';
import { spacing } from '@/theme';
import type { DateKey } from '@/utils/date';
import { toLatinDigits } from '@/utils/number';

import { TARGET_CHOICES, UNITS, type AmalProgress } from '../progress';
import { addAmal, AMAL_MAX, resetAmal, setAmalTarget, toggleAmal, type AmalId } from '../slice';

const LINKS: Record<AmalId, Href> = {
  morning: '/dua/session?category=morning',
  evening: '/dua/session?category=evening',
  quran: '/quran',
  durood: '/tasbih',
  istighfar: '/tasbih',
  dua: '/dua',
};

/** Counting, the target and the page for one part of today's worship. */
export function AmalDetails({ item, today, onClose }: { item: AmalProgress; today: DateKey; onClose: () => void }) {
  const { t, num } = useI18n();
  const haptics = useHaptics();
  const dispatch = useAppDispatch();
  const { id, count, target, done } = item;
  const [typed, setTyped] = useState(num(target));
  const typedNumber = Number(toLatinDigits(typed.trim()) || NaN);
  const valid = Number.isInteger(typedNumber) && typedNumber >= 1 && typedNumber <= AMAL_MAX[id];
  const dhikr = id === 'durood' || id === 'istighfar';
  const add = (by: number) => {
    if (count < target && count + by >= target) haptics.success();
    else haptics.tap();
    dispatch(addAmal({ date: today, id, by }));
  };
  const setTarget = (n: number) => dispatch(setAmalTarget({ date: today, id, target: n }));
  const open = () => {
    if (dhikr) dispatch(selectDhikr(id));
    onClose();
    router.navigate(LINKS[id]);
  };
  return (
    <>
      <View style={styles.count}>
        <IconButton icon={Minus} tone="surface" size={52} label={t('amal.less')} disabled={count === 0} onPress={() => add(-1)} />
        <Ring value={item.part} size={148} width={11}>
          <AppText variant="display" adjustsFontSizeToFit numberOfLines={1} maxFontSizeMultiplier={1.1} style={styles.number} align="center" accessibilityLiveRegion="polite">
            {num(count)}
          </AppText>
          <AppText variant="caption" color="textSecondary" maxFontSizeMultiplier={1.1}>
            {t(`amal.${UNITS[id]}`, { n: `/ ${num(target)}` })}
          </AppText>
        </Ring>
        <IconButton icon={Plus} tone="accent" size={52} label={t('amal.more')} disabled={count >= AMAL_MAX[id]} onPress={() => add(1)} />
      </View>
      {dhikr ? (
        <View style={styles.row}>
          {[10, 33, 100].map((n) => (
            <PrimaryButton key={n} kind="soft" label={`+${num(n)}`} onPress={() => add(n)} style={styles.quick} />
          ))}
        </View>
      ) : null}
      <AppText align="center" color={done ? 'accentText' : 'textSecondary'}>
        {done ? t('amal.reached') : t('amal.left', { n: target - count })}
      </AppText>
      <PrimaryButton label={t(`amal.open_${id === 'morning' || id === 'evening' ? 'adhkar' : dhikr ? 'dhikr' : id}`)} onPress={open} />
      <TextField
        label={t('amal.target')}
        value={typed}
        keyboardType="number-pad"
        selectTextOnFocus
        maxLength={String(AMAL_MAX[id]).length}
        error={valid ? undefined : t('amal.targetRange', { max: AMAL_MAX[id] })}
        onChangeText={(text) => {
          setTyped(num(toLatinDigits(text)));
          const n = Number(toLatinDigits(text.trim()) || NaN);
          if (Number.isInteger(n) && n >= 1 && n <= AMAL_MAX[id]) setTarget(n);
        }}
      />
      <ChipRow
        label={t('amal.target')}
        options={TARGET_CHOICES[id].map((value) => ({ value, label: num(value) }))}
        value={target}
        onChange={(n) => {
          setTyped(num(n));
          setTarget(n);
        }}
      />
      <AppText variant="caption" color="textSecondary">
        {t(`amal.how_${id === 'morning' || id === 'evening' ? 'adhkar' : dhikr ? 'dhikr' : id}`)}
      </AppText>
      <PrimaryButton
        kind="soft"
        icon={done ? Reset : Check}
        label={t(item.reached ? 'amal.restart' : done ? 'amal.unmark' : 'amal.markDone')}
        onPress={() => {
          if (done) haptics.tap();
          else haptics.success();
          dispatch(item.reached ? resetAmal({ date: today, id }) : toggleAmal({ date: today, id }));
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  count: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly' },
  number: { maxWidth: 112 },
  row: { flexDirection: 'row', gap: spacing.sm },
  quick: { flex: 1, minHeight: 46, paddingHorizontal: spacing.sm },
});
