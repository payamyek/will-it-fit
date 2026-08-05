import { StyleSheet, View } from 'react-native';

type RadialGlowProps = {
  /** @default 'top' */
  placement?: 'top' | 'center';
};

const RINGS = [
  { diameter: 620, opacity: 0.05 },
  { diameter: 420, opacity: 0.09 },
  { diameter: 240, opacity: 0.14 },
];

/**
 * Approximates the prototype's `radial-gradient(rgba(224,113,76,…))` glow
 * with concentric, decreasingly-transparent terracotta circles — RN has no
 * radial-gradient primitive, and TOKENS.md's asset budget is "none" anyway,
 * so this stays plain Views rather than pulling in a gradient dependency.
 */
export function RadialGlow({ placement = 'top' }: RadialGlowProps) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {RINGS.map((ring) => (
        <View
          key={ring.diameter}
          style={[
            styles.ring,
            placement === 'top' ? { top: -180 } : { top: '38%', marginTop: -ring.diameter / 2 },
            {
              width: ring.diameter,
              height: ring.diameter,
              borderRadius: ring.diameter / 2,
              marginLeft: -ring.diameter / 2,
              backgroundColor: `rgba(224,113,76,${ring.opacity})`,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  ring: {
    position: 'absolute',
    left: '50%',
  },
});
