import '../global.css';
import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClientProvider } from '@tanstack/react-query';
import { View, ActivityIndicator } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { queryClient } from '../lib/query';
import { useAuthStore } from '../lib/stores';

// Prevent splash screen from auto-hiding
SplashScreen.preventAutoHideAsync();

const BG_COLOR = '#FCF8F8';
const PRIMARY = '#2E6F40';

export default function RootLayout() {
  const [appReady, setAppReady] = useState(false);
  const initialize = useAuthStore((s) => s.initialize);
  const isInitialized = useAuthStore((s) => s.isInitialized);

  useEffect(() => {
    async function boot() {
      try {
        // Initialize auth store (restores session from SecureStore)
        await initialize();
      } catch (err) {
        console.error('Boot error:', err);
      } finally {
        setAppReady(true);
        await SplashScreen.hideAsync();
      }
    }
    boot();
  }, []);

  if (!appReady || !isInitialized) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: BG_COLOR }}>
        <ActivityIndicator size="large" color={PRIMARY} />
      </View>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: BG_COLOR },
        }}
      >
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(athlete)" options={{ headerShown: false }} />
        <Stack.Screen name="(owner)" options={{ headerShown: false }} />
      </Stack>
    </QueryClientProvider>
  );
}
