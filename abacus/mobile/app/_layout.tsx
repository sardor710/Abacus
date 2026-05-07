/**
 * Abacus (Actra) Root Layout
 * 
 * This is the main entry point for the Expo Router. It handles the initial boot 
 * process, including font loading (if any), auth state initialization, and 
 * configuring the global navigation stack.
 */

import 'react-native-gesture-handler';
import 'react-native-reanimated';
import '../global.css';
import '../lib/i18n';
import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClientProvider } from '@tanstack/react-query';
import { View, ActivityIndicator, LogBox } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import { queryClient } from '../lib/query';
import { useAuthStore } from '../lib/stores';
import { loadSavedLanguage } from '../lib/i18n';

// Ignore certain logs that can be noisy during development
LogBox.ignoreLogs(['Reading from SecureStore', 'i18next:']);

// Prevent the splash screen from auto-hiding before asset/auth loading is complete
SplashScreen.preventAutoHideAsync();

const BG_COLOR = '#FCF8F8';
const PRIMARY = '#2E6F40';

/**
 * The RootLayout component wraps all screens in the application.
 * It provides the React Query context and manages the top-level navigation stack.
 */
export default function RootLayout() {
  const [appReady, setAppReady] = useState(false);
  const initialize = useAuthStore((s) => s.initialize);
  const isInitialized = useAuthStore((s) => s.isInitialized);

  useEffect(() => {
    /**
     * Bootstraps the application by initializing the authentication store.
     * This restores any existing user sessions from secure storage.
     */
    async function boot() {
      try {
        await Promise.all([
          initialize(),
          loadSavedLanguage(),
        ]);
      } catch (err) {
        console.error('Boot error:', err);
      } finally {
        setAppReady(true);
        // Ensure splash screen is hidden only after everything is ready
        setTimeout(async () => {
          await SplashScreen.hideAsync();
        }, 500);
      }
    }
    boot();
  }, []);

  // Show a loading indicator while the app is initializing
  if (!appReady || !isInitialized) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: BG_COLOR }}>
        <ActivityIndicator size="large" color={PRIMARY} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: BG_COLOR },
          }}
        >
          {/* Navigation groups based on user roles and auth state */}
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="(athlete)" options={{ headerShown: false }} />
          <Stack.Screen name="(owner)" options={{ headerShown: false }} />
          <Stack.Screen name="index" options={{ headerShown: false }} />
        </Stack>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
