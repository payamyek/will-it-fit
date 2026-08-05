import { router } from 'expo-router';

import { SettingsScreen } from '@/screens/settings-screen';
import { useAppStore } from '@/state/app-store';
import { useEntitlement, useHomeProfiles, useUnits } from '@/state/selectors';

export default function SettingsTabRoute() {
  const units = useUnits();
  const setUnits = useAppStore((s) => s.setUnits);
  const homeProfiles = useHomeProfiles();
  const entitlement = useEntitlement();

  return (
    <SettingsScreen
      units={units}
      onSetUnits={setUnits}
      homeProfileCount={homeProfiles.length}
      isLifetime={entitlement === 'lifetime'}
      onUnlock={() => router.push('/paywall')}
    />
  );
}
