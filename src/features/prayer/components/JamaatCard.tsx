import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Card } from '@/components/common';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';
import { weekdayOf } from '@/utils/date';

import { usePrayerMoment } from '../hooks';
import { toggleJamaat } from '../slice';
import { PRAYERS } from '../types';

/** Which of today's marked prayers were in congregation. */
export function JamaatCard() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const haptics = useHaptics();
  const dispatch = useAppDispatch();
  const { today } = usePrayerMoment();
  const done = useAppSelector((s) => s.prayer.log[today]);
  const jamaat = useAppSelector((s) => s.prayer.jamaat[today]);
  return (
    <Card style={styles.card}>
      <View>
        <AppText variant="title" accessibilityRole="header">
          {t('track.inJamaat')}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {t('track.inJamaatBody')}
        </AppText>
      </View>
      <View style={styles.row}>
        {PRAYERS.map((p) => {
          const on = !!jamaat?.includes(p);
          const off = !done?.includes(p);
          const name = t(p === 'dhuhr' && weekdayOf(today) === 5 ? 'prayer.jumuah' : `prayer.${p}`);
          return (
            <Pressable
              key={p}
              accessibilityRole="checkbox"
              aria-checked={on}
              accessibilityLabel={`${t('track.inJamaat')}: ${name}`}
              disabled={off}
              onPress={() => {
                haptics.tap();
                dispatch(toggleJamaat({ date: today, prayer: p }));
              }}
              style={[styles.chip, { backgroundColor: on ? colors.accent : colors.elevated }, off && styles.off]}
            >
              <AppText variant="caption" align="center" numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.1} style={[styles.name, { color: on ? colors.onAccent : colors.text }]}>
                {name}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  row: { flexDirection: 'row', gap: 4 },
  chip: { flex: 1, minHeight: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 1 },
  name: { fontSize: 12 },
  off: { opacity: 0.4 },
});
