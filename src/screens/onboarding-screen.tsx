import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { MeasurementText } from '@/components/ui/measurement-text';
import { RadialGlow } from '@/components/ui/radial-glow';
import { ThemedText } from '@/components/themed-text';
import { Colors, CoverScreenPadding, Spacing } from '@/constants/theme';
import { ONBOARDING_PAGES } from '@/screens/onboarding-screen.copy';

type OnboardingScreenProps = {
  onFinish: () => void;
};

export function OnboardingScreen({ onFinish }: OnboardingScreenProps) {
  const [step, setStep] = useState(0);
  const page = ONBOARDING_PAGES[step];
  const isLast = step === ONBOARDING_PAGES.length - 1;

  return (
    <SafeAreaView style={styles.safeArea}>
      <RadialGlow placement="top" />
      <View style={styles.content}>
        <View style={styles.headerRow}>
          <MeasurementText size="eyebrow" themeColor="terracotta">
            WILL IT FIT
          </MeasurementText>
          <Pressable onPress={onFinish} hitSlop={8}>
            <ThemedText type="body" themeColor="faint">
              Skip
            </ThemedText>
          </Pressable>
        </View>

        <OnboardingEmblem />

        <View style={styles.body}>
          <ThemedText type="display">{page.title}</ThemedText>
          <ThemedText type="body" themeColor="muted">
            {page.body}
          </ThemedText>

          <View style={styles.rule} />

          {page.facts.map((fact) => (
            <View key={fact.k} style={styles.factRow}>
              <MeasurementText size="eyebrow" themeColor="terracotta" style={styles.factKey}>
                {fact.k}
              </MeasurementText>
              <ThemedText type="caption" themeColor="muted" style={styles.factValue}>
                {fact.v}
              </ThemedText>
            </View>
          ))}
        </View>

        <View style={styles.footer}>
          <View style={styles.dots}>
            {ONBOARDING_PAGES.map((_, i) => (
              <View key={i} style={[styles.dot, { backgroundColor: i === step ? Colors.terracotta : Colors.ruleStrong }]} />
            ))}
          </View>
          <Button label={page.cta} onPress={() => (isLast ? onFinish() : setStep(step + 1))} />
          <ThemedText type="caption" themeColor="faint" style={styles.disclaimer}>
            Guidance, not a guarantee.
          </ThemedText>
        </View>
      </View>
    </SafeAreaView>
  );
}

/** The opening + rotated cross-section emblem — ported 1:1 from the prototype's positioned divs. */
function OnboardingEmblem() {
  return (
    <View style={styles.emblem}>
      <View style={styles.emblemOpening} />
      <View style={styles.emblemJambs} />
      <View style={styles.emblemCrossSection} />
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  content: {
    flex: 1,
    padding: CoverScreenPadding,
    justifyContent: 'space-between',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  emblem: {
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emblemOpening: {
    position: 'absolute',
    width: 150,
    height: 176,
    borderWidth: 1,
    borderColor: Colors.ruleStrong,
  },
  emblemJambs: {
    position: 'absolute',
    width: 150,
    height: 176,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderColor: Colors.terracotta,
  },
  emblemCrossSection: {
    position: 'absolute',
    width: 186,
    height: 124,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.wall,
    transform: [{ rotate: '-24deg' }],
  },
  body: {
    gap: Spacing.s16,
  },
  rule: {
    height: 1,
    backgroundColor: Colors.ruleStrong,
    marginVertical: Spacing.s4,
  },
  factRow: {
    flexDirection: 'row',
    gap: Spacing.s14,
    alignItems: 'baseline',
  },
  factKey: {
    minWidth: 34,
  },
  factValue: {
    flex: 1,
  },
  footer: {
    gap: Spacing.s14,
  },
  dots: {
    flexDirection: 'row',
    gap: Spacing.s8,
  },
  dot: {
    width: 24,
    height: 2,
  },
  disclaimer: {
    textAlign: 'center',
  },
});
