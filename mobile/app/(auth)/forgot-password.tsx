import { useState } from 'react';
import { View, Text, TextInput, Pressable, useColorScheme, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { Link, router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { isValidEmail } from '@actra/shared';

export default function ForgotPasswordScreen() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const textColor = isDark ? 'text-white' : 'text-gray-900';
  const subtextColor = isDark ? 'text-gray-400' : 'text-gray-600';
  const inputBg = isDark ? 'bg-gray-800' : 'bg-gray-100';

  const handleResetPassword = async () => {
    if (!isValidEmail(email)) {
      Alert.alert(t('errors.validation'), t('auth.invalidEmail'));
      return;
    }

    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: 'actra://reset-password',
      });

      if (error) throw error;

      setEmailSent(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      Alert.alert(t('common.error'), (error as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  if (emailSent) {
    return (
      <SafeAreaView className="flex-1">
        <View className="flex-1 px-6 justify-center items-center">
          <View className="w-20 h-20 rounded-full bg-secondary/20 items-center justify-center mb-6">
            <Ionicons name="mail" size={40} color="#34C759" />
          </View>
          <Text className={`text-2xl font-bold ${textColor} text-center mb-4`}>
            Check your email
          </Text>
          <Text className={`text-base ${subtextColor} text-center mb-8`}>
            We've sent password reset instructions to {email}
          </Text>
          <Pressable 
            className="py-4 px-8 bg-primary rounded-2xl"
            onPress={() => router.replace('/(auth)/sign-in')}
          >
            <Text className="text-white text-lg font-semibold">
              {t('auth.signIn')}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1">
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <View className="flex-1 px-6">
          {/* Header */}
          <View className="pt-4 pb-8">
            <Link href="/(auth)/sign-in" asChild>
              <Pressable className="w-10 h-10 rounded-full items-center justify-center -ml-2">
                <Ionicons 
                  name="arrow-back" 
                  size={24} 
                  color={isDark ? '#fff' : '#000'} 
                />
              </Pressable>
            </Link>
          </View>

          {/* Title */}
          <View className="mb-8">
            <Text className={`text-3xl font-bold ${textColor} mb-2`}>
              {t('auth.resetPassword')} 🔐
            </Text>
            <Text className={`text-base ${subtextColor}`}>
              Enter your email and we'll send you instructions to reset your password.
            </Text>
          </View>

          {/* Form */}
          <View>
            <Text className={`text-sm font-medium ${subtextColor} mb-2`}>
              {t('auth.email')}
            </Text>
            <TextInput
              className={`${inputBg} rounded-xl px-4 py-4 text-base ${textColor}`}
              placeholder="email@example.com"
              placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />
          </View>

          {/* Submit Button */}
          <Pressable 
            className={`w-full py-4 bg-primary rounded-2xl items-center mt-8 ${
              isLoading ? 'opacity-50' : 'active:opacity-80'
            }`}
            onPress={handleResetPassword}
            disabled={isLoading}
          >
            <Text className="text-white text-lg font-semibold">
              {isLoading ? t('common.loading') : t('auth.resetPassword')}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}











