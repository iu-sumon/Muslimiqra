import { useMemo, useSyncExternalStore } from 'react';

import { subscribeToTicker } from '@/hooks/useTicker';
import { useAppSelector } from '@/store/hooks';

import { getForbiddenTimes, isWithin, type ForbiddenName } from './windows';

/** The forbidden time that is going on now, or null. Re-renders only when one begins or ends. */
export function useForbiddenNow(): { name: ForbiddenName; to: Date } | null {
  const location = useAppSelector((s) => s.prayer.location);
  const calculation = useAppSelector((s) => s.prayer.calculation);
  // As text, so it only counts as a change when it really is one.
  const read = () => {
    const now = new Date();
    const active = getForbiddenTimes(location, calculation, now).find((x) => isWithin(x, now));
    return active ? `${active.name} ${active.to.getTime()}` : '';
  };
  const key = useSyncExternalStore(subscribeToTicker, read, read);
  return useMemo(() => {
    const [name, to] = key.split(' ');
    return key ? { name: name as ForbiddenName, to: new Date(Number(to)) } : null;
  }, [key]);
}
