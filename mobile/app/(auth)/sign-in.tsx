import { useState } from 'react';
import { View, Text, TextInput, Pressable, useColorScheme, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Link, router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../lib/stores';
import { COLORS } from '@actra/shared';

export default function SignInScreen() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { signIn, signInWithGoogle, isLoading, profile } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const textColor = isDark ? 'text-white' : 'text-gray-900';
  const subtextColor = isDark ? 'text-gray-400' : 'text-gray-600';
  const inputBg = isDark ? 'bg-gray-800' : 'bg-gray-100';
  const borderColor = isDark ? 'border-gray-700' : 'border-gray-200';

  const handleSignIn = async () => {
    if (!email || !password) {
      Alert.alert(t('errors.validation'));
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const { error } = await signIn(email, password);

    if (error) {
      Alert.alert(t('common.error'), t('auth.signInError'));
      return;
    }

    // Check if admin trying to use mobile
    const currentProfile = useAuthStore.getState().profile;
    if (currentProfile?.role === 'admin') {
      Alert.alert(t('common.error'), t('auth.adminNotAllowed'));
      await useAuthStore.getState().signOut();
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace('/');
  };

  const handleGoogleSignIn = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const { error } = await signInWithGoogle();
    if (error) {
      Alert.alert(t('common.error'), error.message);
    }
  };

  return (
    <SafeAreaView className="flex-1">
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView 
          className="flex-1 px-6"
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View className="pt-4 pb-8">
            <Link href="/(auth)/welcome" asChild>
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
              {t('common.welcome')}! 👋
            </Text>
            <Text className={`text-base ${subtextColor}`}>
              {t('auth.signIn')}
            </Text>
          </View>

          {/* Form */}
          <View className="space-y-4">
            {/* Email Input */}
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

            {/* Password Input */}
            <View>
              <Text className={`text-sm font-medium ${subtextColor} mb-2`}>
                {t('auth.password')}
              </Text>
              <View className={`${inputBg} rounded-xl flex-row items-center`}>
                <TextInput
                  className={`flex-1 px-4 py-4 text-base ${textColor}`}
                  placeholder="••••••••"
                  placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoComplete="password"
                />
                <Pressable 
                  className="px-4"
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Ionicons 
                    name={showPassword ? 'eye-off' : 'eye'} 
                    size={20} 
                    color={isDark ? '#9CA3AF' : '#6B7280'} 
                  />
                </Pressable>
              </View>
            </View>

            {/* Forgot Password */}
            <Link href="/(auth)/forgot-password" asChild>
              <Pressable className="self-end">
                <Text className="text-primary font-medium">
                  {t('auth.forgotPassword')}
                </Text>
              </Pressable>
            </Link>
          </View>

          {/* Sign In Button */}
          <View className="mt-8 space-y-4">
            <Pressable 
              className={`w-full py-4 bg-primary rounded-2xl items-center ${isLoading ? 'opacity-50' : 'active:opacity-80'}`}
              onPress={handleSignIn}
              disabled={isLoading}
            >
              <Text className="text-white text-lg font-semibold">
                {isLoading ? t('common.loading') : t('auth.signIn')}
              </Text>
            </Pressable>

            {/* Divider */}
            <View className="flex-row items-center py-4">
              <View className={`flex-1 h-px ${borderColor}`} />
              <Text className={`mx-4 ${subtextColor}`}>{t('common.or')}</Text>
              <View className={`flex-1 h-px ${borderColor}`} />
            </View>

            {/* Google Sign In */}
            <Pressable 
              className={`w-full py-4 rounded-2xl items-center flex-row justify-center border ${borderColor} active:opacity-80`}
              onPress={handleGoogleSignIn}
            >
              <Text className="text-2xl mr-3">🔵</Text>
              <Text className={`text-base font-medium ${textColor}`}>
                {t('auth.continueWithGoogle')}
              </Text>
            </Pressable>
          </View>

          {/* Sign Up Link */}
          <View className="flex-1 justify-end pb-8">
            <View className="flex-row justify-center items-center">
              <Text className={subtextColor}>
                {t('auth.dontHaveAccount')}{' '}
              </Text>
              <Link href="/(auth)/sign-up" asChild>
                <Pressable>
                  <Text className="text-primary font-semibold">
                    {t('auth.signUp')}
                  </Text>
                </Pressable>
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}










