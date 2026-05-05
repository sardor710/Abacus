import { useState, useCallback } from 'react';
import { View, Text, TextInput, ScrollView, Pressable, useColorScheme, RefreshControl, FlatList } from 'react-native';
import { Link, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useVenues } from '../../lib/hooks';
import { COLORS, SPORTS, SportType, Venue } from '@actra/shared';

export default function VenuesScreen() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const params = useLocalSearchParams<{ sport?: string }>();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSport, setSelectedSport] = useState<SportType | undefined>(
    params.sport as SportType | undefined
  );

  const { data: venues, isLoading, refetch } = useVenues({
    search: searchQuery,
    sport: selectedSport,
  });

  const [refreshing, setRefreshing] = useState(false);

  const textColor = isDark ? 'text-white' : 'text-gray-900';
  const subtextColor = isDark ? 'text-gray-400' : 'text-gray-600';
  const cardBg = isDark ? 'bg-gray-800' : 'bg-white';
  const inputBg = isDark ? 'bg-gray-800' : 'bg-gray-100';

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const renderVenueCard = ({ item: venue }: { item: Venue }) => (
    <Link href={`/venue/${venue.id}`} asChild>
      <Pressable className={`${cardBg} rounded-2xl overflow-hidden mb-4 mx-6 active:opacity-80`}>
        <Image
          source={{ uri: venue.images?.[0] || 'https://via.placeholder.com/400x200' }}
          style={{ width: '100%', height: 160 }}
          contentFit="cover"
        />
        <View className="p-4">
          <View className="flex-row items-start justify-between">
            <View className="flex-1">
              <Text className={`font-bold text-lg ${textColor}`}>{venue.name}</Text>
              <View className="flex-row items-center mt-1">
                <Ionicons name="location-outline" size={16} color={isDark ? '#9CA3AF' : '#6B7280'} />
                <Text className={`ml-1 ${subtextColor}`} numberOfLines={1}>
                  {venue.address}
                </Text>
              </View>
            </View>
            {venue.status === 'approved' && (
              <View className="flex-row items-center bg-green-500/20 px-2 py-1 rounded-full">
                <Ionicons name="checkmark-circle" size={14} color="#22C55E" />
                <Text className="text-green-600 text-xs ml-1 font-medium">Verified</Text>
              </View>
            )}
          </View>
          
          {/* Amenities */}
          {venue.amenities && venue.amenities.length > 0 && (
            <View className="flex-row flex-wrap mt-3 gap-2">
              {venue.amenities.slice(0, 3).map((amenity, index) => (
                <View key={index} className={`px-2 py-1 rounded-full ${isDark ? 'bg-gray-700' : 'bg-gray-100'}`}>
                  <Text className={`text-xs ${subtextColor}`}>{amenity}</Text>
                </View>
              ))}
              {venue.amenities.length > 3 && (
                <View className={`px-2 py-1 rounded-full ${isDark ? 'bg-gray-700' : 'bg-gray-100'}`}>
                  <Text className={`text-xs ${subtextColor}`}>+{venue.amenities.length - 3}</Text>
                </View>
              )}
            </View>
          )}

          {/* Time & CTA */}
          <View className="flex-row items-center justify-between mt-4">
            <View className="flex-row items-center">
              <Ionicons name="time-outline" size={16} color={isDark ? '#9CA3AF' : '#6B7280'} />
              <Text className={`ml-1 text-sm ${subtextColor}`}>
                {venue.opening_time?.slice(0, 5)} - {venue.closing_time?.slice(0, 5)}
              </Text>
            </View>
            <View className="bg-primary px-4 py-2 rounded-full">
              <Text className="text-white font-medium text-sm">{t('venues.bookNow')}</Text>
            </View>
          </View>
        </View>
      </Pressable>
    </Link>
  );

  return (
    <SafeAreaView className="flex-1" edges={['top']}>
      {/* Header */}
      <View className="px-6 pt-4 pb-4">
        <Text className={`text-2xl font-bold ${textColor}`}>{t('venues.title')}</Text>
      </View>

      {/* Search Bar */}
      <View className="px-6 mb-4">
        <View className={`${inputBg} rounded-xl flex-row items-center px-4`}>
          <Ionicons name="search" size={20} color={isDark ? '#6B7280' : '#9CA3AF'} />
          <TextInput
            className={`flex-1 py-3 px-3 text-base ${textColor}`}
            placeholder={t('venues.searchPlaceholder')}
            placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color={isDark ? '#6B7280' : '#9CA3AF'} />
            </Pressable>
          )}
        </View>
      </View>

      {/* Sport Filters */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        className="px-6 mb-4"
        contentContainerStyle={{ gap: 8 }}
      >
        <Pressable
          className={`px-4 py-2 rounded-full ${
            !selectedSport ? 'bg-primary' : isDark ? 'bg-gray-800' : 'bg-gray-100'
          }`}
          onPress={() => setSelectedSport(undefined)}
        >
          <Text className={`font-medium ${!selectedSport ? 'text-white' : textColor}`}>
            {t('common.all')}
          </Text>
        </Pressable>
        {Object.entries(SPORTS).map(([key, sport]) => (
          <Pressable
            key={key}
            className={`px-4 py-2 rounded-full flex-row items-center ${
              selectedSport === key ? 'bg-primary' : isDark ? 'bg-gray-800' : 'bg-gray-100'
            }`}
            onPress={() => setSelectedSport(key as SportType)}
          >
            <Text className="mr-2">{sport.icon}</Text>
            <Text className={`font-medium ${selectedSport === key ? 'text-white' : textColor}`}>
              {t(`sports.${key}`)}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Venues List */}
      <FlatList
        data={venues}
        renderItem={renderVenueCard}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center py-20">
            <Ionicons name="location-outline" size={64} color={isDark ? '#6B7280' : '#9CA3AF'} />
            <Text className={`${subtextColor} mt-4 text-center`}>
              {t('common.noResults')}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}











