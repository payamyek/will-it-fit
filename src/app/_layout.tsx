import { SpaceGrotesk_400Regular, SpaceGrotesk_500Medium, SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';
import { SpaceMono_400Regular, SpaceMono_700Bold } from '@expo-google-fonts/space-mono';
import { useFonts } from 'expo-font';
import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { BlueprintGrid } from '@/components/ui/blueprint-grid';
import { Colors } from '@/constants/theme';
import { useStoreHydrated } from '@/state/use-hydrated';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    SpaceGrotesk_400Regular,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_700Bold,
    SpaceMono_400Regular,
    SpaceMono_700Bold,
  });
  const storeHydrated = useStoreHydrated();
  const ready = fontsLoaded && storeHydrated;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  // Splash screen stays up until fonts are loaded and the persisted store has
  // finished hydrating — never render on a store that might still overwrite
  // itself with defaults a beat later.
  if (!ready) return null;

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        {/*
          React Navigation's default theme background (rgb(242,242,242)) paints
          behind every screen's own content regardless of `contentStyle` — this
          is what actually determines the visible background, not our root
          View below. Without overriding it here, the app renders in a light
          gray no matter what color `theme.ts` specifies.
        */}
        <ThemeProvider value={apertureNavigationTheme}>
          <View style={styles.root}>
            <View style={StyleSheet.absoluteFill}>
              <BlueprintGrid />
            </View>
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: 'transparent' } }}>
              <Stack.Screen name="paywall" options={{ presentation: 'modal' }} />
            </Stack>
          </View>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const apertureNavigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: Colors.ground,
    card: Colors.ground,
    text: Colors.ivory,
    border: Colors.rule,
    primary: Colors.terracotta,
  },
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.ground,
  },
});
