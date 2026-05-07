import { Redirect } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { useAuthStore } from '../lib/stores';

export default function Index() {
  const { session, profile, isInitialized, isLoading } = useAuthStore();

  // Wait until auth store has finished initializing
  if (!isInitialized || isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FCF8F8' }}>
        <ActivityIndicator size="large" color="#2E6F40" />
      </View>
    );
  }

  // Not authenticated → welcome screen
  if (!session) {
    return <Redirect href="/(auth)/welcome" />;
  }

  // Authenticated owner → owner dashboard
  if (profile?.role === 'owner') {
    return <Redirect href="/(owner)" />;
  }

  // Authenticated athlete (default) → athlete home
  return <Redirect href="/(athlete)" />;
}
