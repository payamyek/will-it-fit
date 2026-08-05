import { router } from 'expo-router';

import { HistoryScreen } from '@/screens/history-screen';
import { useAppStore } from '@/state/app-store';
import { useHistory, useUnits } from '@/state/selectors';

export default function HistoryTabRoute() {
  const entries = useHistory();
  const units = useUnits();
  const setCurrentItem = useAppStore((s) => s.setCurrentItem);

  return (
    <HistoryScreen
      entries={entries}
      units={units}
      onSelect={(entry) => {
        setCurrentItem(entry.item, entry.itemName);
        router.push('/verdict');
      }}
    />
  );
}
