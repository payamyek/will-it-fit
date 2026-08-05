import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MeasurementText } from '@/components/ui/measurement-text';
import { RouteRibbon } from '@/components/ui/route-ribbon';
import { STATUS_COLOR, STATUS_LABEL } from '@/components/ui/status-pill';
import { Button } from '@/components/ui/button';
import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';
import { evaluateRoute, worstOf, type Item } from '@/core/geometry';
import type { SavedCheckpoint } from '@/core/models/home-profile';
import { formatMeasurement, type Units } from '@/core/units/convert';
import { CONFIDENCE_LINE, verdictSubtitle, whyCta } from '@/screens/shared/geometry-copy';

type VerdictScreenProps = {
  item: Item;
  itemName: string;
  profileName: string;
  checkpoints: SavedCheckpoint[];
  units: Units;
  showPaywallStrip: boolean;
  onToggleUnits: () => void;
  onSelectCheckpoint: (index: number) => void;
  onWhy: () => void;
  onPaywall: () => void;
  onHome: () => void;
};

export function VerdictScreen({
  item,
  itemName,
  profileName,
  checkpoints,
  units,
  showPaywallStrip,
  onToggleUnits,
  onSelectCheckpoint,
  onWhy,
  onPaywall,
  onHome,
}: VerdictScreenProps) {
  const evaluations = evaluateRoute(item, checkpoints);
  const blocker = worstOf(evaluations);
  const blockerName = (blocker.checkpoint as SavedCheckpoint).name;
  const statusColor = Colors[STATUS_COLOR[blocker.status]];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          {/*
            The design of record has no back affordance here (its state
            machine has no "stuck" to escape), but a real navigation stack
            does — every other screen in this app has an explicit way out,
            and Verdict was the one dead end. The profile-name eyebrow, which
            looked tappable but wasn't, now doubles as that link.
          */}
          <Pressable onPress={onHome} hitSlop={8} style={styles.homeLink}>
            <MeasurementText size="eyebrow" themeColor="terracotta">
              ← {profileName.toUpperCase()}
            </MeasurementText>
          </Pressable>
          <Pressable onPress={onToggleUnits} hitSlop={8} style={styles.unitBadge}>
            <MeasurementText size="statusPill" themeColor="muted">
              {units === 'in' ? 'INCHES' : 'CM'}
            </MeasurementText>
          </Pressable>
        </View>

        <ThemedText type="screenTitle">{itemName}</ThemedText>
        <MeasurementText size="inline" themeColor="muted">
          {formatMeasurement(item.l, units)} long · {formatMeasurement(item.d, units)} deep · {formatMeasurement(item.h, units)} tall
        </MeasurementText>

        <View style={styles.verdictRow}>
          <ThemedText type="verdictWord" style={{ color: statusColor }}>
            {STATUS_LABEL[blocker.status]}
          </ThemedText>
          <MeasurementText size="large" style={{ color: statusColor, fontSize: 15 }}>
            {blocker.clearance >= 0 ? '+' : '−'}
            {formatMeasurement(Math.abs(blocker.clearance), units)}
          </MeasurementText>
        </View>

        <ThemedText type="body" themeColor="muted">
          {verdictSubtitle(blockerName, item, blocker, units)}
        </ThemedText>

        <MeasurementText size="inline" themeColor="faint">
          {CONFIDENCE_LINE}
        </MeasurementText>

        <MeasurementText size="eyebrow" themeColor="faint" style={styles.ribbonEyebrow}>
          DRAWN TO SCALE · TAP A CHECKPOINT
        </MeasurementText>

        <RouteRibbon evaluations={evaluations} units={units} onSelect={onSelectCheckpoint} />

        <ThemedText type="caption" themeColor="faint" style={styles.ribbonCaption}>
          Left column is the route drawn to scale, narrowest last.
        </ThemedText>

        <Button label={whyCta(blocker)} onPress={onWhy} />

        {showPaywallStrip && (
          <Pressable onPress={onPaywall} style={styles.paywallStrip}>
            <ThemedText type="caption" themeColor="muted" style={styles.paywallText}>
              Your free check is used. Keep this profile and check anything.
            </ThemedText>
            <MeasurementText size="statusPill" themeColor="terracotta" style={{ fontSize: 13, letterSpacing: 0, textTransform: 'none' }}>
              $4.99
            </MeasurementText>
          </Pressable>
        )}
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
    gap: Spacing.s10,
    paddingBottom: Spacing.s30,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  homeLink: {
    minHeight: 32,
    justifyContent: 'center',
  },
  unitBadge: {
    borderWidth: 1,
    borderColor: Colors.ruleStrong,
    paddingHorizontal: Spacing.s10,
    paddingVertical: Spacing.s6,
    minHeight: 32,
    justifyContent: 'center',
  },
  verdictRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.s10,
    borderTopWidth: 1,
    borderTopColor: Colors.ruleStrong,
    paddingTop: Spacing.s16,
    marginTop: Spacing.s6,
  },
  ribbonEyebrow: {
    marginTop: Spacing.s14,
    marginBottom: Spacing.s4,
  },
  ribbonCaption: {
    marginTop: Spacing.s4,
    marginBottom: Spacing.s10,
  },
  paywallStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.s12,
    borderWidth: 1,
    borderColor: Colors.ruleStrong,
    padding: Spacing.s16,
    marginTop: Spacing.s8,
  },
  paywallText: {
    flex: 1,
  },
});
