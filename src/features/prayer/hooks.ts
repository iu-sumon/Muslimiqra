import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';

import { subscribeToTicker } from '@/hooks/useTicker';
import { locateMe } from '@/services/location';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { dateKeyOf, type DateKey } from '@/utils/date';

import { chooseLocation } from './chooseLocation';
import { getPrayerMoment, type PrayerMoment } from './utils/times';

/** Current and next prayer. Re-renders only when one of them, or the date, changes. */
export function usePrayerMoment(): PrayerMoment {
  const location = useAppSelector((s) => s.prayer.location);
  const calculation = useAppSelector((s) => s.prayer.calculation);
  const [now, setNow] = useState(() => new Date());

  const moment = useMemo(() => getPrayerMoment(location, calculation, now), [location, calculation, now]);
  const signature = `${moment.today}|${moment.current}|${moment.next}`;

  useEffect(
    () =>
      subscribeToTicker((tick) => {
        const m = getPrayerMoment(location, calculation, tick);
        if (`${m.today}|${m.current}|${m.next}` !== signature) setNow(tick);
      }),
    [location, calculation, signature],
  );
  return moment;
}

/** Today's date in the chosen city. Changes at that city's midnight. */
export function useToday(): DateKey {
  const tz = useAppSelector((s) => s.prayer.location.tz);
  const getToday = () => dateKeyOf(new Date(), tz);
  return useSyncExternalStore(subscribeToTicker, getToday, getToday);
}

/** Updates a location that came from the device. A city the user picked stays as it is. */
export function useRefreshLocation() {
  const dispatch = useAppDispatch();
  const fromDevice = useAppSelector((s) => s.prayer.location.id === 'gps');
  if (!fromDevice) return undefined;
  return async () => {
    const result = await locateMe();
    if (result.ok) dispatch(chooseLocation(result.city));
  };
}
