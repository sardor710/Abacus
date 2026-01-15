import { View, Text, Pressable, useColorScheme } from 'react-native';
import { Link } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function WelcomeScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? '#000' : '#F5F5F7' }}>
      <View style={{ flex: 1, paddingHorizontal: 24 }}>
        {/* Hero Section */}
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          {/* Logo/Brand */}
          <View style={{ 
            width: 96, 
            height: 96, 
            borderRadius: 24, 
            backgroundColor: '#007AFF', 
            alignItems: 'center', 
            justifyContent: 'center', 
            marginBottom: 24 
          }}>
            <Text style={{ fontSize: 48 }}>⚽</Text>
          </View>

          <Text style={{ 
            fontSize: 36, 
            fontWeight: 'bold', 
            color: isDark ? '#FFF' : '#111',
            textAlign: 'center',
            marginBottom: 8
          }}>
            Actra
          </Text>
          
          <Text style={{ 
            fontSize: 18, 
            color: isDark ? '#AAA' : '#666',
            textAlign: 'center',
            marginBottom: 32
          }}>
            Book. Play. Connect.
          </Text>

          {/* Feature highlights */}
          <View style={{ width: '100%', gap: 16, marginBottom: 32 }}>
            <FeatureItem icon="🏟️" title="Find Nearby Venues" isDark={isDark} />
            <FeatureItem icon="🤝" title="Join Matches" isDark={isDark} />
            <FeatureItem icon="📅" title="Easy Booking" isDark={isDark} />
          </View>
        </View>

        {/* Auth Buttons */}
        <View style={{ paddingBottom: 32, gap: 16 }}>
          <Link href="/(auth)/sign-in" asChild>
            <Pressable style={{ 
              width: '100%', 
              paddingVertical: 16, 
              backgroundColor: '#007AFF', 
              borderRadius: 16, 
              alignItems: 'center' 
            }}>
              <Text style={{ color: '#FFF', fontSize: 18, fontWeight: '600' }}>
                Sign In
              </Text>
            </Pressable>
          </Link>

          <Link href="/(auth)/sign-up" asChild>
            <Pressable style={{ 
              width: '100%', 
              paddingVertical: 16, 
              borderRadius: 16, 
              alignItems: 'center',
              borderWidth: 2,
              borderColor: '#007AFF',
            }}>
              <Text style={{ color: '#007AFF', fontSize: 18, fontWeight: '600' }}>
                Sign Up
              </Text>
            </Pressable>
          </Link>
        </View>
      </View>
    </SafeAreaView>
  );
}

function FeatureItem({ icon, title, isDark }: { icon: string; title: string; isDark: boolean }) {
  return (
    <View style={{ 
      flexDirection: 'row', 
      alignItems: 'center', 
      padding: 16, 
      borderRadius: 12, 
      backgroundColor: isDark ? '#1C1C1E' : '#FFF' 
    }}>
      <View style={{ 
        width: 48, 
        height: 48, 
        borderRadius: 24, 
        backgroundColor: 'rgba(0,122,255,0.1)', 
        alignItems: 'center', 
        justifyContent: 'center', 
        marginRight: 16 
      }}>
        <Text style={{ fontSize: 24 }}>{icon}</Text>
      </View>
      <Text style={{ fontSize: 16, fontWeight: '500', color: isDark ? '#FFF' : '#111' }}>
        {title}
      </Text>
    </View>
  );
}
