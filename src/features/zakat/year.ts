import type { DateKey } from '@/utils/date';
import { addHijriYears, HIJRI_LAST } from '@/utils/hijri';

import type { ZakatPayment } from './slice';

/** The Hijri year in progress. Zakat falls due when it ends. */
export function zakatYear(since: DateKey, today: DateKey, offset: number): { from: DateKey; due: DateKey } {
  let years = 0;
  let from = since;
  // Counted from the first day each time, so a 30th that was shortened once comes back.
  for (let next = addHijriYears(since, 1, offset); next <= today && next < HIJRI_LAST; next = addHijriYears(since, years + 1, offset)) {
    from = next;
    years++;
  }
  return { from, due: addHijriYears(since, years + 1, offset) };
}

export const paidSince = (payments: ZakatPayment[], from: DateKey | null) => payments.filter((x) => !from || x.date >= from).reduce((sum, x) => sum + x.amount, 0);
