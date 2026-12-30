/** Calendar days are handled as `YYYY-MM-DD` keys so they never shift with the phone's time zone. */
export type DateKey = string;

export interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

const DAY_MS = 86_400_000;
const pad = (n: number) => String(n).padStart(2, '0');

const formatters = new Map<string, Intl.DateTimeFormat | null>();

function getFormatter(tz: string): Intl.DateTimeFormat | null {
  const cached = formatters.get(tz);
  if (cached !== undefined) return cached;
  let formatter: Intl.DateTimeFormat | null = null;
  try {
    formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    });
  } catch {
    // Zone unknown to this device: fall back to the phone's own zone.
  }
  formatters.set(tz, formatter);
  return formatter;
}

/** Wall-clock parts of an instant in a zone. `null` means the phone's zone. */
export function zonedParts(date: Date, tz: string | null): ZonedParts {
  const formatter = tz ? getFormatter(tz) : null;
  if (!formatter) {
    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
      hour: date.getHours(),
      minute: date.getMinutes(),
      second: date.getSeconds(),
    };
  }
  const out: Record<string, number> = {};
  for (const { type, value } of formatter.formatToParts(date)) out[type] = Number(value);
  return {
    year: out.year ?? 0,
    month: out.month ?? 1,
    day: out.day ?? 1,
    hour: (out.hour ?? 0) % 24,
    minute: out.minute ?? 0,
    second: out.second ?? 0,
  };
}

export const makeDateKey = (y: number, m: number, d: number): DateKey => `${y}-${pad(m)}-${pad(d)}`;

export function dateKeyOf(date: Date, tz: string | null): DateKey {
  const p = zonedParts(date, tz);
  return makeDateKey(p.year, p.month, p.day);
}

export function parseDateKey(key: DateKey): { year: number; month: number; day: number } {
  const [year = 1970, month = 1, day = 1] = key.split('-').map(Number);
  return { year, month, day };
}

export function toEpochDay(key: DateKey): number {
  const { year, month, day } = parseDateKey(key);
  return Math.round(Date.UTC(year, month - 1, day) / DAY_MS);
}

export function fromEpochDay(epochDay: number): DateKey {
  const d = new Date(epochDay * DAY_MS);
  return makeDateKey(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
}

export const addDays = (key: DateKey, days: number): DateKey => fromEpochDay(toEpochDay(key) + days);

/** 0 = Sunday. */
export const weekdayOf = (key: DateKey): number => (((toEpochDay(key) + 4) % 7) + 7) % 7;

export const daysInMonth = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate();

export function splitDuration(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return { hours: Math.floor(total / 3600), minutes: Math.floor((total % 3600) / 60), seconds: total % 60 };
}
