import { useState } from 'react';
import { View, Text, TextInput, Pressable, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Link, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../lib/stores';

const PRIMARY = '#2E6F40';
const BG = '#FCF8F8';
const TEXT_PRIMARY = '#1B3A26';
const TEXT_SECONDARY = '#4A6B55';
const INPUT_BG = '#FFFFFF';
const INPUT_BORDER = '#D6DDD9';

export default function SignInScreen() {
  const { signIn, signInWithGoogle, isLoading } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSignIn = async () => {
    if (!email || !password) {
      Alert.alert('Validation', 'Please fill in all fields.');
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const { error } = await signIn(email, password);

    if (error) {
      Alert.alert('Error', 'Failed to sign in. Please check your credentials.');
      return;
    }

    // Check if admin trying to use mobile
    const currentProfile = useAuthStore.getState().profile;
    if (currentProfile?.role === 'admin') {
      Alert.alert('Error', 'Admin accounts cannot access the mobile app.');
      await useAuthStore.getState().signOut();
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // Route based on role — use replace to prevent back-navigation to auth
    if (currentProfile?.role === 'owner') {
      router.replace('/(owner)');
    } else {
      router.replace('/(athlete)');
    }
  };

  const handleGoogleSignIn = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const { error } = await signInWithGoogle();
    if (error) {
      Alert.alert('Error', error.message);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: BG }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={{ flex: 1, paddingHorizontal: 24 }}
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={{ paddingTop: 16, paddingBottom: 32 }}>
            <Link href="/(auth)/welcome" asChild>
              <Pressable style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 2, marginLeft: -4 }}>
                <Ionicons name="arrow-back" size={22} color={TEXT_PRIMARY} />
              </Pressable>
            </Link>
          </View>

          {/* Logo */}
          <View style={{ alignItems: 'center', marginBottom: 32 }}>
            <View style={{
              width: 80, height: 80, borderRadius: 20,
              backgroundColor: PRIMARY,
              alignItems: 'center', justifyContent: 'center',
              shadowColor: PRIMARY, shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3, shadowRadius: 12, elevation: 6,
              marginBottom: 16,
            }}>
              <Text style={{ fontSize: 40 }}>⚽</Text>
            </View>
            <Text style={{ fontSize: 28, fontWeight: '700', color: TEXT_PRIMARY, marginBottom: 6 }}>
              Welcome Back
            </Text>
            <Text style={{ fontSize: 15, color: TEXT_SECONDARY }}>
              Sign in to continue
            </Text>
          </View>

          {/* Form */}
          <View style={{ gap: 16 }}>
            {/* Email */}
            <View>
              <Text style={{ fontSize: 13, fontWeight: '600', color: TEXT_SECONDARY, marginBottom: 8 }}>
                Email
              </Text>
              <TextInput
                style={{
                  backgroundColor: INPUT_BG,
                  borderRadius: 14, paddingHorizontal: 16, paddingVertical: 16,
                  fontSize: 16, color: TEXT_PRIMARY,
                  borderWidth: 1, borderColor: INPUT_BORDER,
                  shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.04, shadowRadius: 3, elevation: 1,
                }}
                placeholder="email@example.com"
                placeholderTextColor="#A0AFA6"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
              />
            </View>

            {/* Password */}
            <View>
              <Text style={{ fontSize: 13, fontWeight: '600', color: TEXT_SECONDARY, marginBottom: 8 }}>
                Password
              </Text>
              <View style={{
                backgroundColor: INPUT_BG, borderRadius: 14,
                flexDirection: 'row', alignItems: 'center',
                borderWidth: 1, borderColor: INPUT_BORDER,
                shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.04, shadowRadius: 3, elevation: 1,
              }}>
                <TextInput
                  style={{
                    flex: 1, paddingHorizontal: 16, paddingVertical: 16,
                    fontSize: 16, color: TEXT_PRIMARY,
                  }}
                  placeholder="••••••••"
                  placeholderTextColor="#A0AFA6"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoComplete="password"
                />
                <Pressable style={{ paddingHorizontal: 16 }} onPress={() => setShowPassword(!showPassword)}>
                  <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={20} color="#A0AFA6" />
                </Pressable>
              </View>
            </View>

            {/* Forgot Password */}
            <Link href="/(auth)/forgot-password" asChild>
              <Pressable style={{ alignSelf: 'flex-end' }}>
                <Text style={{ color: PRIMARY, fontWeight: '600', fontSize: 14 }}>
                  Forgot Password?
                </Text>
              </Pressable>
            </Link>
          </View>

          {/* Sign In Button */}
          <View style={{ marginTop: 32, gap: 16 }}>
            <Pressable
              style={{
                width: '100%', paddingVertical: 16,
                backgroundColor: PRIMARY, borderRadius: 14,
                alignItems: 'center',
                opacity: isLoading ? 0.6 : 1,
                shadowColor: PRIMARY, shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
              }}
              onPress={handleSignIn}
              disabled={isLoading}
            >
              <Text style={{ color: '#FFFFFF', fontSize: 17, fontWeight: '600' }}>
                {isLoading ? 'Signing In...' : 'Sign In'}
              </Text>
            </Pressable>

            {/* Divider */}
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8 }}>
              <View style={{ flex: 1, height: 1, backgroundColor: INPUT_BORDER }} />
              <Text style={{ marginHorizontal: 16, color: TEXT_SECONDARY, fontSize: 14 }}>or</Text>
              <View style={{ flex: 1, height: 1, backgroundColor: INPUT_BORDER }} />
            </View>

            {/* Google Sign In */}
            <Pressable
              style={{
                width: '100%', paddingVertical: 16,
                borderRadius: 14, alignItems: 'center',
                flexDirection: 'row', justifyContent: 'center',
                backgroundColor: INPUT_BG,
                borderWidth: 1, borderColor: INPUT_BORDER,
                shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.04, shadowRadius: 3, elevation: 1,
              }}
              onPress={handleGoogleSignIn}
            >
              <Text style={{ fontSize: 20, marginRight: 12 }}>🔵</Text>
              <Text style={{ fontSize: 16, fontWeight: '500', color: TEXT_PRIMARY }}>
                Continue with Google
              </Text>
            </Pressable>
          </View>

          {/* Sign Up Link */}
          <View style={{ flex: 1, justifyContent: 'flex-end', paddingBottom: 32 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
              <Text style={{ color: TEXT_SECONDARY, fontSize: 15 }}>
                Don't have an account?{' '}
              </Text>
              <Link href="/(auth)/sign-up" asChild>
                <Pressable>
                  <Text style={{ color: PRIMARY, fontWeight: '600', fontSize: 15 }}>
                    Sign Up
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
