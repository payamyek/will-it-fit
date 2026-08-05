import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { STATUS_COLOR } from '@/components/ui/status-pill';
import { Button } from '@/components/ui/button';
import { MeasurementText } from '@/components/ui/measurement-text';
import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';
import { evaluateRoute, worstOf, type Item } from '@/core/geometry';
import type { SavedCheckpoint } from '@/core/models/home-profile';
import { formatMeasurement, type Units } from '@/core/units/convert';
import { blockerHeading, blockerReadout, DISCLAIMER, toleranceNote } from '@/screens/shared/geometry-copy';
import { workaroundsFor } from '@/screens/shared/workarounds';

type WhyScreenProps = {
  item: Item;
  checkpoints: SavedCheckpoint[];
  units: Units;
  onBack: () => void;
  onSave: () => void;
  saved: boolean;
};

export function WhyScreen({ item, checkpoints, units, onBack, onSave, saved }: WhyScreenProps) {
  const evaluations = evaluateRoute(item, checkpoints);
  const blocker = worstOf(evaluations);
  const blockerName = (blocker.checkpoint as SavedCheckpoint).name;
  const statusColorKey = STATUS_COLOR[blocker.status];
  const statusColor = Colors[statusColorKey];
  const readout = blockerReadout(item, blocker);
  const fmt = (v: number) => formatMeasurement(v, units);

  const rows = [
    { label: 'Opening', value: fmt(readout.opening), color: Colors.ivory },
    { label: 'Item needs', value: fmt(readout.itemNeeds), color: Colors.ivory },
    { label: blocker.clearance < 0 ? 'Short by' : 'Clearance', value: fmt(readout.shortByOrClearance), color: statusColor },
    { label: 'Verdict at this point', value: blocker.status === 'WONT_FIT' ? "WON'T FIT" : blocker.status, color: statusColor },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={onBack} hitSlop={8} style={styles.backLink}>
          <ThemedText type="body" themeColor="terracotta">
            ← Verdict
          </ThemedText>
        </Pressable>

        <MeasurementText size="eyebrow" themeColor={statusColorKey}>
          {blockerHeading(blocker)}
        </MeasurementText>
        <ThemedText type="sectionHeading">{blockerName}</ThemedText>

        <View style={styles.readout}>
          {rows.map((row) => (
            <View key={row.label} style={styles.readoutRow}>
              <ThemedText type="body" themeColor="muted">
                {row.label}
              </ThemedText>
              <MeasurementText size="large" style={{ color: row.color }}>
                {row.value}
              </MeasurementText>
            </View>
          ))}
        </View>

        <ThemedText type="caption" themeColor="faint">
          {toleranceNote(blocker)}
        </ThemedText>

        <MeasurementText size="eyebrow" themeColor="faint">
          WHAT YOU CAN DO
        </MeasurementText>

        <View style={styles.workarounds}>
          {workaroundsFor(blockerName, blocker, item, units).map((w) => (
            <View key={w.n} style={styles.workaroundRow}>
              <MeasurementText size="eyebrow" themeColor="terracotta">
                {w.n}
              </MeasurementText>
              <View style={styles.workaroundText}>
                <ThemedText type="rowTitle">{w.title}</ThemedText>
                <ThemedText type="body" themeColor="muted">
                  {w.body}
                </ThemedText>
                <MeasurementText size="eyebrow" themeColor={w.gainColor}>
                  {w.gain}
                </MeasurementText>
              </View>
            </View>
          ))}
        </View>

        <Button label={saved ? 'Saved to history' : 'Save this check'} variant="outline" onPress={onSave} disabled={saved} />

        <ThemedText type="caption" themeColor="faint" style={styles.disclaimer}>
          {DISCLAIMER}
        </ThemedText>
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
  backLink: {
    minHeight: 44,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  readout: {
    borderTopWidth: 1,
    borderTopColor: Colors.ruleStrong,
  },
  readoutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.s12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.rule,
  },
  workarounds: {
    gap: Spacing.s18,
  },
  workaroundRow: {
    flexDirection: 'row',
    gap: Spacing.s14,
  },
  workaroundText: {
    flex: 1,
    gap: Spacing.s6,
  },
  disclaimer: {
    marginTop: Spacing.s8,
  },
});
