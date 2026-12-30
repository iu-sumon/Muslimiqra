/* eslint-disable import/first -- the mocks have to run before the modules that use them */
import { afterEach, describe, expect, it, vi } from 'vitest';

const platform = vi.hoisted(() => ({ OS: 'android' }));
vi.mock('react-native', () => ({ AppState: { addEventListener: () => undefined }, Platform: platform }));
vi.mock('@/services/storage', () => ({ storage: { get: () => Promise.resolve(null), set: () => undefined, remove: () => undefined } }));

import { getSurahMeta } from '@/content';
import { getByKey } from '@/features/dua/data';
import { ADHAN, PHRASES, type Phrase } from '@/features/guide/data/phrases';
import { getTopic, RAKATS, TOPICS } from '@/features/guide/data/topics';
import { bearingTo, directionOf, distanceM, fetchMosques, parseMosques, SERVERS, sortNearby } from '@/features/mosque/nearby';

const squash = (text: string) => text.normalize('NFC').replace(/\s+/g, ' ');

describe('prayer guide', () => {
  it('shows Arabic exactly as in the bundled duas', () => {
    for (const [id, phrase] of Object.entries<Phrase>(PHRASES)) {
      if (phrase.from) expect(squash(getByKey(phrase.from)?.ar ?? ''), id).toContain(squash(phrase.ar));
      else expect(phrase.source, id).toBeTruthy();
    }
  });
  it('has the 15 lines of the adhan', () => {
    expect(ADHAN.reduce((sum, line) => sum + line.times, 0)).toBe(15);
  });
  it('only points at duas, verses and pages that exist', () => {
    expect(new Set(TOPICS.map((t) => t.id)).size).toBe(TOPICS.length);
    for (const topic of TOPICS) {
      for (const dua of topic.steps.flatMap((s) => s.duas ?? [])) expect(getByKey(dua.key)?.ar, dua.key).toBeTruthy();
      for (const [surah, ayah] of topic.verses ?? []) expect(ayah).toBeLessThanOrEqual(getSurahMeta(surah).count);
      for (const { href } of topic.links ?? []) if (String(href).startsWith('/prayer-guide/')) expect(getTopic(String(href).split('/')[2])).toBeTruthy();
      expect(topic.steps.length + topic.notes.length).toBeGreaterThan(0);
    }
  });
  it('counts 17 obligatory and 12 sunnah a day', () => {
    const daily = RAKATS.filter((r) => r.prayer !== 'jumuah');
    expect(daily.reduce((n, r) => n + r.fard, 0)).toBe(17);
    expect(daily.reduce((n, r) => n + r.before + r.after, 0)).toBe(12);
  });
  it('gives the same references in both languages', () => {
    const digits = (text: string) => text.replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6)).match(/\d+/g);
    for (const x of TOPICS.flatMap((t) => [...t.steps, ...t.notes])) if (x.source) expect(digits(x.source.bn), x.source.en).toEqual(digits(x.source.en));
  });
  it('has no damaged Bangla', () => {
    const collect = (v: unknown): string[] => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(collect) : []);
    const damaged = /(^|[^\u0980-\u09FF\u200C\u200D])[\u0981-\u0983\u09BC\u09BE-\u09CD\u09D7]|\u0981[\u09BE-\u09CD]/;
    expect(collect([TOPICS, PHRASES, ADHAN]).filter((s) => damaged.test(s))).toEqual([]);
  });
});

const dhaka = { lat: 23.7806, lng: 90.4193 };
const node = (id: number, lat: number, lon: number, tags: object = {}) => ({ type: 'node', id, lat, lon, tags });

describe('mosque search', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    platform.OS = 'android';
  });

  it('measures distance and direction', () => {
    expect(distanceM(dhaka, { lat: 23.7896, lng: 90.4193 })).toBeCloseTo(1000.8, 0);
    expect(directionOf(bearingTo(dhaka, { lat: 23.8, lng: 90.4193 }))).toBe('n');
    expect(directionOf(bearingTo(dhaka, { lat: 23.7806, lng: 90.44 }))).toBe('e');
    expect(directionOf(bearingTo(dhaka, { lat: 23.76, lng: 90.398 }))).toBe('sw');
    expect(directionOf(350)).toBe('n');
  });
  it('reads points and buildings, and skips broken entries', () => {
    const list = parseMosques({
      elements: [node(1, 23.78, 90.42, { name: 'A', 'name:bn': 'ক', wheelchair: 'yes', 'addr:street': 'Road 1' }), { type: 'way', id: 2, center: { lat: 23.79, lon: 90.41 } }, { type: 'way', id: 3 }, null, 'x'],
    });
    expect(list.map((m) => m.id)).toEqual(['node/1', 'way/2']);
    expect(list[0]).toMatchObject({ name: 'A', nameBn: 'ক', wheelchair: true, address: 'Road 1' });
    expect(list[1]).toMatchObject({ name: null, address: null, wheelchair: false });
    expect(() => parseMosques({})).toThrow();
  });
  it('sorts by distance, drops far ones and lists a mosque once', () => {
    const list = parseMosques({ elements: [node(1, 23.79, 90.4193, { name: 'Far' }), node(2, 23.781, 90.4193, { name: 'Near' }), node(3, 23.7811, 90.4193, { name: 'Near' }), node(4, 23.7812, 90.4193), node(5, 23.7812, 90.41931), node(6, 24, 90.4, { name: 'Away' })] });
    expect(sortNearby(list, dhaka, 3000).map((m) => m.id)).toEqual(['node/2', 'node/4', 'node/5', 'node/1']);
  });
  it('sends only a rounded position, and names itself on phones', async () => {
    const calls: RequestInit[] = [];
    vi.stubGlobal('fetch', (_: string, init: RequestInit) => {
      calls.push(init);
      return Promise.resolve(new Response('{"elements":[]}'));
    });
    await fetchMosques({ lat: 23.780612345, lng: 90.419398765 }, 1000);
    const body = decodeURIComponent(String(calls[0]!.body));
    expect(body).toContain('around:1100,23.781,90.419)');
    expect(body).not.toContain('23.7806');
    expect(calls[0]!.headers).toHaveProperty('User-Agent');
    platform.OS = 'web';
    await fetchMosques(dhaka, 1000);
    expect(calls[1]!.headers).not.toHaveProperty('User-Agent');
  });
  it('tries the next server, then reports what went wrong', async () => {
    const answers: (() => Promise<Response>)[] = [
      () => Promise.resolve(new Response('<html>busy</html>', { status: 504 })),
      () => Promise.resolve(new Response('{"elements":[],"remark":"runtime error: Query timed out"}')),
      () => Promise.resolve(new Response(JSON.stringify({ elements: [node(9, 23.78, 90.42)] }))),
    ];
    const asked: string[] = [];
    vi.stubGlobal('fetch', (url: string) => {
      asked.push(url);
      return answers[asked.length - 1]!();
    });
    expect(await fetchMosques(dhaka, 1000)).toHaveLength(1);
    expect(asked).toEqual(SERVERS);
    vi.stubGlobal('fetch', () => Promise.resolve(new Response('no', { status: 429 })));
    await expect(fetchMosques(dhaka, 1000)).rejects.toEqual({ kind: 'server' });
    vi.stubGlobal('fetch', () => Promise.reject(new TypeError('Network request failed')));
    await expect(fetchMosques(dhaka, 1000)).rejects.toEqual({ kind: 'offline' });
  });
});
