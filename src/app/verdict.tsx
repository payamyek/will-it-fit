import { router } from 'expo-router';
import { useEffect } from 'react';

import { VerdictScreen } from '@/screens/verdict-screen';
import { useEntitlement, useActiveProfile, useCurrentItem, useCurrentItemName, useUnits } from '@/state/selectors';

export default function VerdictRoute() {
  const item = useCurrentItem();
  const itemName = useCurrentItemName();
  const profile = useActiveProfile();
  const units = useUnits();
  const entitlement = useEntitlement();

  useEffect(() => {
    if (!item || !profile) router.replace('/(tabs)');
  }, [item, profile]);

  if (!item || !profile) return null;

  return (
    <VerdictScreen
      item={item}
      itemName={itemName ?? 'Item'}
      checkpoints={profile.checkpoints}
      units={units}
      showPaywallStrip={entitlement === 'free'}
      onChangeItem={() => router.back()}
      onWhy={() => router.push('/why')}
      onPaywall={() => router.push('/paywall')}
    />
  );
}
