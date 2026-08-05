import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { MeasurementText } from '@/components/ui/measurement-text';

type NumericFieldProps = {
  label: string;
  value: string;
  unit?: string;
  focused: boolean;
  onPress: () => void;
};

/** Focused field gets a terracotta border; value colour shifts from placeholder to ink once entered. */
export function NumericField({ label, value, unit, focused, onPress }: NumericFieldProps) {
  const hasValue = value.length > 0;

  return (
    <Pressable onPress={onPress} style={[styles.field, focused && styles.focused]}>
      <ThemedText type="eyebrow" themeColor="faint">
        {label}
      </ThemedText>
      <View style={styles.valueRow}>
        <MeasurementText size="large" themeColor={hasValue ? 'ivory' : 'faint'}>
          {hasValue ? value : '—'}
        </MeasurementText>
        {hasValue && unit ? (
          <MeasurementText size="inline" themeColor="muted" style={styles.unit}>
            {unit}
          </MeasurementText>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: {
    borderWidth: 1,
    borderColor: Colors.rule,
    borderRadius: Radius,
    backgroundColor: Colors.surface,
    padding: Spacing.s12,
    minHeight: 44,
    justifyContent: 'center',
    gap: Spacing.s4,
  },
  focused: {
    borderColor: Colors.terracotta,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.s4,
  },
  unit: {
    marginLeft: 2,
  },
});
