import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors, Radius, Spacing } from '@/constants/theme';

type Option<T extends string> = { value: T; label: string };

type OptionPickerProps<T extends string> = {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

type ChipOption<T extends string> = Option<T> & { disabled?: boolean };

type ChipPickerProps<T extends string> = {
  options: ChipOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

/** Units toggle, tab switches — active segment inverts to ivory fill. */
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
            <ThemedText type="rowTitle" style={{ color: active ? Colors.ground : Colors.ivory }}>
              {opt.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Add-checkpoint kind picker — selected chip inverts to ivory fill; a chip may be disabled ("coming soon"). */
export function ChipPicker<T extends string>({ options, value, onChange }: ChipPickerProps<T>) {
  return (
    <View style={styles.chipRow}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => !opt.disabled && onChange(opt.value)}
            disabled={opt.disabled}
            accessibilityState={{ disabled: opt.disabled, selected: active }}
            style={[styles.chip, { borderColor: active ? Colors.ivory : Colors.ruleStrong }, active && styles.chipActive]}>
            <ThemedText type="rowTitle" style={{ color: active ? Colors.ground : opt.disabled ? Colors.faint : Colors.ivory }}>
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
    borderColor: Colors.ruleStrong,
    overflow: 'hidden',
  },
  segment: {
    flex: 1,
    paddingVertical: Spacing.s10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentActive: {
    backgroundColor: Colors.ivory,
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
    backgroundColor: Colors.ivory,
  },
});
