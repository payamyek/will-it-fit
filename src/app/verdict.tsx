import { router } from 'expo-router';
import { useEffect } from 'react';

import { VerdictScreen } from '@/screens/verdict-screen';
import { useAppStore } from '@/state/app-store';
import { useEntitlement, useActiveProfile, useCurrentItem, useCurrentItemName, useUnits } from '@/state/selectors';

export default function VerdictRoute() {
  const item = useCurrentItem();
  const itemName = useCurrentItemName();
  const profile = useActiveProfile();
  const units = useUnits();
  const entitlement = useEntitlement();
  const setUnits = useAppStore((s) => s.setUnits);

  useEffect(() => {
    if (!item || !profile) router.replace('/(tabs)');
  }, [item, profile]);

  if (!item || !profile) return null;

  return (
    <VerdictScreen
      item={item}
      itemName={itemName ?? 'Item'}
      profileName={profile.name}
      checkpoints={profile.checkpoints}
      units={units}
      showPaywallStrip={entitlement === 'free'}
      onToggleUnits={() => setUnits(units === 'in' ? 'cm' : 'in')}
      onSelectCheckpoint={(index) => router.push({ pathname: '/aperture', params: { cp: String(index) } })}
      onWhy={() => router.push('/why')}
      onPaywall={() => router.push('/paywall')}
      onHome={() => router.replace('/(tabs)')}
    />
  );
}
