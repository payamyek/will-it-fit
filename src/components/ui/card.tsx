import { StyleSheet, View, type ViewProps } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';

type CardVariant = 'surface' | 'terracottaTint';

type CardProps = ViewProps & {
  /** @default 'surface' */
  variant?: CardVariant;
};

const VARIANT_STYLE: Record<CardVariant, { backgroundColor: string; borderColor: string }> = {
  surface: { backgroundColor: Colors.surface, borderColor: Colors.rule },
  // Bordered-and-tinted, not filled — matches the paywall strip / settings upsell card.
  terracottaTint: { backgroundColor: Colors.terracottaTint, borderColor: Colors.terracotta },
};

export function Card({ style, variant = 'surface', ...rest }: CardProps) {
  return <View style={[styles.card, VARIANT_STYLE[variant], style]} {...rest} />;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius,
    borderWidth: 1,
    padding: Spacing.s16,
  },
});
