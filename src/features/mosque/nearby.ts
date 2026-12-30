import { Platform } from 'react-native';
import { z } from 'zod';

import type { FetchError } from '@/services/cachedFetch';

export interface Mosque {
  id: string;
  lat: number;
  lng: number;
  name: string | null;
  nameBn: string | null;
  nameEn: string | null;
  address: string | null;
  wheelchair: boolean;
}

export interface NearbyMosque extends Mosque {
  /** Straight-line distance in metres. */
  distance: number;
  /** Degrees clockwise from north. */
  bearing: number;
}

export interface Point {
  lat: number;
  lng: number;
}

/**
 * Public OpenStreetMap search servers, tried in order. They are shared by volunteers and suit light use.
 * An app with many users needs its own server.
 */
export const SERVERS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

/** These servers refuse Android's default identifier. Put the app's public name and a contact address here before release. */
const USER_AGENT = 'mosque-finder/1.0';
const TIMEOUT_MS = 20_000;
/** Three decimals is about 100 metres, so the exact position never leaves the phone. */
const round = (degrees: number) => Math.round(degrees * 1000) / 1000;
const ROUNDING_MARGIN_M = 100;

const rad = (d: number) => (d * Math.PI) / 180;

export function distanceM(a: Point, b: Point): number {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 6_371_009 * 2 * Math.asin(Math.sqrt(h));
}

export function bearingTo(a: Point, b: Point): number {
  const dLng = rad(b.lng - a.lng);
  const y = Math.sin(dLng) * Math.cos(rad(b.lat));
  const x = Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) - Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(dLng);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

const DIRECTIONS = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'] as const;
export const directionOf = (bearing: number) => DIRECTIONS[Math.round(bearing / 45) % 8] ?? 'n';

const coordinate = z.object({ lat: z.number(), lon: z.number() });
const element = z.object({
  type: z.string(),
  id: z.number(),
  lat: z.number().optional(),
  lon: z.number().optional(),
  center: coordinate.optional(),
  tags: z.record(z.string(), z.string()).catch({}),
});

/** Turns the server's answer into mosques. Entries without a position are left out. */
export function parseMosques(json: unknown): Mosque[] {
  const { elements } = z.object({ elements: z.array(z.unknown()) }).parse(json);
  return elements.flatMap((raw) => {
    const parsed = element.safeParse(raw);
    if (!parsed.success) return [];
    const { type, id, lat = parsed.data.center?.lat, lon = parsed.data.center?.lon, tags } = parsed.data;
    if (lat === undefined || lon === undefined) return [];
    const address = [tags['addr:street'], tags['addr:suburb'], tags['addr:city']].filter(Boolean).join(', ');
    return [
      {
        id: `${type}/${id}`,
        lat,
        lng: lon,
        name: tags.name ?? null,
        nameBn: tags['name:bn'] ?? null,
        nameEn: tags['name:en'] ?? null,
        address: address || null,
        wheelchair: tags.wheelchair === 'yes',
      },
    ];
  });
}

const SAME_PLACE_M = 60;

/** Nearest first. A mosque drawn both as a point and as a building is listed once. */
export function sortNearby(list: Mosque[], from: Point, radius: number): NearbyMosque[] {
  const near = list
    .map((m) => ({ ...m, distance: distanceM(from, m), bearing: bearingTo(from, m) }))
    .filter((m) => m.distance <= radius)
    .sort((a, b) => a.distance - b.distance);
  const byName = new Map<string, NearbyMosque[]>();
  return near.filter((m) => {
    if (!m.name) return true;
    const same = byName.get(m.name) ?? [];
    if (same.some((other) => distanceM(other, m) < SAME_PLACE_M)) return false;
    byName.set(m.name, [...same, m]);
    return true;
  });
}

const query = ({ lat, lng }: Point, radius: number) =>
  `[out:json][timeout:15];nwr["amenity"="place_of_worship"]["religion"="muslim"](around:${radius + ROUNDING_MARGIN_M},${round(lat)},${round(lng)});out center tags;`;

/** Throws a `FetchError` when no server answers. */
export async function fetchMosques(from: Point, radius: number): Promise<Mosque[]> {
  let failure: FetchError = { kind: 'offline' };
  for (const server of SERVERS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const response = await fetch(server, {
        method: 'POST',
        // Browsers send their own identifier and do not let pages change it.
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', ...(Platform.OS === 'web' ? null : { 'User-Agent': USER_AGENT }) },
        body: `data=${encodeURIComponent(query(from, radius))}`,
        signal: controller.signal,
      });
      failure = { kind: 'server' };
      if (!response.ok) continue;
      const json = (await response.json()) as { remark?: string };
      // The server reports running out of time or memory inside a successful answer.
      if (json.remark?.includes('error')) continue;
      return parseMosques(json);
    } catch {
      // No connection, too slow or not JSON: try the next server.
    } finally {
      clearTimeout(timer);
    }
  }
  throw failure;
}

export const directionsUrl = ({ lat, lng }: Point) =>
  Platform.OS === 'ios' ? `https://maps.apple.com/?daddr=${lat},${lng}` : `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

export const mapSearchUrl = ({ lat, lng }: Point) =>
  Platform.OS === 'ios' ? `https://maps.apple.com/?q=mosque&sll=${lat},${lng}&z=14` : `https://www.google.com/maps/search/mosque/@${lat},${lng},14z`;
