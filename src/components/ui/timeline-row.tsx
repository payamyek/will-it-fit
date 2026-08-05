import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { MeasurementText } from '@/components/ui/measurement-text';
import { Colors, Spacing } from '@/constants/theme';

type TimelineRowProps = {
  title: string;
  /** @default Colors.ink */
  dotColor?: string;
  kindLabel?: string;
  /** Overrides `kindLabel` with a custom element — e.g. a colored status word on the Verdict screen. */
  headerRight?: ReactNode;
  spec?: string;
  note?: string;
  /** Omits the connector below the dot for the last row in a list. */
  isLast?: boolean;
  children?: ReactNode;
};

/** A single stop on the route: hollow dot + connector, name, kind/spec/note. */
export function TimelineRow({ title, dotColor = Colors.ink, kindLabel, headerRight, spec, note, isLast, children }: TimelineRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.rail}>
        <View style={[styles.dot, { borderColor: dotColor }]} />
        {!isLast && <View style={styles.connector} />}
      </View>
      <View style={styles.content}>
        <View style={styles.headerLine}>
          <ThemedText type="rowTitle">{title}</ThemedText>
          {headerRight ??
            (kindLabel ? (
              <MeasurementText size="inline" themeColor="faint">
                {kindLabel}
              </MeasurementText>
            ) : null)}
        </View>
        {spec ? (
          <MeasurementText size="inline" themeColor="terracotta">
            {spec}
          </MeasurementText>
        ) : null}
        {note ? (
          <ThemedText type="caption" themeColor="faint">
            {note}
          </ThemedText>
        ) : null}
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: Spacing.s12,
  },
  rail: {
    width: 9,
    alignItems: 'center',
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    borderWidth: 1,
    backgroundColor: Colors.paper,
  },
  connector: {
    flex: 1,
    width: 1,
    backgroundColor: Colors.rule,
    marginTop: 2,
  },
  content: {
    flex: 1,
    paddingBottom: Spacing.s16,
    gap: Spacing.s4,
  },
  headerLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
