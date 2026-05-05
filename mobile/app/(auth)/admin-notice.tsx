import { View, Text, Pressable, useColorScheme } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../lib/stores';

export default function AdminNoticeScreen() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { signOut } = useAuthStore();

  const textColor = isDark ? 'text-white' : 'text-gray-900';
  const subtextColor = isDark ? 'text-gray-400' : 'text-gray-600';

  const handleSignOut = async () => {
    await signOut();
    router.replace('/(auth)/welcome');
  };

  return (
    <SafeAreaView className="flex-1">
      <View className="flex-1 px-6 justify-center items-center">
        <View className="w-20 h-20 rounded-full bg-orange-500/20 items-center justify-center mb-6">
          <Ionicons name="desktop-outline" size={40} color="#F97316" />
        </View>
        
        <Text className={`text-2xl font-bold ${textColor} text-center mb-4`}>
          Admin Access
        </Text>
        
        <Text className={`text-base ${subtextColor} text-center mb-8`}>
          {t('auth.adminNotAllowed')}
          {'\n\n'}
          Please use the web admin panel at admin.actra.app to manage the platform.
        </Text>

        <Pressable 
          className="py-4 px-8 bg-primary rounded-2xl"
          onPress={handleSignOut}
        >
          <Text className="text-white text-lg font-semibold">
            {t('auth.signOut')}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}











