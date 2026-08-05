import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';

import { evaluateRoute } from '@/core/geometry';
import type { SavedCheckpoint } from '@/core/models/home-profile';
import { ApertureScreen } from '@/screens/aperture-screen';
import { useAppStore } from '@/state/app-store';
import { useActiveProfile, useCurrentItem, useUnits } from '@/state/selectors';

export default function ApertureRoute() {
  const item = useCurrentItem();
  const profile = useActiveProfile();
  const units = useUnits();
  const setUnits = useAppStore((s) => s.setUnits);
  const { cp } = useLocalSearchParams<{ cp: string }>();

  useEffect(() => {
    if (!item || !profile) router.replace('/(tabs)');
  }, [item, profile]);

  if (!item || !profile) return null;

  const checkpoints = profile.checkpoints.slice().sort((a, b) => a.order - b.order);
  const evaluations = evaluateRoute(item, checkpoints);
  const index = Math.min(Math.max(parseInt(cp ?? '0', 10) || 0, 0), evaluations.length - 1);
  const evaluation = evaluations[index] as (typeof evaluations)[number] & { checkpoint: SavedCheckpoint };

  return (
    <ApertureScreen
      item={item}
      evaluation={evaluation}
      index={index}
      total={evaluations.length}
      units={units}
      onBack={() => router.back()}
      onToggleUnits={() => setUnits(units === 'in' ? 'cm' : 'in')}
    />
  );
}
