import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { STATUS_COLOR, STATUS_LABEL } from '@/components/ui/status-pill';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { MeasurementText } from '@/components/ui/measurement-text';
import { TimelineRow } from '@/components/ui/timeline-row';
import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';
import { evaluateRoute, worstOf, type Item } from '@/core/geometry';
import type { SavedCheckpoint } from '@/core/models/home-profile';
import { formatMeasurement, type Units } from '@/core/units/convert';
import { CONFIDENCE_LINE, mathsLine, orientationSentence, verdictSubtitle, whyCta } from '@/screens/shared/geometry-copy';

type VerdictScreenProps = {
  item: Item;
  itemName: string;
  checkpoints: SavedCheckpoint[];
  units: Units;
  showPaywallStrip: boolean;
  onChangeItem: () => void;
  onWhy: () => void;
  onPaywall: () => void;
};

export function VerdictScreen({ item, itemName, checkpoints, units, showPaywallStrip, onChangeItem, onWhy, onPaywall }: VerdictScreenProps) {
  const evaluations = evaluateRoute(item, checkpoints);
  const blocker = worstOf(evaluations);
  const blockerName = (blocker.checkpoint as SavedCheckpoint).name;
  const statusColor = Colors[STATUS_COLOR[blocker.status]];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={onChangeItem} hitSlop={8} style={styles.backLink}>
          <ThemedText type="body" themeColor="terracotta">
            ← Change item
          </ThemedText>
        </Pressable>

        <MeasurementText size="eyebrow" themeColor="faint">
          {itemName.toUpperCase()} · {formatMeasurement(item.d, units)} {units.toUpperCase()} DEEP
        </MeasurementText>

        <ThemedText type="verdictWord" style={{ color: statusColor }}>
          {STATUS_LABEL[blocker.status]}
        </ThemedText>

        <ThemedText type="body" themeColor="ink2">
          {verdictSubtitle(blockerName, item, blocker, units)}
        </ThemedText>

        <View style={[styles.confidenceChip, { borderColor: Colors.rule }]}>
          <View style={[styles.confidenceDot, { backgroundColor: statusColor }]} />
          <MeasurementText size="inline" themeColor="muted">
            {CONFIDENCE_LINE}
          </MeasurementText>
        </View>

        <View style={styles.timeline}>
          {evaluations.map((evaluation, i) => {
            const cp = evaluation.checkpoint as SavedCheckpoint;
            const color = Colors[STATUS_COLOR[evaluation.status]];
            return (
              <TimelineRow
                key={cp.id}
                title={cp.name}
                dotColor={color}
                headerRight={
                  <MeasurementText size="statusPill" themeColor={STATUS_COLOR[evaluation.status]}>
                    {STATUS_LABEL[evaluation.status]}
                  </MeasurementText>
                }
                isLast={i === evaluations.length - 1}>
                <MeasurementText size="inline" themeColor="muted">
                  {mathsLine(item, evaluation, units)}
                </MeasurementText>
                <ThemedText type="caption" themeColor="faint">
                  {orientationSentence(evaluation)}
                </ThemedText>
              </TimelineRow>
            );
          })}
        </View>

        <Button label={whyCta(blocker)} onPress={onWhy} />

        {showPaywallStrip && (
          <Pressable onPress={onPaywall}>
            <Card variant="terracottaTint" style={styles.paywallStrip}>
              <ThemedText type="caption" themeColor="terracottaDark">
                Your one free check is used. Keep the profile and check anything.
              </ThemedText>
              <MeasurementText size="large" themeColor="terracottaDark">
                $4.99
              </MeasurementText>
            </Card>
          </Pressable>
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
    gap: Spacing.s14,
    paddingBottom: Spacing.s30,
  },
  backLink: {
    minHeight: 44,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  confidenceChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s8,
    borderWidth: 1,
    borderRadius: 4,
    paddingVertical: Spacing.s8,
    paddingHorizontal: Spacing.s12,
    alignSelf: 'flex-start',
  },
  confidenceDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  timeline: {
    marginVertical: Spacing.s8,
  },
  paywallStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.s12,
  },
});
