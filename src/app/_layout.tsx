import { useEffect, useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';
import { AmiriQuran_400Regular } from '@expo-google-fonts/amiri-quran/400Regular';
import { AnekBangla_400Regular } from '@expo-google-fonts/anek-bangla/400Regular';
import { AnekBangla_500Medium } from '@expo-google-fonts/anek-bangla/500Medium';
import { AnekBangla_600SemiBold } from '@expo-google-fonts/anek-bangla/600SemiBold';
import { AnekBangla_700Bold } from '@expo-google-fonts/anek-bangla/700Bold';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, ThemeProvider as NavigationTheme, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import { applyDeviceDefaults } from '@/features/settings/deviceDefaults';
import { useNotificationSync } from '@/features/notifications/useNotificationSync';
import { store } from '@/store';
import { startPersistence } from '@/store/persist';
import { ThemeProvider, useTheme } from '@/theme';

export { ScreenErrorBoundary as ErrorBoundary } from '@/components/common/ErrorBoundary';

void SplashScreen.preventAutoHideAsync();

const restored = startPersistence(store)
  .then(() => {
    if (!store.getState().settings.onboarded) store.dispatch(applyDeviceDefaults());
  })
  .catch(() => undefined);

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [fontsLoaded, fontError] = useFonts({
    AmiriQuran_400Regular,
    AnekBangla_400Regular,
    AnekBangla_500Medium,
    AnekBangla_600SemiBold,
    AnekBangla_700Bold,
  });
  const visible = ready && (fontsLoaded || !!fontError);

  useEffect(() => {
    void restored.then(() => setReady(true));
  }, []);
  useEffect(() => {
    if (visible) SplashScreen.hide();
  }, [visible]);

  if (!visible) return null;
  return (
    <GestureHandlerRootView style={styles.fill}>
      <SafeAreaProvider>
        <Provider store={store}>
          <ThemeProvider>
            <Navigator />
          </ThemeProvider>
        </Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function Navigator() {
  const { colors, isDark } = useTheme();
  useNotificationSync();
  // Without this the navigator paints its own light grey behind screens, which flashes in dark mode.
  const navigation = useMemo(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return { ...base, colors: { ...base.colors, primary: colors.accent, background: colors.background, card: colors.surface, text: colors.text, border: colors.border } };
  }, [colors, isDark]);
  return (
    <NavigationTheme value={navigation}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />
    </NavigationTheme>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
