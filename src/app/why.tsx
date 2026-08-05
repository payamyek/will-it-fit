import { router } from 'expo-router';
import { useEffect, useState } from 'react';

import { evaluateRoute, worstOf } from '@/core/geometry';
import { generateId } from '@/core/models/id';
import type { SavedCheckpoint } from '@/core/models/home-profile';
import { WhyScreen } from '@/screens/why-screen';
import { useAppStore } from '@/state/app-store';
import { useActiveProfile, useCurrentItem, useCurrentItemName, useUnits } from '@/state/selectors';

export default function WhyRoute() {
  const item = useCurrentItem();
  const itemName = useCurrentItemName();
  const profile = useActiveProfile();
  const units = useUnits();
  const addHistoryEntry = useAppStore((s) => s.addHistoryEntry);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!item || !profile) router.replace('/(tabs)');
  }, [item, profile]);

  if (!item || !profile) return null;

  const handleSave = () => {
    if (saved) return;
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
    setSaved(true);
  };

  return (
    <WhyScreen item={item} checkpoints={profile.checkpoints} units={units} onBack={() => router.back()} onSave={handleSave} saved={saved} />
  );
}
