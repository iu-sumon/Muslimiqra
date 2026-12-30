import AsyncStorage from '@react-native-async-storage/async-storage';

export interface KeyValueStore {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): void;
  remove(key: string): void;
}

function createStore(): KeyValueStore {
  try {
    // MMKV needs a development or production build. In Expo Go the native module is missing.
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- loaded only where the native module exists
    const { createMMKV } = require('react-native-mmkv') as typeof import('react-native-mmkv');
    const mmkv = createMMKV({ id: 'day-of-muslims' });
    return {
      get: (key) => Promise.resolve(mmkv.getString(key) ?? null),
      set: (key, value) => mmkv.set(key, value),
      remove: (key) => void mmkv.remove(key),
    };
  } catch {
    const ignore = () => undefined;
    return {
      get: (key) => AsyncStorage.getItem(key),
      set: (key, value) => void AsyncStorage.setItem(key, value).catch(ignore),
      remove: (key) => void AsyncStorage.removeItem(key).catch(ignore),
    };
  }
}

export const storage = createStore();
