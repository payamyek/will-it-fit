import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { STATUS_COLOR, STATUS_LABEL } from '@/components/ui/status-pill';
import { ThemedText } from '@/components/themed-text';
import { MeasurementText } from '@/components/ui/measurement-text';
import { Colors, Spacing } from '@/constants/theme';
import type { HistoryEntry } from '@/core/models/history';
import { formatMeasurement, type Units } from '@/core/units/convert';

type HistoryScreenProps = {
  entries: HistoryEntry[];
  units: Units;
  onSelect: (entry: HistoryEntry) => void;
};

export function HistoryScreen({ entries, units, onSelect }: HistoryScreenProps) {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <ThemedText type="screenTitle">History</ThemedText>

        {entries.length === 0 ? (
          <ThemedText type="body" themeColor="muted">
            Checks you save from the Why screen show up here.
          </ThemedText>
        ) : (
          entries.map((entry) => {
            const colorKey = STATUS_COLOR[entry.status];
            const dims = `${formatMeasurement(entry.item.l, units)} × ${formatMeasurement(entry.item.d, units)} × ${formatMeasurement(entry.item.h, units)}`;
            return (
              <Pressable key={entry.id} onPress={() => onSelect(entry)} style={styles.row}>
                <View style={styles.rowText}>
                  <ThemedText type="rowTitle">{entry.itemName}</ThemedText>
                  <MeasurementText size="inline" themeColor="muted">
                    {dims} {units}
                  </MeasurementText>
                  <ThemedText type="caption" themeColor="faint">
                    {new Date(entry.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · {entry.profileName}
                  </ThemedText>
                </View>
                <View style={[styles.pill, { borderColor: Colors[colorKey] }]}>
                  <MeasurementText size="statusPill" themeColor={colorKey}>
                    {STATUS_LABEL[entry.status]}
                  </MeasurementText>
                </View>
              </Pressable>
            );
          })
        )}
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
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.ruleFaint,
    paddingVertical: Spacing.s14,
    minHeight: 44,
  },
  rowText: {
    gap: Spacing.s4,
    flex: 1,
  },
  pill: {
    borderWidth: 1,
    borderRadius: 3,
    paddingHorizontal: Spacing.s8,
    paddingVertical: Spacing.s4,
  },
});
