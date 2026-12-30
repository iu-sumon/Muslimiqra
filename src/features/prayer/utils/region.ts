import type { AsrRule, MethodId } from '../types';

export interface Region {
  method: MethodId;
  asr: AsrRule;
  /** Usual gap, in days, between local moon sighting and Umm al-Qura. */
  hijriOffset: number;
}

const METHOD_BY_COUNTRY: Record<string, MethodId> = {
  ...of('Karachi', 'BD PK IN AF NP LK'),
  ...of('UmmAlQura', 'SA YE BH'),
  ...of('Dubai', 'AE'),
  ...of('Qatar', 'QA'),
  ...of('Kuwait', 'KW'),
  ...of('Egyptian', 'EG LY SD'),
  ...of('Turkey', 'TR'),
  ...of('Tehran', 'IR'),
  ...of('Singapore', 'SG MY ID BN'),
  ...of('NorthAmerica', 'US CA'),
  ...of('MoonsightingCommittee', 'GB IE'),
};
const HANAFI_ASR = new Set(['BD', 'PK', 'IN', 'AF', 'NP']);
const DAY_BEHIND = new Set(['BD', 'PK', 'IN', 'NP']);

function of(method: MethodId, countries: string): Record<string, MethodId> {
  return Object.fromEntries(countries.split(' ').map((cc) => [cc, method]));
}

/** A starting point for a country. Local mosques can differ, so every value stays editable. */
export function regionFor(cc: string): Region {
  return {
    method: METHOD_BY_COUNTRY[cc] ?? 'MuslimWorldLeague',
    asr: HANAFI_ASR.has(cc) ? 'hanafi' : 'shafi',
    hijriOffset: DAY_BEHIND.has(cc) ? -1 : 0,
  };
}

// Old names that some systems still report.
const ZONE_ALIASES: Record<string, string> = {
  'Asia/Calcutta': 'Asia/Kolkata',
  'Asia/Dacca': 'Asia/Dhaka',
  'Asia/Katmandu': 'Asia/Kathmandu',
  'Asia/Rangoon': 'Asia/Yangon',
  'Asia/Saigon': 'Asia/Ho_Chi_Minh',
  'Europe/Kyiv': 'Europe/Kiev',
};
export const zoneName = (tz: string) => ZONE_ALIASES[tz] ?? tz;
