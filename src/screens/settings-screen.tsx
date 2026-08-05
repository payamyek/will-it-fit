import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card } from '@/components/ui/card';
import { MeasurementText } from '@/components/ui/measurement-text';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';
import { RETAILERS } from '@/core/extraction/retailers';
import { TIGHT } from '@/core/geometry';
import { formatMeasurement, type Units } from '@/core/units/convert';
import { DISCLAIMER } from '@/screens/shared/geometry-copy';

type SettingsScreenProps = {
  units: Units;
  onSetUnits: (units: Units) => void;
  homeProfileCount: number;
  isLifetime: boolean;
  onUnlock: () => void;
};

export function SettingsScreen({ units, onSetUnits, homeProfileCount, isLifetime, onUnlock }: SettingsScreenProps) {
  const rows = [
    { label: 'Home profiles', value: `${homeProfileCount} saved` },
    { label: 'Measurement tolerance', value: '±0.6 in' },
    { label: 'Warn below', value: formatMeasurement(TIGHT, 'in') },
    { label: 'Retailers we can read', value: String(RETAILERS.length) },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <MeasurementText size="eyebrow" themeColor="terracotta">
          SETTINGS
        </MeasurementText>
        <ThemedText type="screenTitle">How we measure</ThemedText>

        <MeasurementText size="eyebrow" themeColor="faint" style={styles.sectionEyebrow}>
          UNITS
        </MeasurementText>
        <SegmentedControl
          options={[
            { value: 'in', label: 'Inches' },
            { value: 'cm', label: 'Centimetres' },
          ]}
          value={units}
          onChange={onSetUnits}
        />

        <MeasurementText size="eyebrow" themeColor="faint" style={styles.sectionEyebrow}>
          TOLERANCES
        </MeasurementText>
        <View style={styles.infoRows}>
          {rows.map((row) => (
            <View key={row.label} style={styles.infoRow}>
              <ThemedText type="body" themeColor="ivory">
                {row.label}
              </ThemedText>
              <MeasurementText size="inline" themeColor="muted">
                {row.value}
              </MeasurementText>
            </View>
          ))}
        </View>

        {!isLifetime && (
          <Pressable onPress={onUnlock}>
            <Card variant="terracottaTint" style={styles.upsellCard}>
              <View style={styles.upsellHeader}>
                <ThemedText type="rowTitle">Unlimited checks, forever</ThemedText>
                <MeasurementText size="large" themeColor="terracotta" style={{ fontSize: 14 }}>
                  $4.99
                </MeasurementText>
              </View>
              <ThemedText type="caption" themeColor="muted">
                One payment. Saved profiles, every workaround, no subscription.
              </ThemedText>
            </Card>
          </Pressable>
        )}

        <View style={styles.footer}>
          <ThemedText type="caption" themeColor="faint">
            Will It Fit · v1.0.0
          </ThemedText>
          <ThemedText type="caption" themeColor="faint">
            {DISCLAIMER}
          </ThemedText>
        </View>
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
    gap: Spacing.s12,
    paddingBottom: Spacing.s30,
  },
  sectionEyebrow: {
    marginTop: Spacing.s14,
  },
  infoRows: {
    borderTopWidth: 1,
    borderTopColor: Colors.ruleStrong,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.s14,
    minHeight: 44,
    borderBottomWidth: 1,
    borderBottomColor: Colors.rule,
  },
  upsellCard: {
    gap: Spacing.s7,
    marginTop: Spacing.s14,
  },
  upsellHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: Spacing.s10,
  },
  footer: {
    gap: Spacing.s6,
    marginTop: Spacing.s16,
  },
});
