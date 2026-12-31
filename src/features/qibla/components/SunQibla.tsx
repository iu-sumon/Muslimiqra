import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { AppText, Card, ListRow } from '@/components/common';
import { Clock, Kaaba, Sun } from '@/components/common/icons';
import { useNow } from '@/hooks/useTicker';
import { useI18n } from '@/i18n';
import { useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';
import { dateKeyOf } from '@/utils/date';

import { nextSunOverKaaba, sunMoments, sunPosition } from '../sun';
import { angleDelta, qiblaBearing } from '../utils';

const DAY_MS = 86_400_000;

/** The Qibla from the sun, for phones without a compass or when the compass cannot be trusted. */
export function SunQibla() {
  const i18n = useI18n();
  const { t } = i18n;
  const { lat, lng, tz } = useAppSelector((s) => s.prayer.location);
  const now = useNow(60_000);
  const today = dateKeyOf(now, tz);
  const bearing = qiblaBearing(lat, lng);
  const { azimuth, altitude } = sunPosition(now, lat, lng);
  const turn = Math.round(angleDelta(azimuth, bearing));

  const moments = useMemo(() => {
    // Wide enough for the whole day in any time zone. Only today's are kept.
    const noon = new Date(`${today}T12:00:00Z`).getTime();
    return sunMoments({ lat, lng }, new Date(noon - DAY_MS), new Date(noon + DAY_MS)).filter((m) => dateKeyOf(m.at, tz) === today);
  }, [lat, lng, tz, today]);
  const over = useMemo(() => nextSunOverKaaba(new Date(`${today}T00:00:00Z`)), [today]);

  const place =
    altitude < 5
      ? t('track.sunDown')
      : altitude > 80
        ? t('track.sunHigh')
        : turn === 0
          ? t('track.sunNowExact')
          : t('track.sunNow', { n: Math.abs(turn), side: t(turn > 0 ? 'track.sideRight' : 'track.sideLeft') });
  const visible = sunPosition(over, lat, lng).altitude > 5;
  return (
    <Card style={styles.list}>
      <AppText variant="title" accessibilityRole="header" style={styles.head}>
        {t('track.sunTitle')}
      </AppText>
      <AppText variant="caption" color="textSecondary">
        {t('track.sunBody')}
      </AppText>
      <ListRow icon={Sun} title={place} />
      {moments.length ? (
        moments.map((m) => <ListRow key={m.at.getTime()} icon={Clock} title={t(m.by === 'sun' ? 'track.sunOver' : 'track.sunShadow', { time: i18n.timeWithPeriod(m.at, tz) })} />)
      ) : (
        <ListRow icon={Clock} title={t('track.sunNone')} />
      )}
      <ListRow
        icon={Kaaba}
        title={t('track.sunKaaba', { date: i18n.dateShort(dateKeyOf(over, tz)), time: i18n.timeWithPeriod(over, tz) })}
        subtitle={t(visible ? 'track.sunKaabaBody' : 'track.sunKaabaNight')}
        last
      />
    </Card>
  );
}

const styles = StyleSheet.create({ list: { paddingVertical: spacing.xs }, head: { paddingTop: spacing.md } });
