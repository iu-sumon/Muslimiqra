import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { DateKey } from '@/utils/date';

export const MONEY_FIELDS = ['cash', 'goods', 'shares', 'receivable', 'debts'] as const;
export const METAL_FIELDS = ['gold', 'silver', 'goldPrice', 'silverPrice'] as const;
export const ZAKAT_FIELDS = [...MONEY_FIELDS, ...METAL_FIELDS] as const;
export type ZakatField = (typeof ZAKAT_FIELDS)[number];

export type WeightUnit = 'gram' | 'bhori';

export interface ZakatState {
  /** As typed, in Latin digits. Empty when not filled in. */
  values: Record<ZakatField, string>;
  basis: 'silver' | 'gold';
  /** `tola`: 7.5 and 52.5 tola. `gram`: 85 g and 595 g. */
  weights: 'tola' | 'gram';
  /** Null until something is entered; then it follows the language. */
  unit: WeightUnit | null;
  /** The day the person's wealth first reached the nisab. The zakat year runs from it. */
  since: DateKey | null;
  payments: ZakatPayment[];
}

export interface ZakatPayment {
  id: string;
  date: DateKey;
  amount: number;
}
export const MAX_PAYMENTS = 200;

const blank = (): ZakatState['values'] => ({ cash: '', goods: '', shares: '', receivable: '', debts: '', gold: '', silver: '', goldPrice: '', silverPrice: '' });

export const zakatInitial: ZakatState = { values: blank(), basis: 'silver', weights: 'tola', unit: null, since: null, payments: [] };

/** One bhori, also called a tola. */
export const BHORI_GRAMS = 11.664;

const rescale = (value: string, by: number, digits: number) => (Number(value) ? String(Number((Number(value) * by).toFixed(digits))) : value);

const slice = createSlice({
  name: 'zakat',
  initialState: zakatInitial,
  reducers: {
    setZakatValue(state, { payload }: PayloadAction<{ field: ZakatField; value: string; unit: WeightUnit }>) {
      state.values[payload.field] = payload.value;
      state.unit = payload.unit;
    },
    /** Converts weights and prices, so the total stays the same. */
    setZakatUnit(state, { payload }: PayloadAction<{ from: WeightUnit; to: WeightUnit }>) {
      state.unit = payload.to;
      if (payload.from === payload.to) return;
      const weight = payload.to === 'bhori' ? 1 / BHORI_GRAMS : BHORI_GRAMS;
      const { values } = state;
      values.gold = rescale(values.gold, weight, 4);
      values.silver = rescale(values.silver, weight, 4);
      values.goldPrice = rescale(values.goldPrice, 1 / weight, 4);
      values.silverPrice = rescale(values.silverPrice, 1 / weight, 4);
    },
    updateZakat(state, { payload }: PayloadAction<Partial<Pick<ZakatState, 'basis' | 'weights'>>>) {
      Object.assign(state, payload);
    },
    clearZakat(state) {
      state.values = blank();
    },
    setZakatSince(state, { payload }: PayloadAction<DateKey | null>) {
      state.since = payload;
    },
    addPayment(state, { payload }: PayloadAction<ZakatPayment>) {
      state.payments = [payload, ...state.payments].slice(0, MAX_PAYMENTS);
    },
    removePayment(state, { payload }: PayloadAction<string>) {
      state.payments = state.payments.filter((x) => x.id !== payload);
    },
  },
});

export const { setZakatValue, setZakatUnit, updateZakat, clearZakat, setZakatSince, addPayment, removePayment } = slice.actions;
export default slice.reducer;
