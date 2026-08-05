import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { Checkpoint, Item } from '@/core/geometry';
import type { HistoryEntry } from '@/core/models/history';
import type { HomeProfile } from '@/core/models/home-profile';
import { kvStorage } from '@/core/storage/kv';

type Units = 'in' | 'cm';
type Entitlement = 'free' | 'lifetime';

type PersistedSlice = {
  units: Units;
  hasOnboarded: boolean;
  entitlement: Entitlement;
  freeCheckUsed: boolean;
  // V1's UI only ever manages one profile; modeled as a list for cheap
  // forward-compat with a future multi-property tier.
  homeProfiles: HomeProfile[];
  activeProfileId: string | null;
  history: HistoryEntry[];
};

// Derive, never store: verdicts, the worst/blocker checkpoint, and presented
// widths are computed on every render from currentItem + the active
// profile's checkpoints — never persisted here.
type TransientSlice = {
  draftCheckpoint: (Partial<Checkpoint> & { name?: string }) | null;
  currentItem: Item | null;
  currentItemName: string | null;
};

type Actions = {
  setUnits: (units: Units) => void;
  completeOnboarding: () => void;
  unlockLifetime: () => void;
  markFreeCheckUsed: () => void;
  setDraftCheckpoint: (draft: TransientSlice['draftCheckpoint']) => void;
  setCurrentItem: (item: Item | null, name?: string | null) => void;
  upsertHomeProfile: (profile: HomeProfile) => void;
  removeHomeProfile: (id: string) => void;
  setActiveProfile: (id: string | null) => void;
  addHistoryEntry: (entry: HistoryEntry) => void;
  removeHistoryEntry: (id: string) => void;
};

export type AppState = PersistedSlice & TransientSlice & Actions;

const SCHEMA_VERSION = 1;

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      units: 'in',
      hasOnboarded: false,
      entitlement: 'free',
      freeCheckUsed: false,
      homeProfiles: [],
      activeProfileId: null,
      history: [],

      draftCheckpoint: null,
      currentItem: null,
      currentItemName: null,

      setUnits: (units) => set({ units }),
      completeOnboarding: () => set({ hasOnboarded: true }),
      unlockLifetime: () => set({ entitlement: 'lifetime' }),
      markFreeCheckUsed: () => set({ freeCheckUsed: true }),
      setDraftCheckpoint: (draftCheckpoint) => set({ draftCheckpoint }),
      setCurrentItem: (currentItem, name = null) => set({ currentItem, currentItemName: name }),

      upsertHomeProfile: (profile) =>
        set((state) => {
          const exists = state.homeProfiles.some((p) => p.id === profile.id);
          const homeProfiles = exists
            ? state.homeProfiles.map((p) => (p.id === profile.id ? profile : p))
            : [...state.homeProfiles, profile];
          return {
            homeProfiles,
            activeProfileId: state.activeProfileId ?? profile.id,
          };
        }),

      removeHomeProfile: (id) =>
        set((state) => ({
          homeProfiles: state.homeProfiles.filter((p) => p.id !== id),
          activeProfileId: state.activeProfileId === id ? null : state.activeProfileId,
        })),

      setActiveProfile: (activeProfileId) => set({ activeProfileId }),

      addHistoryEntry: (entry) => set((state) => ({ history: [entry, ...state.history] })),

      removeHistoryEntry: (id) => set((state) => ({ history: state.history.filter((h) => h.id !== id) })),
    }),
    {
      name: 'will-it-fit-store',
      storage: createJSONStorage(() => kvStorage),
      version: SCHEMA_VERSION,
      partialize: (state) => ({
        units: state.units,
        hasOnboarded: state.hasOnboarded,
        entitlement: state.entitlement,
        freeCheckUsed: state.freeCheckUsed,
        homeProfiles: state.homeProfiles,
        activeProfileId: state.activeProfileId,
        history: state.history,
      }),
    },
  ),
);
