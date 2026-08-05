import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { TimelineRow } from '@/components/ui/timeline-row';
import { ThemedText } from '@/components/themed-text';
import { MeasurementText } from '@/components/ui/measurement-text';
import { Colors, Spacing } from '@/constants/theme';
import { CHECKPOINT_KIND_LABEL, checkpointSpec, formatUpdatedDate } from '@/screens/shared/checkpoint-copy';
import { useAppStore } from '@/state/app-store';
import { useActiveProfile, useUnits } from '@/state/selectors';

export function HomeProfileScreen() {
  const profile = useActiveProfile();
  const units = useUnits();
  const setUnits = useAppStore((s) => s.setUnits);

  const checkpoints = profile?.checkpoints.slice().sort((a, b) => a.order - b.order) ?? [];
  const hasCheckpoints = checkpoints.length > 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <MeasurementText size="eyebrow" themeColor="terracotta">
            HOME PROFILE
          </MeasurementText>
          <Pressable onPress={() => setUnits(units === 'in' ? 'cm' : 'in')} hitSlop={8} style={styles.unitBadge}>
            <MeasurementText size="statusPill" themeColor="muted">
              {units === 'in' ? 'INCHES' : 'CM'}
            </MeasurementText>
          </Pressable>
        </View>

        <ThemedText type="screenTitle">{profile?.name ?? 'My Home'}</ThemedText>
        <MeasurementText size="inline" themeColor="muted">
          {hasCheckpoints
            ? `${checkpoints.length} checkpoint${checkpoints.length === 1 ? '' : 's'} saved${profile ? ` · updated ${formatUpdatedDate(profile.updatedAt)}` : ''}`
            : 'No checkpoints saved yet'}
        </MeasurementText>

        <MeasurementText size="eyebrow" themeColor="faint" style={styles.sectionEyebrow}>
          THE ROUTE, FRONT DOOR TO DESTINATION
        </MeasurementText>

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

          <Pressable onPress={() => router.push('/checkpoint/new')} style={styles.addRow}>
            <View style={styles.addRail}>
              <View style={styles.addMarker} />
            </View>
            <ThemedText type="rowTitle" themeColor="terracotta">
              Add a checkpoint
            </ThemedText>
          </Pressable>
        </View>

        <Button
          label={hasCheckpoints ? 'Check something against this route' : 'Add a checkpoint first'}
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
    backgroundColor: 'transparent',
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
  unitBadge: {
    borderWidth: 1,
    borderColor: Colors.ruleStrong,
    paddingHorizontal: Spacing.s10,
    paddingVertical: Spacing.s6,
    minHeight: 32,
    justifyContent: 'center',
  },
  sectionEyebrow: {
    marginTop: Spacing.s8,
  },
  timeline: {
    marginVertical: Spacing.s8,
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s12,
    minHeight: 44,
    paddingBottom: Spacing.s10,
  },
  addRail: {
    width: 9,
    alignItems: 'center',
  },
  addMarker: {
    width: 7,
    height: 7,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Colors.muted,
  },
});
