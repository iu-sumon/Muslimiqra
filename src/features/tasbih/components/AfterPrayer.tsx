import { StyleSheet, View } from 'react-native';

import { DuaCard } from '@/components/cards/DuaCard';
import { AppText, Card } from '@/components/common';
import { Check } from '@/components/common/icons';
import { getByKey } from '@/features/dua/data';
import { useI18n } from '@/i18n';
import { useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';

import { AFTER_PRAYER } from '../slice';

/** Hisn al-Muslim 69: the tasbih after a prayer, with the words that complete the hundred. */
const COMPLETES = 'h:69';

/** Shows which of the three dhikr is being counted, and what to say once all are done. */
export function AfterPrayerSteps() {
  const { t, num } = useI18n();
  const { colors } = useTheme();
  const set = useAppSelector((s) => s.tasbih.set);
  if (!set) return null;
  const finished = set.step >= AFTER_PRAYER.length;
  const dua = finished ? getByKey(COMPLETES) : null;
  return (
    <>
      <View style={styles.steps}>
        {AFTER_PRAYER.map(({ id, count }, i) => {
          const done = i < set.step;
          const on = i === set.step;
          return (
            <View key={id} accessible accessibilityLabel={`${t(`dhikr.${id}`)}: ${num(done ? count : on ? set.count : 0)}/${num(count)}`} style={[styles.step, { backgroundColor: done ? colors.accent : colors.elevated, borderColor: on ? colors.accentText : 'transparent' }]}>
              {done ? (
                <Check size={18} strokeWidth={3} color={colors.onAccent} />
              ) : (
                <AppText variant="label" maxFontSizeMultiplier={1.2}>
                  {num(on ? set.count : 0)}/{num(count)}
                </AppText>
              )}
              <AppText variant="caption" align="center" numberOfLines={1} maxFontSizeMultiplier={1.1} style={{ color: done ? colors.onAccent : colors.textSecondary }}>
                {t(`dhikr.${id}`)}
              </AppText>
            </View>
          );
        })}
      </View>
      {finished ? (
        <>
          <Card>
            <AppText variant="title">{t('track.setDone')}</AppText>
            <AppText color="textSecondary">{t('track.setDoneBody')}</AppText>
          </Card>
          {dua ? <DuaCard dua={dua} /> : null}
        </>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  steps: { flexDirection: 'row', gap: spacing.sm },
  step: { flex: 1, minHeight: 62, borderRadius: radius.md, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', padding: spacing.xs },
});
