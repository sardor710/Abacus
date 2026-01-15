import { View, Text, ScrollView, Pressable, useColorScheme, RefreshControl, Dimensions } from 'react-native';
import { Link } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useAuthStore, useNotificationStore } from '../../lib/stores';
import { useHeroAds, useVenues, useMatches } from '../../lib/hooks';
import { COLORS, SPORTS, formatDate, formatTime } from '@actra/shared';
import { useCallback, useEffect, useState, useRef } from 'react';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function HomeScreen() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { profile } = useAuthStore();
  const { unreadCount, subscribeToNotifications, fetchNotifications } = useNotificationStore();

  const { data: heroAds, refetch: refetchAds } = useHeroAds();
  const { data: venues, refetch: refetchVenues } = useVenues();
  const { data: matches, refetch: refetchMatches } = useMatches();

  const [refreshing, setRefreshing] = useState(false);
  const [activeAdIndex, setActiveAdIndex] = useState(0);
  const scrollRef = useRef<ScrollView>(null);

  const textColor = isDark ? 'text-white' : 'text-gray-900';
  const subtextColor = isDark ? 'text-gray-400' : 'text-gray-600';
  const cardBg = isDark ? 'bg-gray-800' : 'bg-white';

  useEffect(() => {
    subscribeToNotifications();
    fetchNotifications();
  }, []);

  // Auto-scroll hero ads
  useEffect(() => {
    if (!heroAds?.length) return;
    
    const interval = setInterval(() => {
      setActiveAdIndex((prev) => {
        const next = (prev + 1) % heroAds.length;
        scrollRef.current?.scrollTo({ x: next * (SCREEN_WIDTH - 48), animated: true });
        return next;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [heroAds?.length]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refetchAds(), refetchVenues(), refetchMatches()]);
    setRefreshing(false);
  }, []);

  const firstName = profile?.full_name?.split(' ')[0] || 'Athlete';

  return (
    <SafeAreaView className="flex-1" edges={['top']}>
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
      >
        {/* Header */}
        <View className="px-6 pt-4 pb-6 flex-row items-center justify-between">
          <View>
            <Text className={`text-2xl font-bold ${textColor}`}>
              {t('home.greeting', { name: firstName })}
            </Text>
            <Text className={subtextColor}>{t('home.findYourGame')}</Text>
          </View>
          <Link href="/notifications" asChild>
            <Pressable className="w-12 h-12 rounded-full bg-primary/10 items-center justify-center">
              <Ionicons name="notifications" size={24} color={COLORS.primary} />
              {unreadCount > 0 && (
                <View className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 items-center justify-center">
                  <Text className="text-white text-xs font-bold">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </Text>
                </View>
              )}
            </Pressable>
          </Link>
        </View>

        {/* Hero Ads Carousel */}
        {heroAds && heroAds.length > 0 && (
          <View className="mb-6">
            <ScrollView
              ref={scrollRef}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              className="px-6"
              contentContainerStyle={{ gap: 12 }}
              onMomentumScrollEnd={(e) => {
                const index = Math.round(e.nativeEvent.contentOffset.x / (SCREEN_WIDTH - 48));
                setActiveAdIndex(index);
              }}
            >
              {heroAds.map((ad) => (
                <Pressable
                  key={ad.id}
                  className="rounded-2xl overflow-hidden"
                  style={{ width: SCREEN_WIDTH - 48, height: 180 }}
                >
                  <Image
                    source={{ uri: ad.image_url }}
                    style={{ width: '100%', height: '100%' }}
                    contentFit="cover"
                  />
                  <View className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/70">
                    <Text className="text-white font-bold text-lg">{ad.title}</Text>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
            {/* Dots indicator */}
            <View className="flex-row justify-center mt-3 gap-2">
              {heroAds.map((_, index) => (
                <View
                  key={index}
                  className={`h-2 rounded-full ${
                    index === activeAdIndex ? 'w-6 bg-primary' : 'w-2 bg-gray-300'
                  }`}
                />
              ))}
            </View>
          </View>
        )}

        {/* Popular Sports */}
        <View className="px-6 mb-6">
          <Text className={`text-lg font-bold ${textColor} mb-4`}>
            {t('home.popularSports')}
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row gap-3">
              {Object.entries(SPORTS).map(([key, sport]) => (
                <Link key={key} href={`/venues?sport=${key}`} asChild>
                  <Pressable 
                    className={`${cardBg} px-5 py-4 rounded-2xl items-center active:opacity-80`}
                    style={{ minWidth: 80 }}
                  >
                    <Text className="text-3xl mb-2">{sport.icon}</Text>
                    <Text className={`text-sm font-medium ${textColor}`}>
                      {t(`sports.${key}`)}
                    </Text>
                  </Pressable>
                </Link>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Nearby Venues */}
        <View className="px-6 mb-6">
          <View className="flex-row items-center justify-between mb-4">
            <Text className={`text-lg font-bold ${textColor}`}>
              {t('home.nearbyVenues')}
            </Text>
            <Link href="/venues" asChild>
              <Pressable>
                <Text className="text-primary font-medium">{t('common.seeAll')}</Text>
              </Pressable>
            </Link>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row gap-4">
              {venues?.slice(0, 5).map((venue) => (
                <Link key={venue.id} href={`/venue/${venue.id}`} asChild>
                  <Pressable className={`${cardBg} rounded-2xl overflow-hidden active:opacity-80`} style={{ width: 200 }}>
                    <Image
                      source={{ uri: venue.images?.[0] || 'https://via.placeholder.com/200x120' }}
                      style={{ width: 200, height: 120 }}
                      contentFit="cover"
                    />
                    <View className="p-3">
                      <Text className={`font-semibold ${textColor}`} numberOfLines={1}>
                        {venue.name}
                      </Text>
                      <View className="flex-row items-center mt-1">
                        <Ionicons name="location-outline" size={14} color={isDark ? '#9CA3AF' : '#6B7280'} />
                        <Text className={`ml-1 text-sm ${subtextColor}`} numberOfLines={1}>
                          {venue.address}
                        </Text>
                      </View>
                    </View>
                  </Pressable>
                </Link>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Upcoming Matches */}
        <View className="px-6 mb-8">
          <View className="flex-row items-center justify-between mb-4">
            <Text className={`text-lg font-bold ${textColor}`}>
              {t('home.upcomingMatches')}
            </Text>
            <Link href="/matches" asChild>
              <Pressable>
                <Text className="text-primary font-medium">{t('common.seeAll')}</Text>
              </Pressable>
            </Link>
          </View>
          <View className="space-y-3">
            {matches?.slice(0, 3).map((match) => (
              <Link key={match.id} href={`/match/${match.id}`} asChild>
                <Pressable className={`${cardBg} p-4 rounded-2xl flex-row items-center active:opacity-80`}>
                  <View 
                    className="w-12 h-12 rounded-full items-center justify-center mr-4"
                    style={{ backgroundColor: SPORTS[match.sport]?.color + '20' }}
                  >
                    <Text className="text-2xl">{SPORTS[match.sport]?.icon}</Text>
                  </View>
                  <View className="flex-1">
                    <Text className={`font-semibold ${textColor}`}>
                      {t(`sports.${match.sport}`)}
                    </Text>
                    <Text className={`text-sm ${subtextColor}`}>
                      {formatDate(match.date_time)} • {formatTime(match.date_time)}
                    </Text>
                  </View>
                  <View className="items-end">
                    <View className={`px-2 py-1 rounded-full ${match.status === 'open' ? 'bg-green-500/20' : 'bg-orange-500/20'}`}>
                      <Text className={`text-xs font-medium ${match.status === 'open' ? 'text-green-600' : 'text-orange-600'}`}>
                        {t(`matches.status.${match.status}`)}
                      </Text>
                    </View>
                    <Text className={`text-sm ${subtextColor} mt-1`}>
                      {t('matches.currentPlayers', { current: match.current_players, max: match.max_players })}
                    </Text>
                  </View>
                </Pressable>
              </Link>
            ))}
            {(!matches || matches.length === 0) && (
              <View className={`${cardBg} p-6 rounded-2xl items-center`}>
                <Ionicons name="people-outline" size={48} color={isDark ? '#6B7280' : '#9CA3AF'} />
                <Text className={`${subtextColor} mt-2 text-center`}>
                  {t('matches.noMatches')}
                </Text>
                <Link href="/matches/create" asChild>
                  <Pressable className="mt-4 px-6 py-2 bg-primary rounded-full">
                    <Text className="text-white font-medium">{t('matches.createMatch')}</Text>
                  </Pressable>
                </Link>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}










