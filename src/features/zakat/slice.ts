import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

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
}

const blank = (): ZakatState['values'] => ({ cash: '', goods: '', shares: '', receivable: '', debts: '', gold: '', silver: '', goldPrice: '', silverPrice: '' });

export const zakatInitial: ZakatState = { values: blank(), basis: 'silver', weights: 'tola', unit: null };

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
  },
});

export const { setZakatValue, setZakatUnit, updateZakat, clearZakat } = slice.actions;
export default slice.reducer;
