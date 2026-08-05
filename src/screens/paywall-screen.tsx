import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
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
      <ScrollView contentContainerStyle={styles.content}>
        <ThemedText type="display" style={styles.title}>
          One return costs more than this app.
        </ThemedText>
        <ThemedText type="body" themeColor="muted">
          Sending a sofa back runs a retailer $55–$108, and you eat the redelivery wait either way.
        </ThemedText>

        <View style={styles.plans}>
          {PLANS.map((plan) => (
            <View
              key={plan.name}
              style={[
                styles.plan,
                { borderColor: plan.highlighted ? Colors.terracotta : Colors.rule, backgroundColor: plan.highlighted ? Colors.panelAlt : Colors.panel },
              ]}>
              <View style={styles.planHeader}>
                <ThemedText type="rowTitle">{plan.name}</ThemedText>
                <ThemedText type="rowTitle" themeColor={plan.highlighted ? 'terracottaDark' : 'ink'}>
                  {plan.price}
                </ThemedText>
              </View>
              {plan.tag && (
                <ThemedText type="eyebrow" themeColor={plan.highlighted ? 'terracotta' : 'faint'}>
                  {plan.tag}
                </ThemedText>
              )}
              <ThemedText type="caption" themeColor="muted">
                {plan.desc}
              </ThemedText>
            </View>
          ))}
        </View>

        <Button label="Unlock for $4.99" onPress={onUnlock} />

        <View style={styles.footerLinks}>
          <ThemedText type="caption" themeColor="faint">
            Restore purchase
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
    backgroundColor: Colors.paper,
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
    borderRadius: 4,
    padding: Spacing.s16,
    gap: Spacing.s6,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footerLinks: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.s20,
    marginTop: Spacing.s8,
  },
});
