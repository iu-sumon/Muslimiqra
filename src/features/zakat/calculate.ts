import type { Language } from '@/features/settings/slice';
import { toLatinDigits } from '@/utils/number';

import { BHORI_GRAMS, type WeightUnit, type ZakatState } from './slice';

const RATE = 0.025;
const NISAB_GRAMS = {
  tola: { gold: 7.5 * BHORI_GRAMS, silver: 52.5 * BHORI_GRAMS },
  gram: { gold: 85, silver: 595 },
} as const;

export interface ZakatResult {
  status: 'empty' | 'needsPrice' | 'below' | 'due';
  /** The price still missing. */
  missing: 'gold' | 'silver' | null;
  assets: number;
  net: number;
  nisab: number;
  zakat: number;
}

export function calculateZakat({ values, basis, weights }: Pick<ZakatState, 'values' | 'basis' | 'weights'>, unit: WeightUnit): ZakatResult {
  const n = (field: keyof ZakatState['values']) => Number(values[field]) || 0;
  const assets = n('cash') + n('goods') + n('shares') + n('receivable') + n('gold') * n('goldPrice') + n('silver') * n('silverPrice');
  const net = Math.max(0, assets - n('debts'));
  const perUnit = unit === 'bhori' ? BHORI_GRAMS : 1;
  const nisab = (NISAB_GRAMS[weights][basis] / perUnit) * n(`${basis}Price`);
  const owned = assets > 0 || n('gold') > 0 || n('silver') > 0;

  const missing = (['gold', 'silver'] as const).find((metal) => !n(`${metal}Price`) && (metal === basis || n(metal) > 0)) ?? null;
  const status = !owned ? 'empty' : missing ? 'needsPrice' : net >= nisab ? 'due' : 'below';
  return { status, missing, assets, net, nisab, zakat: status === 'due' ? net * RATE : 0 };
}

/** Keeps digits and one decimal point, whichever numerals were typed. */
export function cleanAmount(text: string): string {
  const [whole = '', ...rest] = toLatinDigits(text).replace(/[^\d.]/g, '').split('.');
  return (rest.length ? `${whole}.${rest.join('').slice(0, 4)}` : whole).slice(0, 18);
}

/** Two decimals at most, grouped as lakh and crore in Bangla. */
export function formatMoney(value: number, lang: Language): string {
  const [whole = '0', fraction = '00'] = value.toFixed(2).split('.');
  const grouped = lang === 'bn' ? whole.replace(/\B(?=(\d{2})*\d{3}$)/g, ',') : whole.replace(/\B(?=(\d{3})+$)/g, ',');
  return fraction === '00' ? grouped : `${grouped}.${fraction}`;
}
