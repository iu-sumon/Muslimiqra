import { angleDelta, KAABA, qiblaBearing } from './utils';

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const MINUTE = 60_000;
const DAY = 86_400_000;

/** Where the sun stands, in degrees: clockwise from north, and above the horizon. Good to about 0.1 degree. */
export function sunPosition(date: Date, lat: number, lng: number): { azimuth: number; altitude: number } {
  const days = date.getTime() / DAY - 10957.5; // Days since noon UTC on 1 January 2000.
  const anomaly = rad(357.529 + 0.98560028 * days);
  const mean = 280.459 + 0.98564736 * days;
  const ecliptic = rad(mean + 1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly));
  const tilt = rad(23.439 - 0.00000036 * days);
  const ascension = deg(Math.atan2(Math.cos(tilt) * Math.sin(ecliptic), Math.cos(ecliptic)));
  const declination = Math.asin(Math.sin(tilt) * Math.sin(ecliptic));
  const sidereal = 280.46061837 + 360.98564736629 * days;
  const hour = rad(angleDelta(0, sidereal + lng - ascension));
  const altitude = Math.asin(Math.sin(rad(lat)) * Math.sin(declination) + Math.cos(rad(lat)) * Math.cos(declination) * Math.cos(hour));
  const azimuth = Math.atan2(-Math.sin(hour), Math.tan(declination) * Math.cos(rad(lat)) - Math.sin(rad(lat)) * Math.cos(hour));
  return { azimuth: (deg(azimuth) + 360) % 360, altitude: deg(altitude) };
}

/** Too low to see over buildings, or so high that its direction is hard to judge. */
const LOW = 5;
const HIGH = 80;

export interface SunMoment {
  at: Date;
  /** The sun itself stands over the Qibla, or a shadow points to it. */
  by: 'sun' | 'shadow';
}

/** The moments between two times at which the sun or a shadow shows the Qibla exactly. */
export function sunMoments(place: { lat: number; lng: number }, from: Date, to: Date): SunMoment[] {
  const bearing = qiblaBearing(place.lat, place.lng);
  const found: SunMoment[] = [];
  let before: { sun: number; shadow: number } | null = null;
  for (let time = from.getTime(); time <= to.getTime(); time += MINUTE) {
    const { azimuth, altitude } = sunPosition(new Date(time), place.lat, place.lng);
    const now = altitude > LOW && altitude < HIGH ? { sun: angleDelta(bearing, azimuth), shadow: angleDelta(bearing + 180, azimuth) } : null;
    for (const by of ['sun', 'shadow'] as const) {
      // A change of sign near zero is the crossing. Near 180 degrees the sign changes too, and means nothing.
      if (now && before && Math.abs(now[by]) < 90 && before[by] < 0 !== now[by] < 0) found.push({ at: new Date(time), by });
    }
    before = now;
  }
  return found;
}

/** Closer to straight overhead than this, a shadow at the Kaaba all but disappears. */
const OVERHEAD = 89.6;

/** The next time the sun stands directly above the Kaaba. It happens twice a year. */
export function nextSunOverKaaba(after: Date): Date {
  const start = Math.floor(after.getTime() / DAY) * DAY;
  const passes: { at: Date; altitude: number }[] = [];
  for (let d = 0; d <= 370; d++) {
    // Solar noon in Makkah always falls between 09:00 and 09:45 UTC.
    let best = { at: new Date(0), altitude: 0 };
    for (let m = 0; m <= 45; m++) {
      const at = new Date(start + d * DAY + (540 + m) * MINUTE);
      const { altitude } = sunPosition(at, KAABA.lat, KAABA.lng);
      if (altitude > best.altitude) best = { at, altitude };
    }
    if (best.at <= after || best.altitude < OVERHEAD) {
      if (passes.length) break;
      continue;
    }
    passes.push(best);
  }
  // The nearest of the few days on which it is almost overhead.
  return passes.reduce((a, b) => (b.altitude > a.altitude ? b : a)).at;
}
