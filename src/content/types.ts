export interface SurahMeta {
  id: number;
  ar: string;
  en: string;
  bn: string;
  meaningEn: string;
  meaningBn: string;
  makki: boolean;
  count: number;
  page: number;
}

export interface SurahText {
  ar: string[];
  bn: string[];
  en: string[];
  page: number[];
  juz: number[];
  sajda: number[];
}

/** [surah, ayah] */
export type VerseRef = [number, number];

export interface Dua {
  id: number;
  /** Hisn al-Muslim chapter. */
  c: number;
  ar: string;
  tr: string | null;
  en: string;
  bn: string;
  refBn: string | null;
  refAr: string | null;
  n: number;
}

export interface DuaChapter {
  id: number;
  bn: string;
  en: string;
}

export interface Hadith {
  id: number;
  ar: string;
  bn: string;
  en: string;
}

export interface City {
  id: string;
  en: string;
  bn: string;
  lat: number;
  lng: number;
  /** IANA zone, or null to use the phone's zone. */
  tz: string | null;
  cc: string;
}
