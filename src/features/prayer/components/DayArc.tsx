import { useId, useMemo, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, G, Path, RadialGradient, Stop } from 'react-native-svg';

import { AppText } from '@/components/common';
import { useNow } from '@/hooks/useTicker';
import { useI18n } from '@/i18n';
import { fonts, forbiddenRed, useTheme } from '@/theme';

import { PRAYERS, type DayTimes, type PrayerName } from '../types';
import { forbiddenOnArc, placeOnArc, STOPS } from '../utils/arc';

/** Room above the path for the sun and the highest names. */
const HEAD = 30;
/** Room beside the path for the names at its ends. */
const SIDE = 46;
const FOOT = 14;
const LABEL_WIDTH = 96;
const LABEL_HEIGHT = 24;

/** Where a name stands from its point. Far enough for the sun to pass between them. */
const LABELS: Record<PrayerName, { dx: number; dy: number; align: 'left' | 'right' }> = {
  fajr: { dx: -16, dy: 0, align: 'right' },
  dhuhr: { dx: -8, dy: -20, align: 'right' },
  asr: { dx: 8, dy: -20, align: 'left' },
  maghrib: { dx: 14, dy: -12, align: 'left' },
  isha: { dx: 16, dy: 0, align: 'left' },
};

const RAYS = Array.from({ length: 12 }, (_, i) => {
  const [c, s] = [Math.cos((i * Math.PI) / 6), Math.sin((i * Math.PI) / 6)];
  const end = i % 2 ? 13.5 : 15.5;
  return `M${(10.5 * c).toFixed(1)} ${(10.5 * s).toFixed(1)} L${(end * c).toFixed(1)} ${(end * s).toFixed(1)}`;
}).join(' ');
const CRESCENT = 'M3.4 -9.4 A10 10 0 1 0 9.4 3.4 A8 8 0 0 1 3.4 -9.4 Z';

/** The day drawn as the sun's path, with the five prayers along it. The part behind the sun is gold, the part ahead is dotted, and the times when prayer is forbidden are red. Hidden from screen readers, which read the times below it. */
export function DayArc({ times, marked, nameOf, children }: { times: DayTimes; marked: PrayerName; nameOf: (p: PrayerName) => string; children: ReactNode }) {
  const { colors, brand } = useTheme();
  const { t } = useI18n();
  const now = useNow(30_000);
  const id = useId();
  const [width, setWidth] = useState(0);

  const { point, path, height } = useMemo(() => {
    const rx = Math.max(0, width / 2 - SIDE);
    // On narrow phones the path stays tall enough for the writing inside it.
    const ry = Math.max(rx, 136);
    const at = (f: number) => {
      const angle = Math.PI * (1 - f);
      return { x: width / 2 + rx * Math.cos(angle), y: HEAD + ry - ry * Math.sin(angle) };
    };
    const between = (from: number, to: number) => `M${at(from).x} ${at(from).y} A${rx} ${ry} 0 0 1 ${at(to).x} ${at(to).y}`;
    return { point: at, path: between, height: HEAD + ry + FOOT };
  }, [width]);

  const place = placeOnArc(times, now);
  const sun = point(place);
  const forbidden = forbiddenOnArc(times);
  const glow = forbidden.some(([from, to]) => place >= from && place < to) ? forbiddenRed : brand.glow;
  const daylight = now >= times.sunrise && now < times.maghrib;

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={[styles.arc, { minHeight: height }]}>
      {width > 0 ? (
        <View aria-hidden style={styles.drawing}>
          <Svg width={width} height={height}>
            <Defs>
              <RadialGradient id={`${id}halo`}>
                <Stop offset="0" stopColor={glow} stopOpacity={0.75} />
                <Stop offset="0.45" stopColor={glow} stopOpacity={0.24} />
                <Stop offset="1" stopColor={glow} stopOpacity={0} />
              </RadialGradient>
            </Defs>
            {place < 1 ? <Path d={path(place, 1)} stroke={colors.text} strokeOpacity={0.6} strokeWidth={2.4} strokeLinecap="round" strokeDasharray="0.1 7" fill="none" /> : null}
            {place > 0 ? (
              <>
                <Path d={path(0, place)} stroke={brand.glow} strokeOpacity={0.2} strokeWidth={9} strokeLinecap="round" fill="none" />
                <Path d={path(0, place)} stroke={brand.glow} strokeWidth={2.6} strokeLinecap="round" fill="none" />
              </>
            ) : null}
            {/* The white edge keeps the red clear on every colour of sky. */}
            {forbidden.map(([from, to]) => (
              <G key={from}>
                <Path d={path(from, to)} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" fill="none" />
                <Path d={path(from, to)} stroke={forbiddenRed} strokeWidth={5} strokeLinecap="round" fill="none" />
              </G>
            ))}
            {PRAYERS.map((p) => {
              const { x, y } = point(STOPS[p]);
              return (
                <G key={p}>
                  {p === marked ? <Circle cx={x} cy={y} r={9} fill="none" stroke={brand.glow} strokeWidth={1.8} /> : null}
                  <Circle cx={x} cy={y} r={p === marked ? 5 : 4.2} fill={p !== marked && STOPS[p] <= place ? brand.glow : colors.text} />
                </G>
              );
            })}
            <G transform={`translate(${sun.x} ${sun.y})`}>
              <Circle r={32} fill={`url(#${id}halo)`} />
              {daylight ? (
                <>
                  <Path d={RAYS} stroke={brand.glow} strokeWidth={2} strokeLinecap="round" />
                  <Circle r={8} fill="#FFF3D0" stroke={brand.glow} strokeWidth={2} />
                </>
              ) : (
                <Path d={CRESCENT} fill="#FFF3D0" />
              )}
            </G>
          </Svg>
          {PRAYERS.map((p) => {
            const { x, y } = point(STOPS[p]);
            const { dx, dy, align } = LABELS[p];
            return (
              <AppText
                key={p}
                variant="caption"
                align={align}
                numberOfLines={1}
                maxFontSizeMultiplier={1.15}
                style={[styles.label, { left: x + dx - (align === 'right' ? LABEL_WIDTH : 0), top: y + dy - LABEL_HEIGHT / 2 }, p === marked && [styles.marked, { color: brand.gilt }]]}
              >
                {nameOf(p)}
              </AppText>
            );
          })}
        </View>
      ) : null}
      <View style={styles.centre}>
        {children}
        <View aria-hidden style={styles.key}>
          <View style={styles.swatch} />
          <AppText variant="caption" numberOfLines={1} maxFontSizeMultiplier={1.15}>
            {t('home.forbiddenKey')}
          </AppText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  arc: { width: '100%', maxWidth: 420, alignSelf: 'center' },
  drawing: { ...StyleSheet.absoluteFill, pointerEvents: 'none' },
  label: { position: 'absolute', width: LABEL_WIDTH, lineHeight: LABEL_HEIGHT },
  marked: { fontFamily: fonts.semibold },
  key: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  swatch: { width: 18, height: 8, borderRadius: 4, borderWidth: 1.5, borderColor: '#FFFFFF', backgroundColor: forbiddenRed },
  centre: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingTop: HEAD + 24, paddingHorizontal: SIDE },
});
