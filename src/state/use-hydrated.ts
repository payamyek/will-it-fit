import { useEffect, useState } from 'react';

import { useAppStore } from '@/state/app-store';

/** Gates first render on the persisted store finishing its async read from storage. */
export function useStoreHydrated() {
  const [hydrated, setHydrated] = useState(() => useAppStore.persist.hasHydrated());

  useEffect(() => {
    if (hydrated) return;
    return useAppStore.persist.onFinishHydration(() => setHydrated(true));
  }, [hydrated]);

  return hydrated;
}
