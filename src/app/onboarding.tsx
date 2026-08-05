import { router } from 'expo-router';

import { OnboardingScreen } from '@/screens/onboarding-screen';
import { useAppStore } from '@/state/app-store';

export default function OnboardingRoute() {
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);

  return (
    <OnboardingScreen
      onFinish={() => {
        completeOnboarding();
        router.replace('/(tabs)');
      }}
    />
  );
}
