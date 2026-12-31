import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { AppText } from '@/components/common';
import { Countdown, Digits, spokenDuration } from '@/components/common/Countdown';
import { Sky } from '@/features/prayer/components/Sky';
import { usePrayerMoment } from '@/features/prayer/hooks';
import { getDayTimes } from '@/features/prayer/utils/times';
import { useNow } from '@/hooks/useTicker';
import { useI18n } from '@/i18n';
import { useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';
import { addDays, splitDuration, type DateKey } from '@/utils/date';

import type { RamadanMonth } from '../utils/month';
import { Lanterns } from './Lanterns';

const SIZE = 232;
const WIDTH = 12;
const R = (SIZE - WIDTH) / 2;
const LENGTH = 2 * Math.PI * R;
const MINUTE = 60_000;

/** Counts down to iftar during the day and to the end of suhoor at night. In Ramadan a ring shows how much of the fast has passed. */
export function FastingPanel({ month }: { month?: RamadanMonth }) {
  const i18n = useI18n();
  const { t } = i18n;
  const { colors, brand } = useTheme();
  const { location, calculation } = useAppSelector((s) => s.prayer);
  const imsakMinutes = useAppSelector((s) => s.fasting.imsakMinutes);
  const { today, next, nextIsTomorrow } = usePrayerMoment();
  const on = (day: DateKey) => getDayTimes(location, calculation, day);
  // The next prayer is Dhuhr, Asr or Maghrib exactly while a fast is under way.
  const fasting = next === 'dhuhr' || next === 'asr' || next === 'maghrib';
  const day = next === 'isha' || nextIsTomorrow ? addDays(today, 1) : today;
  const shown = on(day);
  const from = fasting ? shown.fajr : on(addDays(day, -1)).maghrib;
  const to = fasting ? shown.maghrib : shown.fajr;

  const count = (
    <>
      <AppText variant="label" color="textSecondary">
        {t(fasting ? 'ramadan.iftarIn' : 'ramadan.suhoorEnds')}
      </AppText>
      {month ? <RingTime to={to} /> : <Countdown to={to} />}
    </>
  );
  const cells = [
    { label: t('ramadan.imsak'), at: new Date(shown.fajr.getTime() - imsakMinutes * MINUTE) },
    { label: t('ramadan.suhoor'), at: shown.fajr },
    { label: t('ramadan.iftar'), at: shown.maghrib },
  ];
  return (
    <Sky style={styles.panel}>
      {month ? <Lanterns color={brand.gilt} /> : null}
      <View style={styles.body}>
        {month ? (
          <Ring from={from} to={to}>
            {count}
          </Ring>
        ) : (
          count
        )}
        <View style={[styles.cells, { borderTopColor: colors.border }]}>
          {cells.map((c) => (
            <View key={c.label} style={styles.cell}>
              <AppText variant="caption" color="textSecondary" align="center">
                {c.label}
              </AppText>
              <AppText variant="title" align="center">
                {i18n.time(c.at, location.tz)}
              </AppText>
            </View>
          ))}
        </View>
        <AppText variant="caption" color="textSecondary">
          {i18n.pick(location)}, {i18n.dateShort(day)}
        </AppText>
      </View>
    </Sky>
  );
}

/** One size of digits, which leaves room inside the ring in both scripts. */
function RingTime({ to }: { to: Date }) {
  const { t, num } = useI18n();
  const { gilt } = useTheme().brand;
  const { hours, minutes, seconds } = splitDuration(to.getTime() - useNow().getTime());
  return (
    <View accessible accessibilityRole="timer" accessibilityLabel={spokenDuration(hours, minutes, t, num)}>
      <Digits variant="h2" size={33} ink={gilt} value={[hours, minutes, seconds].map((n) => String(n).padStart(2, '0')).join(':')} />
    </View>
  );
}

function Ring({ from, to, children }: { from: Date; to: Date; children: ReactNode }) {
  const { colors, brand } = useTheme();
  const now = useNow(MINUTE).getTime();
  const passed = Math.min(1, Math.max(0, (now - from.getTime()) / (to.getTime() - from.getTime())));
  return (
    <View style={styles.ring}>
      <Svg aria-hidden width={SIZE} height={SIZE} style={StyleSheet.absoluteFill}>
        <Circle cx={SIZE / 2} cy={SIZE / 2} r={R} fill="none" stroke={colors.track} strokeWidth={WIDTH} />
        <Circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          fill="none"
          stroke={brand.gilt}
          strokeWidth={WIDTH}
          strokeLinecap="round"
          strokeDasharray={`${LENGTH} ${LENGTH}`}
          strokeDashoffset={LENGTH * (1 - passed)}
          transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
        />
      </Svg>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderRadius: radius.xl, padding: spacing.xl, overflow: 'hidden' },
  body: { alignItems: 'center', gap: spacing.xs },
  ring: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center', gap: spacing.xs },
  cells: { flexDirection: 'row', alignSelf: 'stretch', borderTopWidth: 1, paddingVertical: spacing.md, marginTop: spacing.md },
  // The times stay level when a label takes two lines.
  cell: { flex: 1, justifyContent: 'space-between' },
});
