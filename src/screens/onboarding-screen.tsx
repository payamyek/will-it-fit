import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { MeasurementText } from '@/components/ui/measurement-text';
import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';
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
      <View style={styles.content}>
        <View style={styles.dots}>
          {ONBOARDING_PAGES.map((_, i) => (
            <View key={i} style={[styles.dot, { backgroundColor: i === step ? Colors.ink : Colors.rule }]} />
          ))}
        </View>

        <View style={styles.body}>
          <MeasurementText size="eyebrow" themeColor="terracotta">
            WILL IT FIT
          </MeasurementText>
          <ThemedText type="display" style={styles.title}>
            {page.title}
          </ThemedText>
          <ThemedText type="body" themeColor="ink2">
            {page.body}
          </ThemedText>

          <View style={styles.rule} />

          {page.facts.map((fact) => (
            <View key={fact.k} style={styles.factRow}>
              <MeasurementText size="large" themeColor="terracotta" style={styles.factKey}>
                {fact.k}
              </MeasurementText>
              <ThemedText type="body" themeColor="ink2" style={styles.factValue}>
                {fact.v}
              </ThemedText>
            </View>
          ))}
        </View>

        <View style={styles.footer}>
          <Button label={page.cta} onPress={() => (isLast ? onFinish() : setStep(step + 1))} />
          <Pressable onPress={onFinish} hitSlop={8} style={styles.skip}>
            <ThemedText type="caption" themeColor="faint" style={styles.skipText}>
              Skip setup
            </ThemedText>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  content: {
    flex: 1,
    padding: Spacing.s26,
    justifyContent: 'space-between',
  },
  dots: {
    flexDirection: 'row',
    gap: Spacing.s6,
  },
  dot: {
    width: 22,
    height: 3,
  },
  body: {
    gap: Spacing.s16,
  },
  title: {
    marginTop: Spacing.s8,
  },
  rule: {
    height: 1,
    backgroundColor: Colors.rule,
    marginVertical: Spacing.s4,
  },
  factRow: {
    flexDirection: 'row',
    gap: Spacing.s12,
    alignItems: 'flex-start',
  },
  factKey: {
    minWidth: 30,
  },
  factValue: {
    flex: 1,
  },
  footer: {
    gap: Spacing.s16,
  },
  skip: {
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  skipText: {
    textAlign: 'center',
  },
});
