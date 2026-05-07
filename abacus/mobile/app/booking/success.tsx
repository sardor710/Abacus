import { View, Text, Pressable, useColorScheme } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@actra/shared';
import { useEffect } from 'react';
import * as Haptics from 'expo-haptics';

export default function BookingSuccessScreen() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const textColor = isDark ? 'text-white' : 'text-gray-900';
  const subtextColor = isDark ? 'text-gray-400' : 'text-gray-600';

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  return (
    <SafeAreaView className="flex-1 items-center justify-center px-6">
      <View className="w-24 h-24 rounded-full bg-green-500/20 items-center justify-center mb-6">
        <Ionicons name="checkmark-circle" size={64} color="#22C55E" />
      </View>

      <Text className={`text-3xl font-bold ${textColor} text-center mb-2`}>
        {t('booking.bookingConfirmed')}
      </Text>

      <Text className={`text-base ${subtextColor} text-center mb-8`}>
        Your booking has been confirmed. You'll receive a confirmation notification shortly.
      </Text>

      <View className="w-full space-y-4">
        <Pressable
          className="w-full py-4 bg-primary rounded-2xl items-center"
          onPress={() => router.replace('/(athlete)/bookings')}
        >
          <Text className="text-white text-lg font-semibold">
            {t('booking.myBookings')}
          </Text>
        </Pressable>

        <Pressable
          className={`w-full py-4 rounded-2xl items-center border-2 border-primary`}
          onPress={() => router.replace('/(athlete)')}
        >
          <Text className="text-primary text-lg font-semibold">
            {t('tabs.home')}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}











