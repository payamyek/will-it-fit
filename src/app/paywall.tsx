import { router } from 'expo-router';

import { PaywallScreen } from '@/screens/paywall-screen';
import { useAppStore } from '@/state/app-store';

export default function PaywallRoute() {
  const unlockLifetime = useAppStore((s) => s.unlockLifetime);

  return (
    <PaywallScreen
      onUnlock={() => {
        unlockLifetime();
        router.back();
      }}
    />
  );
}
