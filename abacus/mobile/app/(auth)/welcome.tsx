import { View, Text, Pressable } from 'react-native';
import { Link } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

const PRIMARY = '#2E6F40';
const BG = '#FCF8F8';
const TEXT_PRIMARY = '#1B3A26';
const TEXT_SECONDARY = '#4A6B55';

export default function WelcomeScreen() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: BG }}>
      <View style={{ flex: 1, paddingHorizontal: 24 }}>
        {/* Hero Section */}
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          {/* Logo */}
          <View style={{
            width: 100, height: 100, borderRadius: 28,
            backgroundColor: PRIMARY,
            alignItems: 'center', justifyContent: 'center',
            marginBottom: 28,
            shadowColor: PRIMARY,
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.35,
            shadowRadius: 16,
            elevation: 8,
          }}>
            <Text style={{ fontSize: 52 }}>⚽</Text>
          </View>

          <Text style={{
            fontSize: 38, fontWeight: '800',
            color: TEXT_PRIMARY,
            textAlign: 'center', marginBottom: 8,
            letterSpacing: -0.5,
          }}>
            Actra
          </Text>

          <Text style={{
            fontSize: 17, color: TEXT_SECONDARY,
            textAlign: 'center', marginBottom: 40,
            letterSpacing: 0.3,
          }}>
            Book. Play. Connect.
          </Text>

          {/* Feature highlights */}
          <View style={{ width: '100%', gap: 12, marginBottom: 32 }}>
            <FeatureItem icon="🏟️" title="Find Nearby Venues" />
            <FeatureItem icon="🤝" title="Join Matches" />
            <FeatureItem icon="📅" title="Easy Booking" />
          </View>
        </View>

        {/* Auth Buttons */}
        <View style={{ paddingBottom: 36, gap: 14 }}>
          <Link href="/(auth)/sign-in" asChild>
            <Pressable style={{
              width: '100%', paddingVertical: 17,
              backgroundColor: PRIMARY, borderRadius: 16,
              alignItems: 'center',
              shadowColor: PRIMARY,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 10,
              elevation: 5,
            }}>
              <Text style={{ color: '#FFF', fontSize: 18, fontWeight: '600' }}>
                Sign In
              </Text>
            </Pressable>
          </Link>

          <Link href="/(auth)/sign-up" asChild>
            <Pressable style={{
              width: '100%', paddingVertical: 17,
              borderRadius: 16, alignItems: 'center',
              borderWidth: 2, borderColor: PRIMARY,
              backgroundColor: '#FFFFFF',
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.06,
              shadowRadius: 6,
              elevation: 2,
            }}>
              <Text style={{ color: PRIMARY, fontSize: 18, fontWeight: '600' }}>
                Sign Up
              </Text>
            </Pressable>
          </Link>
        </View>
      </View>
    </SafeAreaView>
  );
}

function FeatureItem({ icon, title }: { icon: string; title: string }) {
  return (
    <View style={{
      flexDirection: 'row', alignItems: 'center',
      padding: 16, borderRadius: 14,
      backgroundColor: '#FFFFFF',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 2,
    }}>
      <View style={{
        width: 48, height: 48, borderRadius: 14,
        backgroundColor: 'rgba(46,111,64,0.1)',
        alignItems: 'center', justifyContent: 'center',
        marginRight: 16,
      }}>
        <Text style={{ fontSize: 24 }}>{icon}</Text>
      </View>
      <Text style={{ fontSize: 16, fontWeight: '600', color: TEXT_PRIMARY }}>
        {title}
      </Text>
    </View>
  );
}
