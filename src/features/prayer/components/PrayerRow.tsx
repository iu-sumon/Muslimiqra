import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';

import { AppText, IconButton } from '@/components/common';
import { Check, VolumeOff, VolumeOn } from '@/components/common/icons';
import { useI18n } from '@/i18n';
import { radius, spacing, useTheme } from '@/theme';

import type { PrayerName } from '../types';
import { PrayerGlyph } from './PrayerGlyph';

const RAIL = 28;
const SOUND = 44;

interface PrayerRowProps {
  name: PrayerName;
  label: string;
  /** When it begins and ends, already written out. */
  range: string;
  /** The first and the last row end the line that joins the dots. */
  place?: 'first' | 'last';
  /** Its time is running now. */
  active: boolean;
  prayed: boolean;
  /** Missing until the prayer's time has begun. */
  onMark?: () => void;
  sound: boolean;
  onSound: () => void;
}

/** One prayer on the timeline. Pressing it marks the prayer, and the speaker turns its reminder on or off. */
export function PrayerRow({ name, label, range, place, active, prayed, onMark, sound, onSound }: PrayerRowProps) {
  const { colors } = useTheme();
  const { t } = useI18n();
  const body = (
    <>
      <Rail place={place}>
        {prayed ? (
          <View style={[styles.dot, { backgroundColor: colors.accent }]}>
            <Check size={15} strokeWidth={3.2} color={colors.onAccent} />
          </View>
        ) : (
          <View style={[styles.dot, { backgroundColor: colors.surface }, onMark ? { borderWidth: 2, borderColor: colors.accent } : null]}>
            <View style={[styles.core, { backgroundColor: onMark ? colors.accent : colors.textSecondary }]} />
          </View>
        )}
      </Rail>
      <View style={[styles.card, { backgroundColor: active ? colors.accentSoft : colors.surface, borderColor: active ? colors.accent : 'transparent' }]}>
        <View style={[styles.tile, { backgroundColor: colors.background }]}>
          <PrayerGlyph name={name} size={38} horizon={colors.accentText} />
        </View>
        <View style={styles.text}>
          <AppText variant="title" color={active ? 'accentText' : 'text'}>
            {label}
          </AppText>
          <AppText variant="caption" color={active ? 'text' : 'textSecondary'}>
            {range}
          </AppText>
        </View>
      </View>
    </>
  );
  return (
    <View>
      {onMark ? (
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: prayed }}
          aria-checked={prayed}
          accessibilityLabel={`${t('prayer.prayed', { name: label })}. ${range}`}
          onPress={onMark}
          style={({ pressed }) => [styles.row, pressed && styles.pressed]}
        >
          {body}
        </Pressable>
      ) : (
        <View style={styles.row}>{body}</View>
      )}
      {/* Beside the row and not inside it: a button cannot hold another button. */}
      <View style={styles.sound}>
        <IconButton icon={sound ? VolumeOn : VolumeOff} size={SOUND} ink="accent" label={t(sound ? 'prayer.remindOff' : 'prayer.remindOn', { name: label })} onPress={onSound} />
      </View>
    </View>
  );
}

/** Sunrise ends Fajr and is no prayer, so it is only a mark on the line. */
export function SunriseMark({ label, time }: { label: string; time: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.mark}>
      <Rail>
        <View style={[styles.small, { backgroundColor: colors.background, borderColor: colors.textSecondary }]} />
      </Rail>
      <AppText variant="caption" color="textSecondary" style={styles.markText}>
        {label}  {time}
      </AppText>
    </View>
  );
}

function Rail({ place, children }: { place?: 'first' | 'last'; children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={styles.rail}>
      <View aria-hidden style={[styles.line, place === 'first' && { top: '50%' }, place === 'last' && { bottom: '50%' }]}>
        <Svg width={2} height="100%">
          <Line x1={1} y1={0} x2={1} y2="100%" stroke={colors.textSecondary} strokeOpacity={0.55} strokeWidth={2} strokeLinecap="round" strokeDasharray="0.1 5" />
        </Svg>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  pressed: { opacity: 0.7 },
  rail: { width: RAIL, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  line: { position: 'absolute', top: 0, bottom: 0, left: RAIL / 2 - 1, width: 2, pointerEvents: 'none' },
  dot: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  core: { width: 9, height: 9, borderRadius: 5 },
  card: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 76, marginVertical: 5, padding: spacing.sm, paddingRight: SOUND + spacing.sm, borderRadius: radius.md, borderWidth: 1 },
  tile: { width: 56, height: 56, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1 },
  sound: { position: 'absolute', right: spacing.sm, top: 0, bottom: 0, justifyContent: 'center' },
  mark: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 34 },
  markText: { paddingLeft: spacing.sm },
  small: { width: 10, height: 10, borderRadius: 5, borderWidth: 2 },
});
