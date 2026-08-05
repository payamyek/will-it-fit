import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { Easing, FadeInRight, useAnimatedStyle, withRepeat, withSequence, withTiming, ZoomIn } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { MeasurementText } from '@/components/ui/measurement-text';
import { RadialGlow } from '@/components/ui/radial-glow';
import { Colors, Spacing } from '@/constants/theme';
import type { SavedCheckpoint } from '@/core/models/home-profile';
import { CHECKPOINT_KIND_LABEL } from '@/screens/shared/checkpoint-copy';

const COMPUTE_DELAY_MS = 1500;
const ROW_HEIGHT = 22;
const CONNECTOR_HEIGHT = Spacing.s10;
const NODE_SIZE = 8;
const NODE_COLUMN_WIDTH = 16;

type ComputingScreenProps = {
  checkpoints: SavedCheckpoint[];
  onDone: () => void;
};

type RowState = 'pending' | 'active' | 'done';

/**
 * In production the maths is instant — this beat is deliberate per
 * AGENTS.md: an instant verdict on a high-anxiety question reads as
 * unconsidered.
 */
export function ComputingScreen({ checkpoints, onDone }: ComputingScreenProps) {
  const [checkedCount, setCheckedCount] = useState(0);

  useEffect(() => {
    const stepDelay = checkpoints.length > 0 ? COMPUTE_DELAY_MS / (checkpoints.length + 1) : COMPUTE_DELAY_MS;
    const timers = checkpoints.map((_, i) => setTimeout(() => setCheckedCount(i + 1), stepDelay * (i + 1)));
    const finalTimer = setTimeout(onDone, COMPUTE_DELAY_MS);
    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(finalTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <RadialGlow placement="center" />
      <View style={styles.content}>
        <View style={styles.emblem}>
          <View style={styles.emblemJambs} />
          <WalkingEmblemCrossSection />
        </View>

        <ThemedText type="screenTitle">Walking the route…</ThemedText>

        <View style={styles.list}>
          {checkpoints.map((cp, i) => {
            const state: RowState = i < checkedCount ? 'done' : i === checkedCount ? 'active' : 'pending';
            return (
              <View key={cp.id}>
                <RouteStep index={i} label={CHECKPOINT_KIND_LABEL[cp.kind]} state={state} />
                {i < checkpoints.length - 1 && <Connector walked={state === 'done'} />}
              </View>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}

/** The item cross-section pivoting through the jambs, in a slow continuous wobble while the route is walked. */
function WalkingEmblemCrossSection() {
  const style = useAnimatedStyle(() => ({
    transform: [
      {
        rotate: withRepeat(
          withSequence(
            withTiming('-34deg', { duration: 1100, easing: Easing.inOut(Easing.ease) }),
            withTiming('-42deg', { duration: 1100, easing: Easing.inOut(Easing.ease) }),
          ),
          -1,
          true,
        ),
      },
    ],
  }));

  return <Animated.View style={[styles.emblemCrossSection, style]} />;
}

type RouteStepProps = {
  index: number;
  label: string;
  state: RowState;
};

/** One checkpoint row: a register-mark node that fills in as it's reached, plus a staggered slide-in on mount. */
function RouteStep({ index, label, state }: RouteStepProps) {
  return (
    <Animated.View
      entering={FadeInRight.delay(index * 80).duration(360).easing(Easing.out(Easing.cubic))}
      style={styles.row}
    >
      <RouteNode state={state} />
      <MeasurementText size="eyebrow" themeColor="muted" style={styles.rowLabel}>
        {label}
      </MeasurementText>
      <StatusMark state={state} />
    </Animated.View>
  );
}

function RouteNode({ state }: { state: RowState }) {
  const scaleStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale: withTiming(state === 'active' ? 1.4 : state === 'done' ? 1.1 : 1, {
          duration: 260,
          easing: Easing.out(Easing.back(1.7)),
        }),
      },
    ],
  }));

  const activeFillStyle = useAnimatedStyle(() => ({
    opacity: withTiming(state === 'active' ? 1 : 0, { duration: 240, easing: Easing.out(Easing.cubic) }),
  }));

  const doneFillStyle = useAnimatedStyle(() => ({
    opacity: withTiming(state === 'done' ? 1 : 0, { duration: 240, easing: Easing.out(Easing.cubic) }),
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity:
      state === 'active'
        ? withRepeat(withSequence(withTiming(0.6, { duration: 620 }), withTiming(0.05, { duration: 620 })), -1, true)
        : withTiming(0, { duration: 200 }),
    transform: [
      {
        scale:
          state === 'active'
            ? withRepeat(withSequence(withTiming(1.9, { duration: 620 }), withTiming(1, { duration: 620 })), -1, true)
            : withTiming(1, { duration: 200 }),
      },
    ],
  }));

  return (
    <View style={styles.nodeColumn}>
      <Animated.View style={[styles.nodeGlow, glowStyle]} />
      <Animated.View style={[styles.node, scaleStyle]}>
        <Animated.View style={[styles.nodeFill, styles.nodeFillActive, activeFillStyle]} />
        <Animated.View style={[styles.nodeFill, styles.nodeFillDone, doneFillStyle]} />
      </Animated.View>
    </View>
  );
}

/** The rail segment between two nodes — lights up once the checkpoint above it is confirmed. */
function Connector({ walked }: { walked: boolean }) {
  const fillStyle = useAnimatedStyle(() => ({
    opacity: withTiming(walked ? 1 : 0, { duration: 300, easing: Easing.out(Easing.cubic) }),
  }));

  return (
    <View style={styles.connectorTrack}>
      <View style={styles.connectorBase} />
      <Animated.View style={[styles.connectorFill, fillStyle]} />
    </View>
  );
}

function StatusMark({ state }: { state: RowState }) {
  const pulseStyle = useAnimatedStyle(() => ({
    opacity:
      state === 'active'
        ? withRepeat(withSequence(withTiming(1, { duration: 420 }), withTiming(0.35, { duration: 420 })), -1, true)
        : withTiming(0.45, { duration: 200 }),
  }));

  if (state === 'done') {
    return (
      <Animated.View entering={ZoomIn.duration(280).easing(Easing.out(Easing.back(1.8)))}>
        <MeasurementText size="eyebrow" themeColor="fits">
          ok
        </MeasurementText>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={pulseStyle}>
      <MeasurementText size="eyebrow" themeColor="terracotta">
        …
      </MeasurementText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  content: {
    flex: 1,
    padding: Spacing.s26,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s24,
  },
  emblem: {
    width: 150,
    height: 150,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emblemJambs: {
    position: 'absolute',
    width: 120,
    height: 150,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderColor: Colors.ruleStrong,
  },
  emblemCrossSection: {
    position: 'absolute',
    width: 150,
    height: 96,
    borderWidth: 1,
    borderColor: Colors.terracotta,
    backgroundColor: Colors.terracottaTint,
  },
  list: {
    width: 230,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    height: ROW_HEIGHT,
  },
  nodeColumn: {
    width: NODE_COLUMN_WIDTH,
    height: ROW_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeGlow: {
    position: 'absolute',
    width: NODE_SIZE + 6,
    height: NODE_SIZE + 6,
    backgroundColor: Colors.terracotta,
  },
  node: {
    width: NODE_SIZE,
    height: NODE_SIZE,
    borderWidth: 1,
    borderColor: Colors.ruleStrong,
    backgroundColor: Colors.ground,
    overflow: 'hidden',
  },
  nodeFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  nodeFillActive: {
    backgroundColor: Colors.terracotta,
  },
  nodeFillDone: {
    backgroundColor: Colors.fits,
  },
  rowLabel: {
    flex: 1,
    marginLeft: Spacing.s10,
  },
  connectorTrack: {
    width: NODE_COLUMN_WIDTH,
    height: CONNECTOR_HEIGHT,
    alignItems: 'center',
  },
  connectorBase: {
    width: 2,
    height: '100%',
    backgroundColor: Colors.rule,
  },
  connectorFill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: Colors.ivory,
  },
});
