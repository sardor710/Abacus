import { useState } from 'react';
import { View, Text, ScrollView, Pressable, useColorScheme, Dimensions, Alert } from 'react-native';
import { useLocalSearchParams, Link, router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { useVenue, useToggleFavorite, useFavoriteVenues } from '../../lib/hooks';
import { COLORS, SPORTS, formatCurrency } from '@actra/shared';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function VenueDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const { data: venue, isLoading } = useVenue(id);
  const { data: favorites } = useFavoriteVenues();
  const toggleFavorite = useToggleFavorite();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedCourtId, setSelectedCourtId] = useState<string | null>(null);

  const isFavorite = favorites?.some((f) => f.id === id);

  const textColor = isDark ? 'text-white' : 'text-gray-900';
  const subtextColor = isDark ? 'text-gray-400' : 'text-gray-600';
  const cardBg = isDark ? 'bg-gray-800' : 'bg-white';

  const handleToggleFavorite = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await toggleFavorite.mutateAsync({ venueId: id, isFavorite: !!isFavorite });
  };

  const handleBookCourt = (courtId: string) => {
    router.push(`/booking/create?venueId=${id}&courtId=${courtId}`);
  };

  if (isLoading || !venue) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center">
        <Text className={textColor}>{t('common.loading')}</Text>
      </SafeAreaView>
    );
  }

  return (
    <View className="flex-1">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Image Carousel */}
        <View className="relative">
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
              setActiveImageIndex(index);
            }}
          >
            {(venue.images?.length ? venue.images : ['https://via.placeholder.com/400x250']).map((image, index) => (
              <Image
                key={index}
                source={{ uri: image }}
                style={{ width: SCREEN_WIDTH, height: 280 }}
                contentFit="cover"
              />
            ))}
          </ScrollView>

          {/* Back Button */}
          <SafeAreaView className="absolute top-0 left-0 right-0" edges={['top']}>
            <View className="flex-row items-center justify-between px-4 pt-2">
              <Pressable
                className="w-10 h-10 rounded-full bg-black/30 items-center justify-center"
                onPress={() => router.back()}
              >
                <Ionicons name="arrow-back" size={24} color="#fff" />
              </Pressable>
              <View className="flex-row gap-3">
                <Pressable
                  className="w-10 h-10 rounded-full bg-black/30 items-center justify-center"
                  onPress={handleToggleFavorite}
                >
                  <Ionicons 
                    name={isFavorite ? 'heart' : 'heart-outline'} 
                    size={24} 
                    color={isFavorite ? '#EF4444' : '#fff'} 
                  />
                </Pressable>
                <Pressable className="w-10 h-10 rounded-full bg-black/30 items-center justify-center">
                  <Ionicons name="share-outline" size={24} color="#fff" />
                </Pressable>
              </View>
            </View>
          </SafeAreaView>

          {/* Image Indicators */}
          {venue.images && venue.images.length > 1 && (
            <View className="absolute bottom-4 left-0 right-0 flex-row justify-center gap-2">
              {venue.images.map((_, index) => (
                <View
                  key={index}
                  className={`h-2 rounded-full ${
                    index === activeImageIndex ? 'w-6 bg-white' : 'w-2 bg-white/50'
                  }`}
                />
              ))}
            </View>
          )}
        </View>

        {/* Content */}
        <View className="px-6 pt-6 pb-32">
          {/* Header */}
          <View className="flex-row items-start justify-between mb-4">
            <View className="flex-1">
              <Text className={`text-2xl font-bold ${textColor}`}>{venue.name}</Text>
              <View className="flex-row items-center mt-2">
                <Ionicons name="location-outline" size={16} color={isDark ? '#9CA3AF' : '#6B7280'} />
                <Text className={`ml-1 ${subtextColor}`}>{venue.address}</Text>
              </View>
            </View>
            {venue.status === 'approved' && (
              <View className="flex-row items-center bg-green-500/20 px-3 py-1.5 rounded-full">
                <Ionicons name="checkmark-circle" size={16} color="#22C55E" />
                <Text className="text-green-600 text-sm ml-1 font-medium">Verified</Text>
              </View>
            )}
          </View>

          {/* Opening Hours */}
          <View className={`${cardBg} rounded-xl p-4 mb-4`}>
            <View className="flex-row items-center">
              <Ionicons name="time-outline" size={20} color={COLORS.primary} />
              <Text className={`ml-2 font-medium ${textColor}`}>{t('venues.openingHours')}</Text>
            </View>
            <Text className={`mt-2 ${subtextColor}`}>
              {venue.opening_time?.slice(0, 5)} - {venue.closing_time?.slice(0, 5)}
            </Text>
          </View>

          {/* About */}
          {venue.description && (
            <View className="mb-6">
              <Text className={`text-lg font-bold ${textColor} mb-2`}>{t('venues.about')}</Text>
              <Text className={subtextColor}>{venue.description}</Text>
            </View>
          )}

          {/* Amenities */}
          {venue.amenities && venue.amenities.length > 0 && (
            <View className="mb-6">
              <Text className={`text-lg font-bold ${textColor} mb-3`}>{t('venues.amenities')}</Text>
              <View className="flex-row flex-wrap gap-2">
                {venue.amenities.map((amenity, index) => (
                  <View key={index} className={`${cardBg} px-4 py-2 rounded-full flex-row items-center`}>
                    <Ionicons name="checkmark-circle" size={16} color={COLORS.secondary} />
                    <Text className={`ml-2 ${textColor}`}>{amenity}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Courts */}
          <View className="mb-6">
            <Text className={`text-lg font-bold ${textColor} mb-3`}>{t('venues.courts')}</Text>
            <View className="space-y-3">
              {venue.courts?.map((court) => {
                const sportConfig = SPORTS[court.sport_type];
                return (
                  <Pressable
                    key={court.id}
                    className={`${cardBg} rounded-xl p-4 ${
                      selectedCourtId === court.id ? 'border-2 border-primary' : ''
                    }`}
                    onPress={() => setSelectedCourtId(court.id)}
                  >
                    <View className="flex-row items-center justify-between">
                      <View className="flex-row items-center flex-1">
                        <View 
                          className="w-12 h-12 rounded-full items-center justify-center mr-3"
                          style={{ backgroundColor: sportConfig?.color + '20' }}
                        >
                          <Text className="text-2xl">{sportConfig?.icon}</Text>
                        </View>
                        <View className="flex-1">
                          <Text className={`font-semibold ${textColor}`}>{court.name}</Text>
                          <View className="flex-row items-center mt-1">
                            <Text className={`text-sm ${subtextColor}`}>
                              {t(`sports.${court.sport_type}`)}
                            </Text>
                            {court.is_indoor && (
                              <View className="ml-2 px-2 py-0.5 bg-blue-500/20 rounded-full">
                                <Text className="text-xs text-blue-500">{t('venues.indoor')}</Text>
                              </View>
                            )}
                          </View>
                        </View>
                      </View>
                      <View className="items-end">
                        <Text className="text-primary font-bold text-lg">
                          {formatCurrency(court.base_price)}
                        </Text>
                        <Text className={`text-xs ${subtextColor}`}>{t('venues.perHour')}</Text>
                      </View>
                    </View>
                    {selectedCourtId === court.id && (
                      <Pressable
                        className="mt-4 bg-primary py-3 rounded-xl items-center"
                        onPress={() => handleBookCourt(court.id)}
                      >
                        <Text className="text-white font-semibold">{t('venues.bookNow')}</Text>
                      </Pressable>
                    )}
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Contact */}
          {(venue.contact_phone || venue.contact_email) && (
            <View className="mb-6">
              <Text className={`text-lg font-bold ${textColor} mb-3`}>{t('venues.contact')}</Text>
              <View className={`${cardBg} rounded-xl p-4 space-y-3`}>
                {venue.contact_phone && (
                  <View className="flex-row items-center">
                    <Ionicons name="call-outline" size={20} color={COLORS.primary} />
                    <Text className={`ml-3 ${textColor}`}>{venue.contact_phone}</Text>
                  </View>
                )}
                {venue.contact_email && (
                  <View className="flex-row items-center">
                    <Ionicons name="mail-outline" size={20} color={COLORS.primary} />
                    <Text className={`ml-3 ${textColor}`}>{venue.contact_email}</Text>
                  </View>
                )}
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Bottom CTA */}
      <View 
        className={`absolute bottom-0 left-0 right-0 ${cardBg} px-6 py-4 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'}`}
        style={{ paddingBottom: 34 }}
      >
        <View className="flex-row items-center justify-between">
          <View>
            <Text className={`text-sm ${subtextColor}`}>Starting from</Text>
            <Text className={`text-xl font-bold ${textColor}`}>
              {formatCurrency(venue.courts?.[0]?.base_price || 0)}
              <Text className={`text-sm font-normal ${subtextColor}`}> {t('venues.perHour')}</Text>
            </Text>
          </View>
          <Pressable 
            className="bg-primary px-8 py-4 rounded-xl"
            onPress={() => {
              if (selectedCourtId) {
                handleBookCourt(selectedCourtId);
              } else if (venue.courts?.[0]) {
                handleBookCourt(venue.courts[0].id);
              }
            }}
          >
            <Text className="text-white font-semibold text-lg">{t('venues.bookNow')}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}











