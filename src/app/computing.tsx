import { router } from 'expo-router';
import { useEffect } from 'react';

import { evaluateRoute, worstOf } from '@/core/geometry';
import { generateId } from '@/core/models/id';
import type { SavedCheckpoint } from '@/core/models/home-profile';
import { ComputingScreen } from '@/screens/computing-screen';
import { useAppStore } from '@/state/app-store';
import { useActiveProfile, useCurrentItem, useCurrentItemName } from '@/state/selectors';

export default function ComputingRoute() {
  const profile = useActiveProfile();
  const item = useCurrentItem();
  const itemName = useCurrentItemName();
  const markFreeCheckUsed = useAppStore((s) => s.markFreeCheckUsed);
  const addHistoryEntry = useAppStore((s) => s.addHistoryEntry);

  useEffect(() => {
    if (!item || !profile) router.replace('/(tabs)');
  }, [item, profile]);

  if (!item || !profile) return null;

  return (
    <ComputingScreen
      checkpoints={profile.checkpoints}
      onDone={() => {
        markFreeCheckUsed();

        const evaluations = evaluateRoute(item, profile.checkpoints);
        const blocker = worstOf(evaluations);
        const blockerName = (blocker.checkpoint as SavedCheckpoint).name;

        addHistoryEntry({
          id: generateId('history'),
          itemName: itemName ?? 'Item',
          item,
          profileId: profile.id,
          profileName: profile.name,
          status: blocker.status,
          blockerCheckpointName: blocker.status === 'FITS' ? undefined : blockerName,
          perCheckpoint: evaluations.map((e) => ({
            checkpointId: (e.checkpoint as SavedCheckpoint).id,
            name: (e.checkpoint as SavedCheckpoint).name,
            clearance: e.clearance,
            status: e.status,
          })),
          createdAt: new Date().toISOString(),
        });

        router.replace('/verdict');
      }}
    />
  );
}
