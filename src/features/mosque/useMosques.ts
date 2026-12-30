import { useCallback, useEffect, useRef, useState } from 'react';
import { z } from 'zod';

import { locateMe } from '@/services/location';
import { storage } from '@/services/storage';

import { fetchMosques, type Mosque, type Point } from './nearby';

const KEY = 'mosques:last';
export const RADII = [1000, 3000, 10_000] as const;
export type Radius = (typeof RADII)[number];

const text = z.string().nullable();
const savedSchema = z.object({
  at: z.number(),
  place: z.object({ lat: z.number(), lng: z.number(), bn: z.string(), en: z.string(), exact: z.boolean() }),
  radius: z.union([z.literal(1000), z.literal(3000), z.literal(10_000)]),
  list: z.array(z.object({ id: z.string(), lat: z.number(), lng: z.number(), name: text, nameBn: text, nameEn: text, address: text, wheelchair: z.boolean() })),
});

export type Place = Point & { bn: string; en: string; exact: boolean };
export interface MosqueResult {
  at: number;
  place: Place;
  radius: Radius;
  list: Mosque[];
}

interface State {
  status: 'loading' | 'idle' | 'locating' | 'searching';
  result: MosqueResult | null;
  /** Kept so a failed search can be repeated. */
  failed: { error: unknown; place: Place; radius: Radius } | null;
  denied: 'denied' | 'failed' | null;
}

/** Nothing is sent until the user asks. The last result stays on the device for use without internet. */
export function useMosques() {
  const [state, setState] = useState<State>({ status: 'loading', result: null, failed: null, denied: null });
  // Only the newest search may change what is shown.
  const latest = useRef(0);

  useEffect(() => {
    let active = true;
    void storage
      .get(KEY)
      .then((raw) => (raw ? savedSchema.parse(JSON.parse(raw)) : null))
      .catch(() => null)
      .then((result) => {
        // A search started before the saved copy was read takes precedence.
        if (active && latest.current === 0) setState((s) => ({ ...s, status: 'idle', result }));
      });
    return () => {
      active = false;
    };
  }, []);

  const search = useCallback(async (place: Place, radius: Radius) => {
    const run = ++latest.current;
    setState((s) => ({ ...s, status: 'searching', failed: null, denied: null }));
    try {
      const result: MosqueResult = { at: Date.now(), place, radius, list: await fetchMosques(place, radius) };
      if (run !== latest.current) return;
      storage.set(KEY, JSON.stringify(result));
      setState({ status: 'idle', result, failed: null, denied: null });
    } catch (error) {
      if (run === latest.current) setState((s) => ({ ...s, status: 'idle', failed: { error, place, radius } }));
    }
  }, []);

  const searchNearMe = useCallback(
    async (radius: Radius) => {
      const run = ++latest.current;
      setState((s) => ({ ...s, status: 'locating', failed: null, denied: null }));
      const found = await locateMe();
      if (run !== latest.current) return;
      if (!found.ok) return setState((s) => ({ ...s, status: 'idle', denied: found.reason }));
      const { lat, lng, bn, en } = found.city;
      await search({ lat, lng, bn, en, exact: true }, radius);
    },
    [search],
  );

  return { ...state, search, searchNearMe };
}
