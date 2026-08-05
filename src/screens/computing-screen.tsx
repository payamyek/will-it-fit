import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { MeasurementText } from '@/components/ui/measurement-text';
import { RadialGlow } from '@/components/ui/radial-glow';
import { Colors, Spacing } from '@/constants/theme';
import type { SavedCheckpoint } from '@/core/models/home-profile';
import { CHECKPOINT_KIND_LABEL } from '@/screens/shared/checkpoint-copy';

const COMPUTE_DELAY_MS = 1500;

type ComputingScreenProps = {
  checkpoints: SavedCheckpoint[];
  onDone: () => void;
};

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
          <View style={styles.emblemCrossSection} />
        </View>

        <ThemedText type="screenTitle">Walking the route…</ThemedText>

        <View style={styles.list}>
          {checkpoints.map((cp, i) => (
            <View key={cp.id} style={styles.row}>
              <MeasurementText size="eyebrow" themeColor="muted">
                {CHECKPOINT_KIND_LABEL[cp.kind]}
              </MeasurementText>
              <MeasurementText size="eyebrow" themeColor={i < checkedCount ? 'fits' : 'terracotta'}>
                {i < checkedCount ? 'ok' : '…'}
              </MeasurementText>
            </View>
          ))}
        </View>
      </View>
    </SafeAreaView>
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
    transform: [{ rotate: '-38deg' }],
  },
  list: {
    width: 230,
    gap: Spacing.s10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
