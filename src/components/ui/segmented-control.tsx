import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors, Radius, Spacing } from '@/constants/theme';

type Option<T extends string> = { value: T; label: string };

type OptionPickerProps<T extends string> = {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

/** Units toggle, tab switches — active segment inverts to ink fill. */
export function SegmentedControl<T extends string>({ options, value, onChange }: OptionPickerProps<T>) {
  return (
    <View style={styles.segmentedRow}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            style={[styles.segment, active && styles.segmentActive]}>
            <ThemedText type="rowTitle" style={{ color: active ? Colors.paper : Colors.ink }}>
              {opt.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Add-checkpoint kind picker — selected chip inverts to ink fill. */
export function ChipPicker<T extends string>({ options, value, onChange }: OptionPickerProps<T>) {
  return (
    <View style={styles.chipRow}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            style={[styles.chip, { borderColor: active ? Colors.ink : Colors.rule }, active && styles.chipActive]}>
            <ThemedText type="rowTitle" style={{ color: active ? Colors.paper : Colors.ink }}>
              {opt.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  segmentedRow: {
    flexDirection: 'row',
    borderRadius: Radius,
    borderWidth: 1,
    borderColor: Colors.rule,
    overflow: 'hidden',
  },
  segment: {
    flex: 1,
    paddingVertical: Spacing.s10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentActive: {
    backgroundColor: Colors.ink,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.s8,
  },
  chip: {
    borderWidth: 1,
    borderRadius: Radius,
    paddingVertical: Spacing.s10,
    paddingHorizontal: Spacing.s16,
    minHeight: 44,
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: Colors.ink,
  },
});
