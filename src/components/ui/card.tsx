import { StyleSheet, View, type ViewProps } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';

type CardVariant = 'panel' | 'panelAlt' | 'terracottaTint';

type CardProps = ViewProps & {
  /** @default 'panel' */
  variant?: CardVariant;
};

const VARIANT_BACKGROUND: Record<CardVariant, string> = {
  panel: Colors.panel,
  panelAlt: Colors.panelAlt,
  terracottaTint: Colors.terracottaTint,
};

export function Card({ style, variant = 'panel', ...rest }: CardProps) {
  return <View style={[styles.card, { backgroundColor: VARIANT_BACKGROUND[variant] }, style]} {...rest} />;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius,
    padding: Spacing.s16,
  },
});
