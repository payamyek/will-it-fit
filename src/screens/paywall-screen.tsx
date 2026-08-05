import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { MeasurementText } from '@/components/ui/measurement-text';
import { RadialGlow } from '@/components/ui/radial-glow';
import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';

type Plan = {
  name: string;
  price: string;
  desc: string;
  highlighted?: boolean;
  tag?: string;
};

const PLANS: Plan[] = [
  { name: 'Free', price: '$0', desc: 'One full check and verdict. Nothing saved.' },
  {
    name: 'Lifetime',
    price: '$4.99',
    desc: 'Unlimited checks, saved home profile, every workaround. One payment, no subscription.',
    highlighted: true,
    tag: 'WHAT MOST PEOPLE PICK',
  },
  {
    name: 'Pro',
    price: '$19/mo',
    desc: 'Multiple properties, client-shareable PDF reports, team seats. For movers and designers.',
    tag: 'COMING LATER',
  },
];

type PaywallScreenProps = {
  onUnlock: () => void;
};

export function PaywallScreen({ onUnlock }: PaywallScreenProps) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <RadialGlow placement="top" />
      <ScrollView contentContainerStyle={styles.content}>
        <ThemedText type="display" style={styles.title}>
          One return costs more than this app.
        </ThemedText>
        <ThemedText type="body" themeColor="muted">
          Sending a sofa back runs the retailer $55 to $108, and reverse logistics can hit 150% of the original delivery
          charge. You still wait either way.
        </ThemedText>

        <View style={styles.plans}>
          {PLANS.map((plan) => (
            <View
              key={plan.name}
              style={[
                styles.plan,
                {
                  borderColor: plan.highlighted ? Colors.terracotta : Colors.ruleStrong,
                  backgroundColor: plan.highlighted ? Colors.terracottaTint : 'transparent',
                },
              ]}>
              <View style={styles.planHeader}>
                <ThemedText type="rowTitle">{plan.name}</ThemedText>
                <MeasurementText size="large" themeColor="ivory" style={styles.planPrice}>
                  {plan.price}
                </MeasurementText>
              </View>
              <ThemedText type="caption" themeColor="muted">
                {plan.desc}
              </ThemedText>
              {plan.tag && (
                <View style={[styles.tag, { borderColor: plan.highlighted ? Colors.terracotta : Colors.ruleStrong }]}>
                  <ThemedText type="eyebrow" themeColor={plan.highlighted ? 'terracotta' : 'faint'}>
                    {plan.tag}
                  </ThemedText>
                </View>
              )}
            </View>
          ))}
        </View>

        <Button label="Unlock for $4.99" onPress={onUnlock} />

        <View style={styles.footerLinks}>
          <ThemedText type="caption" themeColor="faint">
            Restore
          </ThemedText>
          <ThemedText type="caption" themeColor="faint">
            Terms
          </ThemedText>
          <ThemedText type="caption" themeColor="faint">
            Privacy
          </ThemedText>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  content: {
    padding: Spacing.s24,
    gap: Spacing.s20,
    paddingBottom: Spacing.s30,
  },
  title: {
    marginTop: Spacing.s8,
  },
  plans: {
    gap: Spacing.s12,
  },
  plan: {
    borderWidth: 1,
    padding: Spacing.s16,
    gap: Spacing.s8,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  planPrice: {
    fontSize: 15,
  },
  tag: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    paddingHorizontal: Spacing.s7,
    paddingVertical: Spacing.s5,
  },
  footerLinks: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.s20,
    marginTop: Spacing.s8,
  },
});
