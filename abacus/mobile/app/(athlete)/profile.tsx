import { View, Text, ScrollView, Pressable, useColorScheme, Switch, Alert } from 'react-native';
import { Link, router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useAuthStore } from '../../lib/stores';
import { languageNames, setLanguage } from '../../lib/i18n';
import { COLORS, SPORTS, formatDate, getInitials, APP_CONFIG } from '@actra/shared';
import { useState } from 'react';

export default function ProfileScreen() {
  const { t, i18n } = useTranslation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { profile, signOut } = useAuthStore();

  const [showLanguages, setShowLanguages] = useState(false);

  const textColor = isDark ? 'text-white' : 'text-gray-900';
  const subtextColor = isDark ? 'text-gray-400' : 'text-gray-600';
  const cardBg = isDark ? 'bg-gray-800' : 'bg-white';
  const borderColor = isDark ? 'border-gray-700' : 'border-gray-200';

  const handleSignOut = () => {
    Alert.alert(
      t('auth.signOut'),
      'Are you sure you want to sign out?',
      [
        { text: t('common.cancel'), style: 'cancel' },
        { 
          text: t('auth.signOut'), 
          style: 'destructive',
          onPress: async () => {
            await signOut();
            router.replace('/(auth)/welcome');
          }
        },
      ]
    );
  };

  const changeLanguage = async (lang: string) => {
    await setLanguage(lang);
    setShowLanguages(false);
  };

  const MenuItem = ({ 
    icon, 
    title, 
    subtitle,
    onPress,
    rightElement,
    danger = false,
  }: { 
    icon: string; 
    title: string; 
    subtitle?: string;
    onPress?: () => void;
    rightElement?: React.ReactNode;
    danger?: boolean;
  }) => (
    <Pressable 
      className={`flex-row items-center py-4 ${cardBg}`}
      onPress={onPress}
    >
      <View className={`w-10 h-10 rounded-full items-center justify-center mr-4 ${danger ? 'bg-red-500/20' : 'bg-primary/10'}`}>
        <Ionicons name={icon as any} size={20} color={danger ? '#EF4444' : COLORS.primary} />
      </View>
      <View className="flex-1">
        <Text className={`font-medium ${danger ? 'text-red-500' : textColor}`}>{title}</Text>
        {subtitle && <Text className={`text-sm ${subtextColor}`}>{subtitle}</Text>}
      </View>
      {rightElement || (
        <Ionicons name="chevron-forward" size={20} color={isDark ? '#6B7280' : '#9CA3AF'} />
      )}
    </Pressable>
  );

  return (
    <SafeAreaView className="flex-1" edges={['top']}>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-6 pt-4 pb-6">
          <Text className={`text-2xl font-bold ${textColor}`}>{t('profile.title')}</Text>
        </View>

        {/* Profile Card */}
        <View className={`mx-6 ${cardBg} rounded-2xl p-6 mb-6`}>
          <View className="flex-row items-center">
            {profile?.avatar_url ? (
              <Image
                source={{ uri: profile.avatar_url }}
                style={{ width: 80, height: 80, borderRadius: 40 }}
              />
            ) : (
              <View className="w-20 h-20 rounded-full bg-primary items-center justify-center">
                <Text className="text-white text-2xl font-bold">
                  {getInitials(profile?.full_name || 'User')}
                </Text>
              </View>
            )}
            <View className="flex-1 ml-4">
              <Text className={`text-xl font-bold ${textColor}`}>{profile?.full_name}</Text>
              <View className="flex-row items-center mt-1">
                <View className={`px-2 py-0.5 rounded-full ${profile?.role === 'owner' ? 'bg-secondary/20' : 'bg-primary/20'}`}>
                  <Text className={`text-xs font-medium ${profile?.role === 'owner' ? 'text-secondary' : 'text-primary'}`}>
                    {profile?.role?.charAt(0).toUpperCase() + profile?.role?.slice(1)}
                  </Text>
                </View>
              </View>
              {profile?.city && (
                <View className="flex-row items-center mt-2">
                  <Ionicons name="location-outline" size={14} color={isDark ? '#9CA3AF' : '#6B7280'} />
                  <Text className={`ml-1 text-sm ${subtextColor}`}>{profile.city}</Text>
                </View>
              )}
            </View>
            <Link href="/profile/edit" asChild>
              <Pressable className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center">
                <Ionicons name="pencil" size={18} color={COLORS.primary} />
              </Pressable>
            </Link>
          </View>

          {/* Favorite Sports */}
          {profile?.favorite_sports && profile.favorite_sports.length > 0 && (
            <View className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <Text className={`text-sm font-medium ${subtextColor} mb-2`}>
                {t('profile.favoriteSports')}
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {profile.favorite_sports.map((sport) => (
                  <View key={sport} className="flex-row items-center px-3 py-1.5 bg-primary/10 rounded-full">
                    <Text className="mr-1">{SPORTS[sport]?.icon}</Text>
                    <Text className="text-primary text-sm font-medium">{t(`sports.${sport}`)}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {profile?.skill_level && (
            <View className="mt-4">
              <Text className={`text-sm ${subtextColor}`}>
                {t('profile.memberSince', { date: formatDate(profile.created_at) })}
              </Text>
            </View>
          )}
        </View>

        {/* Menu Sections */}
        <View className={`mx-6 ${cardBg} rounded-2xl px-4 mb-6`}>
          <Link href="/profile/favorites" asChild>
            <MenuItem icon="heart" title={t('profile.favorites')} />
          </Link>
          <View className={`h-px ${borderColor}`} />
          <Link href="/notifications" asChild>
            <MenuItem icon="notifications" title={t('profile.notifications')} />
          </Link>
        </View>

        {/* Settings */}
        <View className={`mx-6 ${cardBg} rounded-2xl px-4 mb-6`}>
          <Pressable onPress={() => setShowLanguages(!showLanguages)}>
            <MenuItem 
              icon="language" 
              title={t('profile.language')}
              subtitle={languageNames[i18n.language]}
              rightElement={
                <Ionicons 
                  name={showLanguages ? 'chevron-up' : 'chevron-down'} 
                  size={20} 
                  color={isDark ? '#6B7280' : '#9CA3AF'} 
                />
              }
            />
          </Pressable>
          
          {showLanguages && (
            <View className={`pb-4 border-b ${borderColor}`}>
              {Object.entries(languageNames).map(([code, name]) => (
                <Pressable
                  key={code}
                  className={`flex-row items-center py-3 px-4 ml-14 rounded-lg ${
                    i18n.language === code ? 'bg-primary/10' : ''
                  }`}
                  onPress={() => changeLanguage(code)}
                >
                  <Text className={`flex-1 ${i18n.language === code ? 'text-primary font-medium' : textColor}`}>
                    {name}
                  </Text>
                  {i18n.language === code && (
                    <Ionicons name="checkmark" size={20} color={COLORS.primary} />
                  )}
                </Pressable>
              ))}
            </View>
          )}
          
          <View className={`h-px ${borderColor}`} />
          <MenuItem 
            icon="moon" 
            title={t('profile.darkMode')}
            subtitle="System default"
            rightElement={<Switch value={isDark} disabled />}
          />
        </View>

        {/* About */}
        <View className={`mx-6 ${cardBg} rounded-2xl px-4 mb-6`}>
          <MenuItem icon="help-circle" title={t('profile.help')} />
          <View className={`h-px ${borderColor}`} />
          <MenuItem icon="document-text" title={t('profile.terms')} />
          <View className={`h-px ${borderColor}`} />
          <MenuItem icon="shield-checkmark" title={t('profile.privacy')} />
          <View className={`h-px ${borderColor}`} />
          <MenuItem 
            icon="information-circle" 
            title={t('profile.about')}
            subtitle={`${APP_CONFIG.name} v${APP_CONFIG.version}`}
          />
        </View>

        {/* Sign Out */}
        <View className={`mx-6 ${cardBg} rounded-2xl px-4 mb-8`}>
          <MenuItem 
            icon="log-out" 
            title={t('auth.signOut')} 
            danger 
            onPress={handleSignOut}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}











