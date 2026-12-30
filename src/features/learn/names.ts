import namesJson from '@/content/names.json';

export interface NameOfAllah {
  id: number;
  ar: string;
  bn: string;
  en: string;
  meaningBn: string;
  meaningEn: string;
}

export const NAMES = namesJson as NameOfAllah[];

export const meaningOf = (name: NameOfAllah, lang: 'bn' | 'en') => (lang === 'bn' ? name.meaningBn : name.meaningEn);

const plain = (text: string) => text.normalize('NFC').toLowerCase().replace(/[\u064B-\u065F\u0670]/g, '').replace(/[^\p{L}\p{M}\p{N}]/gu, '');

export function findNames(query: string): NameOfAllah[] {
  const q = plain(query);
  return q ? NAMES.filter((n) => [n.ar, n.bn, n.en, n.meaningBn, n.meaningEn].some((text) => plain(text).includes(q))) : NAMES;
}
