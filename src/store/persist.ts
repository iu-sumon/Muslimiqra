import { AppState } from 'react-native';
import type { Store } from '@reduxjs/toolkit';

import { storage } from '@/services/storage';

import { restoreState, type RootState } from './rootReducer';
import { backupSchema, parseSlice, PERSISTED_KEYS } from './schema';

const WRITE_DELAY = 400;
const storageKey = (key: string) => `state:${key}`;

type Saved = Partial<RootState>;

function parseAll(read: (key: string) => unknown): Saved {
  const saved: Record<string, unknown> = {};
  for (const key of PERSISTED_KEYS) {
    const raw = read(key);
    const value = raw == null ? undefined : parseSlice(key, raw);
    if (value) saved[key] = value;
  }
  return saved as Saved;
}

/** Loads saved slices, then writes each slice back whenever it changes. */
export async function startPersistence(store: Store<RootState>): Promise<void> {
  const raw = await Promise.all(PERSISTED_KEYS.map((key) => storage.get(storageKey(key)).catch(() => null)));
  const byKey = new Map<string, unknown>();
  PERSISTED_KEYS.forEach((key, i) => {
    try {
      byKey.set(key, JSON.parse(raw[i] ?? 'null'));
    } catch {
      // Unreadable save: keep the defaults.
    }
  });
  store.dispatch(restoreState(parseAll((key) => byKey.get(key))));

  let written = store.getState();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const flush = () => {
    clearTimeout(timer);
    timer = undefined;
    const state = store.getState();
    for (const key of PERSISTED_KEYS) {
      if (state[key] !== written[key]) storage.set(storageKey(key), JSON.stringify(state[key]));
    }
    written = state;
  };
  store.subscribe(() => {
    timer ??= setTimeout(flush, WRITE_DELAY);
  });
  AppState.addEventListener('change', (status) => {
    if (status !== 'active') flush();
  });
}

export function createBackup(state: RootState): string {
  const data = Object.fromEntries(PERSISTED_KEYS.map((key) => [key, state[key]]));
  // The app's first name. Kept, so backups made before the app was renamed can still be restored.
  return JSON.stringify({ app: 'day-of-muslims', version: 1, exportedAt: new Date().toISOString(), data }, null, 2);
}

/** Returns null when the text is not one of our backups. */
export function readBackup(text: string): Saved | null {
  try {
    const result = backupSchema.safeParse(JSON.parse(text));
    return result.success ? parseAll((key) => result.data.data[key]) : null;
  } catch {
    return null;
  }
}
