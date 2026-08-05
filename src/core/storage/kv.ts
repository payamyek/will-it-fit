import { Storage } from 'expo-sqlite/kv-store';
import type { StateStorage } from 'zustand/middleware';

/**
 * AsyncStorage-compatible, SQLite-backed key/value store — chosen over
 * community AsyncStorage (less safety guarantee against partial writes) and
 * MMKV (unjustified extra native dependency at this data volume). Wrapped as
 * a Zustand `StateStorage` adapter; schema versioning is handled by the
 * persist middleware's own `version`/`migrate` options in the app store.
 */
export const kvStorage: StateStorage = {
  getItem: (name) => Storage.getItem(name),
  setItem: (name, value) => Storage.setItem(name, value),
  removeItem: (name) => Storage.removeItem(name),
};
