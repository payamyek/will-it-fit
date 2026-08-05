// Polyfills `globalThis.localStorage` on native with a SQLite-backed
// implementation (safer against partial writes than AsyncStorage); a no-op
// on web, where the browser's own localStorage is used. Deliberately not
// `Storage` from `expo-sqlite/kv-store` directly — that pulls in a wasm
// SQLite build for web that Metro can't bundle without extra (alpha-status)
// wasm/COEP setup this app doesn't need for a small persisted JSON blob.
import 'expo-sqlite/localStorage/install';
import type { StateStorage } from 'zustand/middleware';

export const kvStorage: StateStorage = {
  getItem: (name) => globalThis.localStorage.getItem(name),
  setItem: (name, value) => {
    globalThis.localStorage.setItem(name, value);
  },
  removeItem: (name) => {
    globalThis.localStorage.removeItem(name);
  },
};
