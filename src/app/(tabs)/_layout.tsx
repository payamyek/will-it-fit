import { NativeTabs } from 'expo-router/unstable-native-tabs';

import { Colors, FontFamily } from '@/constants/theme';

/**
 * Real `NativeTabs` (react-native-screens' native tab host), not a JS tab
 * bar: on iOS 26 this renders as the system's actual Liquid Glass tab bar —
 * translucent, refractive, minimizes on scroll — for free, no custom
 * styling required. `blurEffect`/`backgroundColor` are deliberately left
 * unset so iOS picks its own material rather than forcing an opaque fill
 * that would defeat the glass.
 *
 * Icons use SF Symbols (iOS) / Material Symbols (Android) via the native
 * `sf`/`md` props — system-resolved glyphs, not a bundled icon font or
 * image asset, so TOKENS.md's "no icon font, no images" budget still holds.
 *
 * Note: this only renders as native chrome on a real device/simulator dev-
 * client build. It falls back to a plain web tab bar in a browser and won't
 * appear correctly in a stock Expo Go client if the native module isn't
 * present there.
 */
export default function TabsLayout() {
  return (
    <NativeTabs
      tintColor={Colors.terracotta}
      labelStyle={{
        default: { fontFamily: FontFamily.mono700, fontSize: 10, color: Colors.faint },
        selected: { fontFamily: FontFamily.mono700, fontSize: 10, color: Colors.terracotta },
      }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} md="home" />
        <NativeTabs.Trigger.Label>HOME</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="history">
        <NativeTabs.Trigger.Icon sf={{ default: 'clock', selected: 'clock.fill' }} md="history" />
        <NativeTabs.Trigger.Label>HISTORY</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Icon sf={{ default: 'gearshape', selected: 'gearshape.fill' }} md="settings" />
        <NativeTabs.Trigger.Label>SETTINGS</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
