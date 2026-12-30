import type { BaseQueryFn } from '@reduxjs/toolkit/query';

import { storage } from './storage';

const INDEX_KEY = 'http:index';
const MAX_ENTRIES = 250;
const TIMEOUT_MS = 15_000;

let index: Promise<string[]> | undefined;

function loadIndex(): Promise<string[]> {
  index ??= storage
    .get(INDEX_KEY)
    .then((raw) => (raw ? (JSON.parse(raw) as string[]) : []))
    .catch(() => []);
  return index;
}

async function remember(key: string, body: string) {
  const keys = await loadIndex();
  storage.set(key, body);
  keys.push(key);
  while (keys.length > MAX_ENTRIES) {
    const oldest = keys.shift();
    if (oldest) storage.remove(oldest);
  }
  storage.set(INDEX_KEY, JSON.stringify(keys));
}

export interface FetchError {
  kind: 'offline' | 'server';
}

/** The content behind these URLs never changes, so a saved copy is always preferred. */
export function cachedBaseQuery(baseUrl: string): BaseQueryFn<string, unknown, FetchError> {
  return async (path, { signal }) => {
    const key = `http:${path}`;
    try {
      const saved = await storage.get(key);
      if (saved) return { data: JSON.parse(saved) };
    } catch {
      // Damaged cache entry: fetch it again.
    }
    const controller = new AbortController();
    const abort = () => controller.abort();
    const timer = setTimeout(abort, TIMEOUT_MS);
    signal.addEventListener('abort', abort);
    try {
      const response = await fetch(baseUrl + path, { signal: controller.signal });
      if (!response.ok) return { error: { kind: 'server' } };
      const body = await response.text();
      const data: unknown = JSON.parse(body);
      void remember(key, body);
      return { data };
    } catch {
      return { error: { kind: 'offline' } };
    } finally {
      clearTimeout(timer);
      signal.removeEventListener('abort', abort);
    }
  };
}
