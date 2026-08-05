import { Pressable, StyleSheet, View } from 'react-native';

import { MeasurementText } from '@/components/ui/measurement-text';
import { STATUS_COLOR, STATUS_LABEL } from '@/components/ui/status-pill';
import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';
import type { CheckpointEvaluation } from '@/core/geometry';
import type { SavedCheckpoint } from '@/core/models/home-profile';
import { formatSignedMeasurement, type Units } from '@/core/units/convert';
import { checkpointSpec, openingWidth } from '@/screens/shared/checkpoint-copy';

const GUTTER_WIDTH = 100;
/** TOKENS.md — route gutter segments, 2.0 px/in. */
const SCALE = 2.0;

type RouteRibbonProps = {
  evaluations: CheckpointEvaluation<SavedCheckpoint>[];
  units: Units;
  onSelect: (index: number) => void;
};

/** The route drawn to scale — a fixed left gutter of scaled segments with a text column alongside, replacing a plain checkpoint list. */
export function RouteRibbon({ evaluations, units, onSelect }: RouteRibbonProps) {
  return (
    <View>
      {evaluations.map((evaluation, i) => {
        const cp = evaluation.checkpoint;
        const color = Colors[STATUS_COLOR[evaluation.status]];
        const blocked = evaluation.clearance < 0;
        const px = Math.round(openingWidth(cp) * SCALE);

        return (
          <Pressable key={cp.id} onPress={() => onSelect(i)} style={styles.row}>
            <View style={styles.gutter}>
              <View
                style={[
                  styles.segment,
                  {
                    width: px,
                    borderColor: color,
                    backgroundColor: blocked ? 'rgba(240,96,74,.10)' : Colors.surface,
                  },
                ]}
              />
            </View>
            <View style={styles.text}>
              <ThemedText type="rowTitle">{cp.name}</ThemedText>
              <MeasurementText size="inline" themeColor="muted">
                {checkpointSpec(cp, units)}
              </MeasurementText>
            </View>
            <View style={styles.deltaColumn}>
              <MeasurementText size="large" style={{ color }}>
                {formatSignedMeasurement(evaluation.clearance, units)}
              </MeasurementText>
              <MeasurementText size="statusPill" themeColor="faint">
                {STATUS_LABEL[evaluation.status]}
              </MeasurementText>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: Spacing.s18,
    alignItems: 'stretch',
    minHeight: 44,
  },
  gutter: {
    width: GUTTER_WIDTH,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segment: {
    // RN's box model is already border-box (width includes border width).
    borderLeftWidth: 2,
    borderRightWidth: 2,
    minHeight: 44,
  },
  text: {
    flex: 1,
    paddingVertical: Spacing.s14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.rule,
    gap: Spacing.s6,
    justifyContent: 'center',
  },
  deltaColumn: {
    paddingVertical: Spacing.s14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.rule,
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: Spacing.s6,
  },
});
