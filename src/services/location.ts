import * as Location from 'expo-location';

import { cities, type City } from '@/content';
import { bn } from '@/locales/bn';
import { en } from '@/locales/en';

export type LocateResult = { ok: true; city: City } | { ok: false; reason: 'denied' | 'failed' };

const TIMEOUT_MS = 20_000;

const NEARBY_KM = 30;

function nearestCity(lat: number, lng: number): { city: City | null; km: number } {
  let best: City | null = null;
  let bestDistance = Infinity;
  for (const c of cities) {
    const dx = (c.lng - lng) * Math.cos((lat * Math.PI) / 180);
    const distance = Math.hypot(c.lat - lat, dx) * 111;
    if (distance < bestDistance) [best, bestDistance] = [c, distance];
  }
  return { city: best, km: bestDistance };
}

const deviceZone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || null;
  } catch {
    return null;
  }
};

async function describe(lat: number, lng: number): Promise<Pick<City, 'en' | 'bn' | 'cc'>> {
  const { city: near, km } = nearestCity(lat, lng);
  if (near && km < NEARBY_KM) return { en: near.en, bn: near.bn, cc: near.cc };
  let cc = near?.cc ?? '';
  try {
    const [place] = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
    const name = place?.city ?? place?.subregion ?? place?.region;
    cc = place?.isoCountryCode ?? cc;
    if (name) return { en: name, bn: name, cc };
  } catch {
    // No geocoder on this device or no connection: coordinates are all we need.
  }
  return { en: en.location.current, bn: bn.location.current, cc };
}

export async function locateMe(): Promise<LocateResult> {
  try {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (!permission.granted) return { ok: false, reason: 'denied' };
    let timer: ReturnType<typeof setTimeout> | undefined;
    const position =
      (await Promise.race([
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }).catch(() => null),
        new Promise<null>((resolve) => {
          timer = setTimeout(() => resolve(null), TIMEOUT_MS);
        }),
      ]).finally(() => clearTimeout(timer))) ?? (await Location.getLastKnownPositionAsync().catch(() => null));
    if (!position) return { ok: false, reason: 'failed' };
    const { latitude: lat, longitude: lng } = position.coords;
    return { ok: true, city: { id: 'gps', lat, lng, tz: deviceZone(), ...(await describe(lat, lng)) } };
  } catch {
    return { ok: false, reason: 'failed' };
  }
}
