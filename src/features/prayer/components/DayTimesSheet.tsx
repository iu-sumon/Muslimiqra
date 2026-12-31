import { View } from 'react-native';

import { AppText, BottomSheet, ListRow } from '@/components/common';
import { forbiddenOn } from '@/features/special/windows';
import { useI18n } from '@/i18n';
import { useAppSelector } from '@/store/hooks';
import { addDays, type DateKey } from '@/utils/date';
import { toHijri } from '@/utils/hijri';

import { TIME_NAMES } from '../types';
import { getDayTimes } from '../utils/times';

const MINUTE = 60_000;

/** Every time of one day: the prayers, the forbidden times, the night after it and the length of the day. */
export function DayTimesSheet({ day, onClose }: { day: DateKey | null; onClose: () => void }) {
  const i18n = useI18n();
  return (
    <BottomSheet visible={day !== null} onClose={onClose} title={day ? `${i18n.weekday(day)}, ${i18n.date(day)}` : ''}>
      {day ? <DayTimes day={day} /> : null}
    </BottomSheet>
  );
}

function DayTimes({ day }: { day: DateKey }) {
  const i18n = useI18n();
  const { t } = i18n;
  const { location, calculation } = useAppSelector((s) => s.prayer);
  const offset = useAppSelector((s) => s.settings.hijriOffset);
  const times = getDayTimes(location, calculation, day);
  const fajr = getDayTimes(location, calculation, addDays(day, 1)).fajr;
  const night = fajr.getTime() - times.maghrib.getTime();
  const light = Math.round((times.maghrib.getTime() - times.sunrise.getTime()) / MINUTE);
  const clock = (at: Date) => i18n.timeWithPeriod(at, location.tz);
  const forbidden = forbiddenOn(times);
  return (
    <>
      <AppText color="textSecondary">{i18n.hijri(toHijri(day, offset))}</AppText>
      <View>
        {TIME_NAMES.map((n) => (
          <ListRow key={n} title={t(`prayer.${n}`)} value={clock(times[n])} />
        ))}
        <ListRow title={t('special.midnight')} value={clock(new Date(times.maghrib.getTime() + night / 2))} />
        <ListRow title={t('special.lastThird')} value={clock(new Date(fajr.getTime() - night / 3))} />
        <ListRow title={t('track.dayLength')} value={t('track.hoursMinutes', { h: Math.floor(light / 60), m: light % 60 })} last />
      </View>
      <AppText variant="title">{t('special.avoid')}</AppText>
      <View>
        {(['sunrise', 'zenith', 'sunset'] as const).map((n) => (
          <ListRow key={`no${n}`} title={t(`special.${n}`)} value={t('special.range', { from: clock(forbidden[n].from), to: clock(forbidden[n].to) })} last={n === 'sunset'} />
        ))}
      </View>
    </>
  );
}
