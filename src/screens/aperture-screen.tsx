import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { CornerDiagram } from '@/components/ui/corner-diagram';
import { DoorwayDiagram } from '@/components/ui/doorway-diagram';
import { ElevatorDiagram } from '@/components/ui/elevator-diagram';
import { MeasurementText } from '@/components/ui/measurement-text';
import { TiltDial } from '@/components/ui/tilt-dial';
import { Colors, Spacing } from '@/constants/theme';
import { presented, TIGHT, type CheckpointEvaluation, type Item } from '@/core/geometry';
import type { SavedCheckpoint } from '@/core/models/home-profile';
import { formatMeasurement, type Units } from '@/core/units/convert';
import { checkpointSpec } from '@/screens/shared/checkpoint-copy';
import { apertureNote, blockerReadout } from '@/screens/shared/geometry-copy';

type ApertureScreenProps = {
  item: Item;
  evaluation: CheckpointEvaluation<SavedCheckpoint>;
  index: number;
  total: number;
  units: Units;
  onBack: () => void;
  onToggleUnits: () => void;
};

const ANGLE_PRESETS = [
  { label: 'Flat 0°', value: 0 },
  { label: 'Tilt 45°', value: 45 },
  { label: 'On end 90°', value: 90 },
];

export function ApertureScreen({ item, evaluation, index, total, units, onBack, onToggleUnits }: ApertureScreenProps) {
  const cp = evaluation.checkpoint;
  const bestAngle = item.h <= item.d ? 90 : 0;
  const [angle, setAngle] = useState(bestAngle);
  const fmt = (v: number) => formatMeasurement(v, units);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <Pressable onPress={onBack} hitSlop={8} style={styles.backLink}>
            <ThemedText type="body" themeColor="terracotta">
              ← Verdict
            </ThemedText>
          </Pressable>
          <Pressable onPress={onToggleUnits} hitSlop={8} style={styles.unitBadge}>
            <MeasurementText size="statusPill" themeColor="muted">
              {units === 'in' ? 'INCHES' : 'CM'}
            </MeasurementText>
          </Pressable>
        </View>

        <MeasurementText size="eyebrow" themeColor="faint">
          CHECKPOINT {index + 1} OF {total}
        </MeasurementText>
        <ThemedText type="sectionHeading">{cp.name}</ThemedText>
        <MeasurementText size="inline" themeColor="muted">
          {checkpointSpec(cp, units)}
        </MeasurementText>

        {cp.kind === 'door' ? (
          <DoorAperture item={item} evaluation={evaluation} units={units} angle={angle} onAngleChange={setAngle} bestAngle={bestAngle} />
        ) : cp.kind === 'car' ? (
          <View style={styles.section}>
            <ElevatorDiagram
              carWidthIn={cp.w}
              carDepthIn={cp.dp}
              itemLengthIn={item.l}
              itemDepthIn={item.d}
              caption="PLAN VIEW · CAR FLOOR AND ITEM LAID FLAT"
            />
            <Readout item={item} evaluation={evaluation} units={units} fmt={fmt} />
            <ThemedText type="body" themeColor="muted">
              {apertureNote(item, evaluation, units)}
            </ThemedText>
          </View>
        ) : (
          <View style={styles.section}>
            <CornerDiagram
              w1In={cp.w1}
              w2In={cp.w2}
              itemLengthIn={item.l}
              itemDepthIn={item.d}
              units={units}
              caption="PLAN VIEW · PIVOT THROUGH THE TURN"
            />
            <Readout item={item} evaluation={evaluation} units={units} fmt={fmt} />
            <ThemedText type="body" themeColor="muted">
              {apertureNote(item, evaluation, units)}
            </ThemedText>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Readout({
  item,
  evaluation,
  fmt,
}: {
  item: Item;
  evaluation: CheckpointEvaluation<SavedCheckpoint>;
  units: Units;
  fmt: (v: number) => string;
}) {
  const readout = blockerReadout(item, evaluation);
  const statusColor = evaluation.status === 'FITS' ? Colors.fits : evaluation.status === 'TIGHT' ? Colors.tight : Colors.wontFit;
  const cp = evaluation.checkpoint;
  const openLabel = cp.kind === 'car' ? 'Car ceiling' : 'Narrow corridor';
  const needLabel = cp.kind === 'car' ? 'Item upright' : 'Item presents';

  const rows = [
    { label: openLabel, value: fmt(readout.opening), color: Colors.ivory },
    { label: needLabel, value: fmt(readout.itemNeeds), color: Colors.ivory },
    { label: evaluation.clearance < 0 ? 'Short by' : 'Clearance', value: fmt(readout.shortByOrClearance), color: statusColor },
    { label: 'Verdict here', value: evaluation.status === 'WONT_FIT' ? "WON'T FIT" : evaluation.status, color: statusColor },
  ];

  return (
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
  );
}

function DoorAperture({
  item,
  evaluation,
  units,
  angle,
  onAngleChange,
  bestAngle,
}: {
  item: Item;
  evaluation: CheckpointEvaluation<SavedCheckpoint>;
  units: Units;
  angle: number;
  onAngleChange: (angle: number) => void;
  bestAngle: number;
}) {
  const cp = evaluation.checkpoint;
  if (cp.kind !== 'door') return null;

  const fmt = (v: number) => formatMeasurement(v, units);
  const needV = presented(item, angle);
  const openV = cp.w;
  const overflow = needV > openV;
  const jambColor = overflow ? Colors.wontFit : needV > openV - TIGHT ? Colors.tight : Colors.fits;
  const noAngleClears = evaluation.clearance < 0;
  const hint = noAngleClears ? 'NO ANGLE CLEARS THIS OPENING' : `BEST ANGLE ${bestAngle}°`;
  const caption = overflow
    ? `CROSS-SECTION OVERRUNS THE JAMBS BY ${fmt(needV - openV).toUpperCase()}`
    : `CROSS-SECTION CLEARS BY ${fmt(openV - needV).toUpperCase()}`;

  return (
    <View style={styles.section}>
      <DoorwayDiagram
        itemD={item.d}
        itemH={item.h}
        openingWidthIn={cp.w}
        angleDeg={angle}
        presentedIn={needV}
        jambColor={jambColor}
        caption={caption}
      />

      <View style={styles.readoutHeader}>
        <View>
          <MeasurementText size="eyebrow" themeColor="faint">
            TILT
          </MeasurementText>
          <ThemedText type="dialReadout" style={{ color: Colors.ivory }}>
            {angle}°
          </ThemedText>
        </View>
        <View style={styles.presentsColumn}>
          <MeasurementText size="eyebrow" themeColor="faint">
            PRESENTS
          </MeasurementText>
          <MeasurementText size="large" style={{ color: jambColor, fontSize: 26 }}>
            {fmt(needV)}
          </MeasurementText>
          <MeasurementText size="inline" themeColor="muted">
            into {fmt(openV)}
          </MeasurementText>
        </View>
      </View>

      <TiltDial angleDeg={angle} onChange={onAngleChange} hint={hint} />

      <View style={styles.presetRow}>
        {ANGLE_PRESETS.map((preset) => {
          const active = angle === preset.value;
          return (
            <Pressable
              key={preset.value}
              onPress={() => onAngleChange(preset.value)}
              style={[styles.presetChip, { borderColor: active ? Colors.ivory : Colors.ruleStrong, backgroundColor: active ? Colors.ivory : 'transparent' }]}>
              <ThemedText type="rowTitle" style={{ color: active ? Colors.ground : Colors.ivory }}>
                {preset.label}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.noteRule}>
        <ThemedText type="body" themeColor="muted">
          {apertureNote(item, evaluation, units)}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  content: {
    padding: Spacing.s24,
    gap: Spacing.s6,
    paddingBottom: Spacing.s30,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s14,
  },
  backLink: {
    minHeight: 44,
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
  section: {
    marginTop: Spacing.s14,
    gap: Spacing.s16,
  },
  readoutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  presentsColumn: {
    alignItems: 'flex-end',
    gap: Spacing.s5,
  },
  presetRow: {
    flexDirection: 'row',
    gap: Spacing.s8,
  },
  presetChip: {
    flex: 1,
    borderWidth: 1,
    paddingVertical: Spacing.s12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  noteRule: {
    borderTopWidth: 1,
    borderTopColor: Colors.ruleStrong,
    paddingTop: Spacing.s16,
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
});
