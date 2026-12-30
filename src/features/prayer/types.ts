export const PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
export type PrayerName = (typeof PRAYERS)[number];

export const TIME_NAMES = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
export type TimeName = (typeof TIME_NAMES)[number];

export const METHODS = [
  'Karachi',
  'MuslimWorldLeague',
  'UmmAlQura',
  'Egyptian',
  'Dubai',
  'Qatar',
  'Kuwait',
  'MoonsightingCommittee',
  'Singapore',
  'Turkey',
  'Tehran',
  'NorthAmerica',
] as const;
export type MethodId = (typeof METHODS)[number];

export type AsrRule = 'hanafi' | 'shafi';
export const HIGH_LATITUDE_RULES = ['auto', 'middleofthenight', 'seventhofthenight', 'twilightangle'] as const;
export type HighLatitudeId = (typeof HIGH_LATITUDE_RULES)[number];

export interface CalculationSettings {
  method: MethodId;
  asr: AsrRule;
  highLatitude: HighLatitudeId;
  /** Minutes added to each time, to match a local mosque. */
  adjustments: Record<TimeName, number>;
}

export type DayTimes = Record<TimeName, Date>;
