import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { TimelineRow } from '@/components/ui/timeline-row';
import { ThemedText } from '@/components/themed-text';
import { MeasurementText } from '@/components/ui/measurement-text';
import { Colors, Spacing } from '@/constants/theme';
import { CHECKPOINT_KIND_LABEL, checkpointSpec, formatUpdatedDate } from '@/screens/shared/checkpoint-copy';
import { useActiveProfile, useUnits } from '@/state/selectors';

export function HomeProfileScreen() {
  const profile = useActiveProfile();
  const units = useUnits();

  const checkpoints = profile?.checkpoints.slice().sort((a, b) => a.order - b.order) ?? [];
  const hasCheckpoints = checkpoints.length > 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <MeasurementText size="eyebrow" themeColor="terracotta">
            HOME PROFILE
          </MeasurementText>
        </View>

        <ThemedText type="screenTitle">{profile?.name ?? 'My Home'}</ThemedText>
        <ThemedText type="caption" themeColor="muted">
          {hasCheckpoints
            ? `${checkpoints.length} checkpoint${checkpoints.length === 1 ? '' : 's'} saved${profile ? ` · updated ${formatUpdatedDate(profile.updatedAt)}` : ''}`
            : 'No checkpoints saved yet'}
        </ThemedText>

        <Card variant="panelAlt" style={styles.note}>
          <ThemedText type="caption" themeColor="ink2">
            Saved to this device. You will not have to measure this route again to check the next item.
          </ThemedText>
        </Card>

        <View style={styles.timeline}>
          {checkpoints.map((cp, i) => (
            <Pressable key={cp.id} onPress={() => router.push(`/checkpoint/${cp.id}`)}>
              <TimelineRow
                title={cp.name}
                kindLabel={CHECKPOINT_KIND_LABEL[cp.kind]}
                spec={checkpointSpec(cp, units)}
                note={cp.note}
                isLast={false}
              />
            </Pressable>
          ))}

          <Pressable onPress={() => router.push('/checkpoint/new')}>
            <TimelineRow title="Add a checkpoint" dotColor={Colors.faint} isLast />
          </Pressable>
        </View>

        <Button
          label={hasCheckpoints ? 'Check an item' : 'Add a checkpoint first'}
          disabled={!hasCheckpoints}
          onPress={() => router.push('/item/add')}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  content: {
    padding: Spacing.s24,
    gap: Spacing.s16,
    paddingBottom: Spacing.s30,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  note: {
    marginVertical: Spacing.s4,
  },
  timeline: {
    marginVertical: Spacing.s8,
  },
});
