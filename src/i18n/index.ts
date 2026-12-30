import type { Language } from '@/features/settings/slice';
import { bn } from '@/locales/bn';
import { en } from '@/locales/en';
import { useAppSelector } from '@/store/hooks';
import { parseDateKey, weekdayOf, zonedParts, type DateKey } from '@/utils/date';
import type { HijriDate } from '@/utils/hijri';
import { toBanglaDigits } from '@/utils/number';

type Resources = typeof bn;
type StringKeys<N extends keyof Resources> = {
  [K in keyof Resources[N]]: Resources[N][K] extends string ? `${N & string}.${K & string}` : never;
}[keyof Resources[N]];
export type TranslationKey = { [N in keyof Resources]: StringKeys<N> }[keyof Resources];
export type Params = Record<string, string | number>;

const resources = { bn, en };

export function createI18n(lang: Language, hour24 = false) {
  const table = resources[lang] as unknown as Record<string, Record<string, string>>;
  const { dates } = resources[lang];

  /** Digits in the language's own numerals. */
  const num = (value: string | number) => (lang === 'bn' ? toBanglaDigits(String(value)) : String(value));

  const t = (key: TranslationKey, params?: Params): string => {
    const [ns = '', name = ''] = key.split('.');
    const text = table[ns]?.[name] ?? key;
    return params ? text.replace(/\{(\w+)\}/g, (all, p: string) => (p in params ? num(params[p] ?? '') : all)) : text;
  };

  return {
    lang,
    t,
    num,
    /** Chooses the field for the current language from bilingual content. */
    pick: <T>(item: { bn: T; en: T }): T => item[lang],
    decimal: (value: number) => num(Math.round(value).toString().replace(/\B(?=(\d{3})+$)/g, ',')),
    weekday: (key: DateKey, short = false) => (short ? dates.weekdaysShort : dates.weekdays)[weekdayOf(key)] ?? '',
    weekdaysShort: dates.weekdaysShort,
    monthName: (month: number) => dates.months[month - 1] ?? '',
    date: (key: DateKey) => {
      const { year, month, day } = parseDateKey(key);
      return `${num(day)} ${dates.months[month - 1]} ${num(year)}`;
    },
    dateShort: (key: DateKey) => {
      const { month, day } = parseDateKey(key);
      return `${num(day)} ${dates.months[month - 1]}`;
    },
    hijriMonth: (month: number) => dates.hijriMonths[month - 1] ?? '',
    hijri: (h: HijriDate) => `${num(h.day)} ${dates.hijriMonths[h.month - 1]} ${num(h.year)} ${dates.hijriSuffix}`,
    time: (date: Date, tz: string | null) => {
      const { hour, minute } = zonedParts(date, tz);
      return digits(hour, minute);
    },
    timeWithPeriod: (date: Date, tz: string | null) => {
      const { hour, minute } = zonedParts(date, tz);
      return clock(hour, minute);
    },
    /** AM, PM or the Bangla part of the day. Empty on a 24-hour clock. */
    period: (date: Date, tz: string | null) => period(zonedParts(date, tz).hour),
    clock: (minutes: number) => clock(Math.floor(minutes / 60), minutes % 60),
  };

  function digits(hour: number, minute: number) {
    const shown = hour24 ? String(hour).padStart(2, '0') : hour % 12 || 12;
    return num(`${shown}:${String(minute).padStart(2, '0')}`);
  }

  function clock(hour: number, minute: number) {
    const time = digits(hour, minute);
    const part = period(hour);
    if (!part) return time;
    return lang === 'en' ? `${time} ${part}` : `${part} ${time}`;
  }

  function period(hour: number) {
    if (hour24) return '';
    if (lang === 'en') return hour < 12 ? 'AM' : 'PM';
    return hour < 4 ? 'রাত' : hour < 6 ? 'ভোর' : hour < 12 ? 'সকাল' : hour < 15 ? 'দুপুর' : hour < 18 ? 'বিকাল' : hour < 20 ? 'সন্ধ্যা' : 'রাত';
  }
}

export type I18n = ReturnType<typeof createI18n>;

const twelve: Record<Language, I18n> = { bn: createI18n('bn'), en: createI18n('en') };
const twentyFour: Record<Language, I18n> = { bn: createI18n('bn', true), en: createI18n('en', true) };
export const getI18n = (lang: Language, hour24: boolean) => (hour24 ? twentyFour : twelve)[lang];

export function useI18n(): I18n {
  const lang = useAppSelector((s) => s.settings.language);
  const hour24 = useAppSelector((s) => s.settings.hour24);
  return getI18n(lang, hour24);
}
