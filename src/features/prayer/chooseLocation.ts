import { updateSettings } from '@/features/settings/slice';
import type { City } from '@/content/types';
import type { AppThunk } from '@/store/rootReducer';

import { setLocation, setMethod } from './slice';
import { regionFor } from './utils/region';

/** Changes the place, and moves settings the user never touched to that country's usual ones. */
export const chooseLocation =
  (city: City): AppThunk =>
  (dispatch, getState) => {
    const { prayer, settings } = getState();
    const from = regionFor(prayer.location.cc);
    const to = regionFor(city.cc);
    dispatch(setLocation(city));
    if (prayer.autoMethod) dispatch(setMethod({ method: to.method, auto: true }));
    if (settings.hijriOffset === from.hijriOffset) dispatch(updateSettings({ hijriOffset: to.hijriOffset }));
  };
