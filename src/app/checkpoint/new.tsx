import { router } from 'expo-router';

import { AddCheckpointScreen } from '@/screens/add-checkpoint-screen';

export default function NewCheckpointRoute() {
  return <AddCheckpointScreen onDone={() => router.back()} onBack={() => router.back()} />;
}
