import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors, Radius } from '@/constants/theme';

type ButtonVariant = 'primary' | 'outline';

type ButtonProps = {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  /** @default 'primary' */
  variant?: ButtonVariant;
};

/** Disabled CTAs must say what's missing via `label` — never a generic greyed-out state. */
export function Button({ label, onPress, disabled = false, variant = 'primary' }: ButtonProps) {
  const isPrimary = variant === 'primary';
  const backgroundColor = isPrimary ? (disabled ? Colors.disabledFill : Colors.ivory) : 'transparent';
  const borderColor = isPrimary ? backgroundColor : disabled ? Colors.faint : Colors.terracotta;
  const textColor = isPrimary ? (disabled ? Colors.faint : Colors.ground) : disabled ? Colors.faint : Colors.terracotta;

  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.base, { backgroundColor, borderColor }, pressed && !disabled && styles.pressed]}>
      <ThemedText type="buttonLabel" style={{ color: textColor }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius,
    borderWidth: 1,
    paddingVertical: 17,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  pressed: {
    opacity: 0.85,
  },
});
