import { Tabs } from 'expo-router/js-tabs';

import { Colors, FontFamily } from '@/constants/theme';

/**
 * JS `Tabs`, not `NativeTabs`: V1's asset budget is label-only (no images, no
 * icon font — TOKENS.md), which fits JS tabs' plain-label convention, and
 * there's an open SDK 57 issue with `NativeTabs` nested under a root `Stack`
 * in release builds (expo/expo#47687). Neither concern applies here.
 */
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.ink,
        tabBarInactiveTintColor: Colors.faint,
        tabBarStyle: {
          backgroundColor: Colors.panelAlt,
          borderTopColor: Colors.rule,
          borderTopWidth: 1,
          height: 64,
          paddingTop: 12,
        },
        tabBarLabelStyle: {
          fontFamily: FontFamily.grotesk500,
          fontSize: 11,
          lineHeight: 16,
        },
        tabBarItemStyle: {
          height: 40,
        },
        // No icon assets in V1's budget (TOKENS.md) — suppress react-navigation's
        // default fallback triangle icon rather than leaving it in.
        tabBarIcon: () => null,
      }}>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="history" options={{ title: 'History' }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings' }} />
    </Tabs>
  );
}
