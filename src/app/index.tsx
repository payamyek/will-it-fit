import { Redirect } from 'expo-router';

import { useHasOnboarded } from '@/state/selectors';

export default function Index() {
  const hasOnboarded = useHasOnboarded();

  return <Redirect href={hasOnboarded ? '/(tabs)' : '/onboarding'} />;
}
