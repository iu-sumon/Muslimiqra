import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Svg, { Circle, Path } from 'react-native-svg';

import { AppText } from '@/components/common';
import { Digits, spokenDuration } from '@/components/common/Countdown';
import { Pin } from '@/components/common/icons';
import { useNow } from '@/hooks/useTicker';
import { useI18n } from '@/i18n';
import { useAppSelector } from '@/store/hooks';
import { spacing, useTheme } from '@/theme';
import { splitDuration } from '@/utils/date';
import { clamp } from '@/utils/number';

import { usePrayerMoment } from '../hooks';
import type { PrayerName } from '../types';
import { getSunHalf } from '../utils/times';
import { PrayerGlyph } from './PrayerGlyph';

const TICKS = 61;
const MARGIN = 16;
/** Room above the fan for the end of the hand. */
const HEAD = 24;

/** A point `r` from the centre, `f` of the way along the half circle from left to right. */
const at = (cx: number, cy: number, r: number, f: number) => {
  const angle = Math.PI * (1 - f);
  return `${(cx + r * Math.cos(angle)).toFixed(1)} ${(cy - r * Math.sin(angle)).toFixed(1)}`;
};

/** The day from Fajr to iftar, or the night from Maghrib to Fajr, as a fan of ticks. A hand points at the present moment. */
export function PrayerDial({ nextName }: { nextName: string }) {
  const { t } = useI18n();
  const { location, calculation } = useAppSelector((s) => s.prayer);
  const ink = useTheme().colors.text;
  const now = useNow(30_000);
  const [width, setWidth] = useState(0);
  const { start, end, isDay } = getSunHalf(location, calculation, now);
  const progress = clamp((now.getTime() - start.getTime()) / (end.getTime() - start.getTime()), 0, 1);

  const cx = width / 2;
  const outer = Math.max(0, cx - MARGIN);
  const narrow = width < 330;
  const inner = outer - (narrow ? 18 : 22);
  const cy = outer + HEAD;
  const passed = Math.round(progress * (TICKS - 1));
  const { lit, dim } = useMemo(() => {
    const line = (i: number) => `M${at(cx, cy, inner, i / (TICKS - 1))} L${at(cx, cy, outer, i / (TICKS - 1))}`;
    const all = Array.from({ length: TICKS }, (_, i) => line(i));
    return { lit: all.slice(0, passed + 1).join(' '), dim: all.slice(passed + 1).join(' ') };
  }, [cx, cy, inner, outer, passed]);
  const ring = inner - 14;
  const [ballX = 0, ballY = 0] = at(cx, cy, outer + 14, progress).split(' ').map(Number);

  return (
    <View style={styles.dial} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <View style={[styles.face, { height: width ? cy + 4 : 220 }]}>
        {width > 0 ? (
          <View aria-hidden style={styles.drawing}>
            <Svg width={width} height={cy + 4}>
              <Path d={dim} stroke={ink} strokeOpacity={0.36} strokeWidth={2} strokeLinecap="round" />
              <Path d={lit} stroke={ink} strokeWidth={2} strokeLinecap="round" />
              {narrow ? null : (
                <>
                  <Path d={`M${at(cx, cy, ring, 0)} A${ring} ${ring} 0 0 1 ${at(cx, cy, ring, 1)}`} stroke={ink} strokeOpacity={0.8} strokeWidth={2} strokeLinecap="round" strokeDasharray="0.1 6" fill="none" />
                  <Path d={`M${cx} ${cy - ring} V${cy - ring + 8}`} stroke={ink} strokeWidth={2} strokeLinecap="round" />
                </>
              )}
              <Path d={`M${at(cx, cy, inner - 4, progress)} L${ballX} ${ballY}`} stroke={ink} strokeWidth={2.4} strokeLinecap="round" />
              <Circle cx={ballX} cy={ballY} r={5.5} fill={ink} />
            </Svg>
          </View>
        ) : null}
        <View style={styles.centre}>
          <PlaceLink />
          <Clock size={narrow ? 38 : undefined} />
          <TimeLeft name={nextName} />
        </View>
      </View>
      <View style={styles.ends}>
        <End glyph={isDay ? 'fajr' : 'maghrib'} label={t(isDay ? 'prayer.fajr' : 'prayer.maghrib')} time={start} />
        <End glyph={isDay ? 'maghrib' : 'fajr'} label={t(isDay ? 'ramadan.iftar' : 'prayer.fajr')} time={end} right />
      </View>
    </View>
  );
}

function PlaceLink() {
  const i18n = useI18n();
  const { colors } = useTheme();
  const name = i18n.pick(useAppSelector((s) => s.prayer.location));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${i18n.t('home.changeLocation')}, ${name}`}
      hitSlop={10}
      onPress={() => router.push('/settings/location')}
      style={({ pressed }) => [styles.place, pressed && styles.pressed]}
    >
      <Pin size={14} color={colors.text} />
      <AppText variant="label" numberOfLines={1} maxFontSizeMultiplier={1.2} style={styles.shrink}>
        {name}
      </AppText>
    </Pressable>
  );
}

/** The time now in the chosen city. */
function Clock({ size }: { size?: number }) {
  const i18n = useI18n();
  const tz = useAppSelector((s) => s.prayer.location.tz);
  const now = useNow(1000);
  const period = i18n.period(now, tz);
  const part = period ? (
    <AppText variant="title" maxFontSizeMultiplier={1.2}>
      {period}
    </AppText>
  ) : null;
  return (
    <View accessible accessibilityLabel={i18n.timeWithPeriod(now, tz)} style={styles.clock}>
      {i18n.lang === 'bn' ? part : null}
      <Digits variant="display" size={size} value={i18n.time(now, tz)} />
      {i18n.lang === 'bn' ? null : part}
    </View>
  );
}

function TimeLeft({ name }: { name: string }) {
  const { t, num } = useI18n();
  const { nextAt } = usePrayerMoment();
  const now = useNow();
  const { hours, minutes, seconds } = splitDuration(nextAt.getTime() - now.getTime());
  const [before = '', after = ''] = t('prayer.startsIn', { name, time: '|' }).split('|');
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    <View accessible accessibilityRole="timer" accessibilityLabel={t('prayer.startsIn', { name, time: spokenDuration(hours, minutes, t, num) })} style={styles.left}>
      <AppText variant="label" maxFontSizeMultiplier={1.2}>
        {before.trim()}
      </AppText>
      <Digits variant="label" value={`${pad(hours)}:${pad(minutes)}:${pad(seconds)}`} />
      {after ? (
        <AppText variant="label" maxFontSizeMultiplier={1.2}>
          {after.trim()}
        </AppText>
      ) : null}
    </View>
  );
}

function End({ glyph, label, time, right }: { glyph: PrayerName; label: string; time: Date; right?: boolean }) {
  const { colors } = useTheme();
  const i18n = useI18n();
  const tz = useAppSelector((s) => s.prayer.location.tz);
  return (
    <View accessible accessibilityLabel={`${label} ${i18n.timeWithPeriod(time, tz)}`} style={[styles.end, right && styles.endRight]}>
      <PrayerGlyph name={glyph} size={42} horizon={colors.text} />
      <View>
        <AppText variant="caption" style={styles.endLabel}>
          {label}
        </AppText>
        <AppText variant="title" style={styles.endLabel}>
          {i18n.timeWithPeriod(time, tz)}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dial: { width: '100%', maxWidth: 400, alignSelf: 'center' },
  face: { justifyContent: 'flex-end' },
  drawing: { ...StyleSheet.absoluteFill, pointerEvents: 'none' },
  centre: { alignItems: 'center' },
  place: { flexDirection: 'row', alignItems: 'center', gap: 4, maxWidth: '46%' },
  shrink: { flexShrink: 1 },
  pressed: { opacity: 0.6 },
  // The digits reach above their line, and on the web they would take the taps meant for the place.
  clock: { flexDirection: 'row', alignItems: 'baseline', gap: 5, pointerEvents: 'none' },
  left: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  ends: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md, paddingTop: spacing.md },
  end: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexShrink: 1 },
  endRight: { flexDirection: 'row-reverse' },
  endLabel: { lineHeight: 22 },
});
