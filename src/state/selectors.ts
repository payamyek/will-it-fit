import { useAppStore } from '@/state/app-store';

export const useUnits = () => useAppStore((s) => s.units);
export const useHasOnboarded = () => useAppStore((s) => s.hasOnboarded);
export const useEntitlement = () => useAppStore((s) => s.entitlement);
export const useFreeCheckUsed = () => useAppStore((s) => s.freeCheckUsed);

export const useHomeProfiles = () => useAppStore((s) => s.homeProfiles);
export const useActiveProfile = () =>
  useAppStore((s) => s.homeProfiles.find((p) => p.id === s.activeProfileId) ?? null);

export const useHistory = () => useAppStore((s) => s.history);

export const useDraftCheckpoint = () => useAppStore((s) => s.draftCheckpoint);
export const useCurrentItem = () => useAppStore((s) => s.currentItem);
export const useCurrentItemName = () => useAppStore((s) => s.currentItemName);
