import { PRAYERS } from '@/features/prayer/types';

import type { JamaatName, SavedMosque } from './slice';

/** The next congregation today, or the first one tomorrow. On Friday, Jumu'ah takes the place of Dhuhr. */
export function nextJamaat(jamaat: SavedMosque['jamaat'], minutes: number, weekday: number): { name: JamaatName; at: number } | null {
  const on = (day: number) =>
    PRAYERS.flatMap((p) => {
      const name: JamaatName = p === 'dhuhr' && day % 7 === 5 && jamaat.jumuah !== undefined ? 'jumuah' : p;
      const at = jamaat[name];
      return at === undefined ? [] : [{ name, at }];
    }).sort((a, b) => a.at - b.at);
  return on(weekday).find((x) => x.at >= minutes) ?? on(weekday + 1)[0] ?? null;
}
