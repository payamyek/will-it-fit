import { router } from 'expo-router';
import { useEffect } from 'react';

import { WhyScreen } from '@/screens/why-screen';
import { useActiveProfile, useCurrentItem, useUnits } from '@/state/selectors';

export default function WhyRoute() {
  const item = useCurrentItem();
  const profile = useActiveProfile();
  const units = useUnits();

  useEffect(() => {
    if (!item || !profile) router.replace('/(tabs)');
  }, [item, profile]);

  if (!item || !profile) return null;

  return <WhyScreen item={item} checkpoints={profile.checkpoints} units={units} onBack={() => router.back()} />;
}
