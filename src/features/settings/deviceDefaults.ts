import { getCalendars, getLocales } from 'expo-localization';

import { cities } from '@/content';
import { chooseLocation } from '@/features/prayer/chooseLocation';
import { prayerInitial, updateCalculation } from '@/features/prayer/slice';
import { regionFor, zoneName } from '@/features/prayer/utils/region';
import type { AppThunk } from '@/store/rootReducer';

import { settingsInitial, updateSettings } from './slice';

/** Fills in first-run guesses from the phone, for the welcome screens to confirm. Bangladesh keeps Bangla. */
export const applyDeviceDefaults = (): AppThunk => (dispatch, getState) => {
  const { settings, prayer } = getState();
  const calendar = getCalendars()[0];
  const zone = zoneName(calendar?.timeZone ?? '');
  const abroad = zone !== '' && zone !== prayerInitial.location.tz;

  if (settings.language === settingsInitial.language && abroad && getLocales()[0]?.languageCode !== 'bn') {
    dispatch(updateSettings({ language: 'en' }));
  }
  if (calendar?.uses24hourClock) dispatch(updateSettings({ hour24: true }));
  const city = abroad && prayer.location.id === prayerInitial.location.id ? cities.find((c) => c.tz === zone) : undefined;
  if (city) {
    dispatch(chooseLocation(city));
    dispatch(updateCalculation({ asr: regionFor(city.cc).asr }));
  }
};
