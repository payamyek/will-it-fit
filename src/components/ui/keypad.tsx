import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { KEYPAD_KEYS, type KeypadKey } from '@/core/units/keypad-input';

type KeypadProps = {
  onPress: (key: KeypadKey) => void;
};

/** Custom 3-column numeric keypad — never the OS keyboard. */
export function Keypad({ onPress }: KeypadProps) {
  return (
    <View style={styles.grid}>
      {KEYPAD_KEYS.map((key) => (
        <Pressable
          key={key}
          onPress={() => onPress(key)}
          hitSlop={8}
          style={({ pressed }) => [styles.key, pressed && styles.keyPressed]}>
          <ThemedText type="sectionHeading">{key}</ThemedText>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  key: {
    width: '31%',
    flexGrow: 1,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.rule,
  },
  keyPressed: {
    backgroundColor: Colors.surface,
  },
});
