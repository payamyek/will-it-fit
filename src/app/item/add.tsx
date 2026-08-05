import { router } from 'expo-router';

import type { Item } from '@/core/geometry';
import { AddItemScreen } from '@/screens/add-item-screen';
import { useAppStore } from '@/state/app-store';
import { useEntitlement, useFreeCheckUsed } from '@/state/selectors';

export default function AddItemRoute() {
  const setCurrentItem = useAppStore((s) => s.setCurrentItem);
  const entitlement = useEntitlement();
  const freeCheckUsed = useFreeCheckUsed();

  const handleSubmit = (item: Item, name: string) => {
    setCurrentItem(item, name);
    // The first check is fully free; starting a second one redirects to the
    // paywall instead of running the check.
    if (freeCheckUsed && entitlement === 'free') {
      router.push('/paywall');
      return;
    }
    router.push('/computing');
  };

  return <AddItemScreen onSubmit={handleSubmit} onBack={() => router.back()} />;
}
