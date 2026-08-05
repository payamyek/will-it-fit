import { ThemedText, type ThemedTextProps } from '@/components/themed-text';

type MeasurementTextProps = ThemedTextProps & {
  /** @default 'inline' */
  size?: 'inline' | 'large' | 'statusPill' | 'eyebrow' | 'verdictWord';
};

/**
 * Forces Space Mono. The project rule is absolute: if it's a measurement,
 * unit, or code-like label, it's mono — this is the component that
 * guarantees that structurally rather than relying on callers to remember
 * the right ThemedText `type`.
 */
export function MeasurementText({ size = 'inline', type, ...rest }: MeasurementTextProps) {
  const resolvedType =
    type ??
    ({ inline: 'inlineMeasurement', large: 'largeMeasurement', statusPill: 'statusPill', eyebrow: 'eyebrow', verdictWord: 'verdictWord' } as const)[
      size
    ];

  return <ThemedText type={resolvedType} {...rest} />;
}
