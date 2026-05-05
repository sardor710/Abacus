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

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export default function SignUpScreen() {
  const { signUp, signInWithGoogle, isLoading } = useAuthStore();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const validateForm = (): boolean => {
    if (!fullName.trim()) {
      Alert.alert('Validation', 'Please enter your full name.');
      return false;
    }
    if (!isValidEmail(email)) {
      Alert.alert('Validation', 'Please enter a valid email address.');
      return false;
    }
    if (password.length < 6) {
      Alert.alert('Validation', 'Password must be at least 6 characters.');
      return false;
    }
    if (password !== confirmPassword) {
      Alert.alert('Validation', 'Passwords do not match.');
      return false;
    }
    if (!agreedToTerms) {
      Alert.alert('Validation', 'Please agree to the Terms of Service.');
      return false;
    }
    return true;
  };

  const handleSignUp = async () => {
    if (!validateForm()) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const { error } = await signUp(email, password, fullName);

    if (error) {
      Alert.alert('Error', 'Failed to create account. Please try again.');
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace('/(athlete)');
  };

  const handleGoogleSignIn = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const { error } = await signInWithGoogle();
    if (error) {
      Alert.alert('Error', error.message);
    }
  };

  const inputStyle = {
    backgroundColor: INPUT_BG,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    color: TEXT_PRIMARY,
    borderWidth: 1,
    borderColor: INPUT_BORDER,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 } as const,
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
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
          <View style={{ paddingTop: 16, paddingBottom: 24 }}>
            <Link href="/(auth)/welcome" asChild>
              <Pressable style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 2, marginLeft: -4 }}>
                <Ionicons name="arrow-back" size={22} color={TEXT_PRIMARY} />
              </Pressable>
            </Link>
          </View>

          {/* Title */}
          <View style={{ marginBottom: 28 }}>
            <Text style={{ fontSize: 28, fontWeight: '700', color: TEXT_PRIMARY, marginBottom: 6 }}>
              Create Account
            </Text>
            <Text style={{ fontSize: 15, color: TEXT_SECONDARY }}>
              Join the Actra sports community
            </Text>
          </View>

          {/* Form */}
          <View style={{ gap: 16 }}>
            {/* Full Name */}
            <View>
              <Text style={{ fontSize: 13, fontWeight: '600', color: TEXT_SECONDARY, marginBottom: 8 }}>
                Full Name
              </Text>
              <TextInput
                style={inputStyle}
                placeholder="John Doe"
                placeholderTextColor="#A0AFA6"
                value={fullName}
                onChangeText={setFullName}
                autoComplete="name"
              />
            </View>

            {/* Email */}
            <View>
              <Text style={{ fontSize: 13, fontWeight: '600', color: TEXT_SECONDARY, marginBottom: 8 }}>
                Email
              </Text>
              <TextInput
                style={inputStyle}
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
                  style={{ flex: 1, paddingHorizontal: 16, paddingVertical: 16, fontSize: 16, color: TEXT_PRIMARY }}
                  placeholder="••••••••"
                  placeholderTextColor="#A0AFA6"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoComplete="new-password"
                />
                <Pressable style={{ paddingHorizontal: 16 }} onPress={() => setShowPassword(!showPassword)}>
                  <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={20} color="#A0AFA6" />
                </Pressable>
              </View>
            </View>

            {/* Confirm Password */}
            <View>
              <Text style={{ fontSize: 13, fontWeight: '600', color: TEXT_SECONDARY, marginBottom: 8 }}>
                Confirm Password
              </Text>
              <TextInput
                style={inputStyle}
                placeholder="••••••••"
                placeholderTextColor="#A0AFA6"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showPassword}
                autoComplete="new-password"
              />
            </View>

            {/* Terms Checkbox */}
            <Pressable
              style={{ flexDirection: 'row', alignItems: 'flex-start', paddingTop: 4 }}
              onPress={() => setAgreedToTerms(!agreedToTerms)}
            >
              <View
                style={{
                  width: 24, height: 24, borderRadius: 8,
                  marginRight: 12, alignItems: 'center', justifyContent: 'center',
                  backgroundColor: agreedToTerms ? PRIMARY : 'transparent',
                  borderWidth: agreedToTerms ? 0 : 2,
                  borderColor: INPUT_BORDER,
                }}
              >
                {agreedToTerms && (
                  <Ionicons name="checkmark" size={16} color="#fff" />
                )}
              </View>
              <Text style={{ flex: 1, fontSize: 14, color: TEXT_SECONDARY, lineHeight: 20 }}>
                I agree to the Terms of Service and Privacy Policy
              </Text>
            </Pressable>
          </View>

          {/* Sign Up Button */}
          <View style={{ marginTop: 28, gap: 16 }}>
            <Pressable
              style={{
                width: '100%', paddingVertical: 16,
                backgroundColor: PRIMARY, borderRadius: 14,
                alignItems: 'center',
                opacity: isLoading || !agreedToTerms ? 0.5 : 1,
                shadowColor: PRIMARY, shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
              }}
              onPress={handleSignUp}
              disabled={isLoading || !agreedToTerms}
            >
              <Text style={{ color: '#FFFFFF', fontSize: 17, fontWeight: '600' }}>
                {isLoading ? 'Creating Account...' : 'Sign Up'}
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

          {/* Sign In Link */}
          <View style={{ flex: 1, justifyContent: 'flex-end', paddingBottom: 32, minHeight: 80 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
              <Text style={{ color: TEXT_SECONDARY, fontSize: 15 }}>
                Already have an account?{' '}
              </Text>
              <Link href="/(auth)/sign-in" asChild>
                <Pressable>
                  <Text style={{ color: PRIMARY, fontWeight: '600', fontSize: 15 }}>
                    Sign In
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
