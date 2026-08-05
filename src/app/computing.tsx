import { router } from 'expo-router';
import { useEffect } from 'react';

import { ComputingScreen } from '@/screens/computing-screen';
import { useAppStore } from '@/state/app-store';
import { useActiveProfile, useCurrentItem } from '@/state/selectors';

export default function ComputingRoute() {
  const profile = useActiveProfile();
  const item = useCurrentItem();
  const markFreeCheckUsed = useAppStore((s) => s.markFreeCheckUsed);

  useEffect(() => {
    if (!item || !profile) router.replace('/(tabs)');
  }, [item, profile]);

  if (!item || !profile) return null;

  return (
    <ComputingScreen
      checkpoints={profile.checkpoints}
      onDone={() => {
        markFreeCheckUsed();
        router.replace('/verdict');
      }}
    />
  );
}
