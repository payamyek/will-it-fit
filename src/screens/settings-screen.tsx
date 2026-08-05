import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card } from '@/components/ui/card';
import { MeasurementText } from '@/components/ui/measurement-text';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';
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
    { label: 'Retailers we can read', value: '5' },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <ThemedText type="screenTitle">Settings</ThemedText>

        <SegmentedControl
          options={[
            { value: 'in', label: 'Inches' },
            { value: 'cm', label: 'Centimetres' },
          ]}
          value={units}
          onChange={onSetUnits}
        />
        <ThemedText type="caption" themeColor="faint">
          Everything you have already saved converts. Nothing is re-entered.
        </ThemedText>

        <Card style={styles.infoCard}>
          {rows.map((row, i) => (
            <View key={row.label} style={[styles.infoRow, i > 0 && styles.infoRowBorder]}>
              <ThemedText type="body" themeColor="ink2">
                {row.label}
              </ThemedText>
              <MeasurementText size="inline" themeColor="muted">
                {row.value}
              </MeasurementText>
            </View>
          ))}
        </Card>

        {!isLifetime && (
          <Pressable onPress={onUnlock}>
            <Card variant="terracottaTint" style={styles.upsellCard}>
              <ThemedText type="rowTitle" themeColor="terracottaDark">
                Unlock lifetime — $4.99
              </ThemedText>
              <ThemedText type="caption" themeColor="ink2">
                Unlimited checks, saved home profile, every workaround. One payment, no subscription.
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
    backgroundColor: Colors.paper,
  },
  content: {
    padding: Spacing.s24,
    gap: Spacing.s16,
    paddingBottom: Spacing.s30,
  },
  infoCard: {
    gap: 0,
    padding: 0,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.s16,
    paddingVertical: Spacing.s14,
    minHeight: 44,
  },
  infoRowBorder: {
    borderTopWidth: 1,
    borderTopColor: Colors.ruleFaint,
  },
  upsellCard: {
    gap: Spacing.s6,
  },
  footer: {
    gap: Spacing.s6,
    marginTop: Spacing.s12,
  },
});
