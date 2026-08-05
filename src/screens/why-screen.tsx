import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { STATUS_COLOR } from '@/components/ui/status-pill';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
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
    { label: 'Opening', value: fmt(readout.opening), color: Colors.ink },
    { label: 'Item needs', value: fmt(readout.itemNeeds), color: Colors.ink },
    { label: blocker.clearance < 0 ? 'Short by' : 'Clearance', value: fmt(readout.shortByOrClearance), color: statusColor },
    { label: 'Verdict at this point', value: blocker.status === 'WONT_FIT' ? "WON'T FIT" : blocker.status, color: statusColor },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={onBack} hitSlop={8} style={styles.backLink}>
          <ThemedText type="body" themeColor="terracotta">
            ← Back to verdict
          </ThemedText>
        </Pressable>

        <MeasurementText size="eyebrow" themeColor={statusColorKey}>
          {blockerHeading(blocker)}
        </MeasurementText>
        <ThemedText type="sectionHeading">{blockerName}</ThemedText>

        <Card variant="panelAlt" style={styles.readoutCard}>
          {rows.map((row) => (
            <View key={row.label} style={styles.readoutRow}>
              <ThemedText type="caption" themeColor="muted">
                {row.label}
              </ThemedText>
              <MeasurementText size="large" style={{ color: row.color }}>
                {row.value}
              </MeasurementText>
            </View>
          ))}
        </Card>

        <ThemedText type="caption" themeColor="faint">
          {toleranceNote(blocker)}
        </ThemedText>

        <View style={styles.workarounds}>
          {workaroundsFor(blockerName, blocker, item, units).map((w) => (
            <View key={w.n} style={styles.workaroundRow}>
              <MeasurementText size="large" themeColor="terracotta">
                {w.n}
              </MeasurementText>
              <View style={styles.workaroundText}>
                <ThemedText type="rowTitle">{w.title}</ThemedText>
                <ThemedText type="body" themeColor="ink2">
                  {w.body}
                </ThemedText>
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
    backgroundColor: Colors.paper,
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
  readoutCard: {
    gap: Spacing.s12,
  },
  readoutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  workarounds: {
    gap: Spacing.s16,
  },
  workaroundRow: {
    flexDirection: 'row',
    gap: Spacing.s14,
  },
  workaroundText: {
    flex: 1,
    gap: Spacing.s4,
  },
  disclaimer: {
    marginTop: Spacing.s8,
  },
});
