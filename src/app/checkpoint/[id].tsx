import { router, useLocalSearchParams } from 'expo-router';

import { AddCheckpointScreen } from '@/screens/add-checkpoint-screen';
import { useActiveProfile } from '@/state/selectors';

export default function EditCheckpointRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const activeProfile = useActiveProfile();
  const editingCheckpoint = activeProfile?.checkpoints.find((c) => c.id === id);

  return <AddCheckpointScreen editingCheckpoint={editingCheckpoint} onDone={() => router.back()} onBack={() => router.back()} />;
}
