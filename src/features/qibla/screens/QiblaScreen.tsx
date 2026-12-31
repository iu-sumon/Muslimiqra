import { useEffect, useRef } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

import { AppText, Card, ListRow, PrimaryButton, Screen } from '@/components/common';
import { Compass, Kaaba, Locate, Pin, Warning } from '@/components/common/icons';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n } from '@/i18n';
import { useAppSelector } from '@/store/hooks';
import { fonts, spacing, useTheme } from '@/theme';

import { SunQibla } from '../components/SunQibla';
import { useHeading } from '../useHeading';
import { angleDelta, distanceToKaabaKm, qiblaBearing } from '../utils';

const ALIGNED_WITHIN = 3;

export function QiblaScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const haptics = useHaptics();
  const location = useAppSelector((s) => s.prayer.location);
  const compass = useHeading();
  const bearing = qiblaBearing(location.lat, location.lng);
  const size = Math.min(width - 48, 340);

  const ready = compass.status === 'ready';
  const heading = ready ? compass.heading : 0;
  const delta = angleDelta(heading, bearing);
  const aligned = ready && Math.abs(delta) <= ALIGNED_WITHIN;

  // Accumulated rotation, so crossing north never spins the dial the long way round.
  const rotation = useSharedValue(0);
  const last = useRef(0);
  useEffect(() => {
    last.current += angleDelta(last.current, -heading);
    rotation.set(withTiming(last.current, { duration: 120 }));
  }, [heading, rotation]);
  const dial = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.get()}deg` }] }));

  const wasAligned = useRef(false);
  useEffect(() => {
    if (aligned && !wasAligned.current) haptics.success();
    wasAligned.current = aligned;
  }, [aligned, haptics]);

  const degrees = Math.round(Math.abs(delta));
  const message = aligned
    ? t('qibla.aligned')
    : ready
      ? t(delta > 0 ? 'qibla.turnRight' : 'qibla.turnLeft', { n: degrees })
      : compass.status === 'denied'
        ? t('qibla.needPermission')
        : compass.status === 'unavailable'
          ? t('qibla.noSensor', { n: Math.round(bearing) })
          : t('common.loading');

  return (
    <Screen title={t('qibla.title')} subtitle={t('qibla.using', { city: i18n.pick(location) })}>
      <View style={styles.stage}>
        <View style={[styles.pointer, { borderTopColor: aligned ? colors.accent : colors.textSecondary }]} />
        <Animated.View style={[{ width: size, height: size }, dial]}>
          <Dial size={size} bearing={bearing} aligned={aligned} north={i18n.lang === 'bn' ? ['উ', 'পূ', 'দ', 'প'] : ['N', 'E', 'S', 'W']} />
        </Animated.View>
      </View>
      <AppText variant="h2" align="center" color={aligned ? 'accentText' : 'text'} accessibilityLiveRegion="polite">
        {message}
      </AppText>
      {ready ? (
        <AppText variant="caption" color="textSecondary" align="center">
          {t('qibla.flat')}
        </AppText>
      ) : null}
      {compass.status === 'denied' ? <PrimaryButton icon={Locate} label={t('qibla.allow')} onPress={compass.retry} /> : null}
      {ready && compass.needsCalibration ? (
        <Card style={styles.list}>
          <ListRow icon={Warning} danger title={t('qibla.calibrate')} subtitle={t('qibla.calibrateBody')} last />
        </Card>
      ) : null}
      <Card style={styles.list}>
        <ListRow icon={Compass} title={t('qibla.title')} value={t('qibla.bearing', { n: Math.round(bearing) })} />
        <ListRow icon={Kaaba} title={t('qibla.distance')} value={t('qibla.km', { n: i18n.decimal(distanceToKaabaKm(location.lat, location.lng)) })} />
        <ListRow icon={Pin} title={t('prayer.location')} value={i18n.pick(location)} onPress={() => router.push('/settings/location')} last />
      </Card>
      <SunQibla />
    </Screen>
  );
}

function Dial({ size, bearing, aligned, north }: { size: number; bearing: number; aligned: boolean; north: string[] }) {
  const { colors } = useTheme();
  const c = size / 2;
  const r = c - 6;
  return (
    <Svg width={size} height={size}>
      <Circle cx={c} cy={c} r={r} fill={colors.surface} stroke={aligned ? colors.accent : colors.border} strokeWidth={2} />
      {Array.from({ length: 72 }, (_, i) => {
        const major = i % 18 === 0;
        const medium = i % 6 === 0;
        return (
          <Line
            key={i}
            x1={c}
            x2={c}
            y1={c - r + 8}
            y2={c - r + (major ? 22 : medium ? 18 : 13)}
            stroke={medium ? colors.text : colors.textSecondary}
            strokeOpacity={medium ? 0.9 : 0.4}
            strokeWidth={major ? 2.5 : 1.2}
            transform={`rotate(${i * 5} ${c} ${c})`}
          />
        );
      })}
      {north.map((label, i) => (
        <G key={label} transform={`rotate(${i * 90} ${c} ${c})`}>
          <SvgText x={c} y={c - r + 46} fontSize={18} fontFamily={fonts.semibold} fill={i === 0 ? colors.accentText : colors.textSecondary} textAnchor="middle">
            {label}
          </SvgText>
        </G>
      ))}
      <G transform={`rotate(${bearing} ${c} ${c})`}>
        <Path d={`M ${c} ${c - r + 62} L ${c + 13} ${c} L ${c - 13} ${c} Z`} fill={colors.accent} />
        {/* The Kaaba, with its gold band. */}
        <Rect x={c - 15} y={c - r - 2} width={30} height={30} rx={5} fill="#0E120D" stroke={colors.accent} strokeWidth={2} />
        <Rect x={c - 14} y={c - r + 6} width={28} height={4.5} fill="#E3B341" />
      </G>
      <Circle cx={c} cy={c} r={13} fill={colors.elevated} stroke={colors.accent} strokeWidth={3} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.md },
  pointer: { width: 0, height: 0, borderLeftWidth: 10, borderRightWidth: 10, borderTopWidth: 14, borderLeftColor: 'transparent', borderRightColor: 'transparent' },
  list: { paddingVertical: spacing.xs },
});
