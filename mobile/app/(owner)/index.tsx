import { useState, useCallback } from 'react';
import { View, Text, ScrollView, Pressable, useColorScheme, RefreshControl } from 'react-native';
import { Link } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useAuthStore, useNotificationStore } from '../../lib/stores';
import { useMyVenues, useVenueBookings, useVenueRevenue, useVenueOccupancy } from '../../lib/hooks';
import { COLORS, formatCurrency, formatDate, formatTime } from '@actra/shared';
import { format } from 'date-fns';

export default function OwnerDashboardScreen() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { profile } = useAuthStore();
  const { unreadCount } = useNotificationStore();

  const { data: venues, refetch: refetchVenues } = useMyVenues();
  const primaryVenue = venues?.[0];
  
  const { data: todaysBookings, refetch: refetchBookings } = useVenueBookings(
    primaryVenue?.id || '',
    new Date()
  );
  const { data: weeklyRevenue } = useVenueRevenue(primaryVenue?.id || '', 'week');
  const { data: occupancy } = useVenueOccupancy(primaryVenue?.id || '');

  const [refreshing, setRefreshing] = useState(false);

  const textColor = isDark ? 'text-white' : 'text-gray-900';
  const subtextColor = isDark ? 'text-gray-400' : 'text-gray-600';
  const cardBg = isDark ? 'bg-gray-800' : 'bg-white';

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refetchVenues(), refetchBookings()]);
    setRefreshing(false);
  }, [refetchVenues, refetchBookings]);

  const firstName = profile?.full_name?.split(' ')[0] || 'Owner';

  return (
    <SafeAreaView className="flex-1" edges={['top']}>
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.secondary} />
        }
      >
        {/* Header */}
        <View className="px-6 pt-4 pb-6 flex-row items-center justify-between">
          <View>
            <Text className={`text-2xl font-bold ${textColor}`}>
              {t('home.greeting', { name: firstName })}
            </Text>
            <Text className={subtextColor}>{t('owner.dashboard')}</Text>
          </View>
          <Link href="/notifications" asChild>
            <Pressable className="w-12 h-12 rounded-full bg-secondary/10 items-center justify-center">
              <Ionicons name="notifications" size={24} color={COLORS.secondary} />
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

        {/* Quick Stats */}
        <View className="flex-row px-6 gap-4 mb-6">
          <View className={`flex-1 ${cardBg} rounded-xl p-4`}>
            <View className="flex-row items-center justify-between mb-2">
              <Ionicons name="cash" size={24} color={COLORS.secondary} />
              <Text className={`text-xs ${subtextColor}`}>This Week</Text>
            </View>
            <Text className={`text-2xl font-bold ${textColor}`}>
              {formatCurrency(weeklyRevenue?.total || 0)}
            </Text>
            <Text className={`text-sm ${subtextColor}`}>{t('owner.analytics.revenueThisWeek')}</Text>
          </View>
          
          <View className={`flex-1 ${cardBg} rounded-xl p-4`}>
            <View className="flex-row items-center justify-between mb-2">
              <Ionicons name="pie-chart" size={24} color={COLORS.primary} />
              <Text className={`text-xs ${subtextColor}`}>This Week</Text>
            </View>
            <Text className={`text-2xl font-bold ${textColor}`}>
              {occupancy?.rate || 0}%
            </Text>
            <Text className={`text-sm ${subtextColor}`}>{t('owner.analytics.occupancyRate')}</Text>
          </View>
        </View>

        {/* My Venues */}
        <View className="px-6 mb-6">
          <View className="flex-row items-center justify-between mb-4">
            <Text className={`text-lg font-bold ${textColor}`}>{t('owner.myVenues')}</Text>
            <Link href="/owner/venues/create" asChild>
              <Pressable className="flex-row items-center">
                <Ionicons name="add" size={20} color={COLORS.secondary} />
                <Text className="text-secondary font-medium ml-1">{t('owner.addVenue')}</Text>
              </Pressable>
            </Link>
          </View>
          
          {venues?.map((venue) => (
            <Link key={venue.id} href={`/owner/venue/${venue.id}`} asChild>
              <Pressable className={`${cardBg} rounded-xl overflow-hidden mb-3 active:opacity-80`}>
                <View className="flex-row">
                  <Image
                    source={{ uri: venue.images?.[0] || 'https://via.placeholder.com/100' }}
                    style={{ width: 100, height: 100 }}
                    contentFit="cover"
                  />
                  <View className="flex-1 p-4">
                    <View className="flex-row items-start justify-between">
                      <Text className={`font-bold ${textColor}`} numberOfLines={1}>
                        {venue.name}
                      </Text>
                      <View className={`px-2 py-0.5 rounded-full ${
                        venue.status === 'approved' 
                          ? 'bg-green-500/20' 
                          : venue.status === 'pending'
                            ? 'bg-yellow-500/20'
                            : 'bg-red-500/20'
                      }`}>
                        <Text className={`text-xs font-medium ${
                          venue.status === 'approved' 
                            ? 'text-green-600' 
                            : venue.status === 'pending'
                              ? 'text-yellow-600'
                              : 'text-red-600'
                        }`}>
                          {t(`owner.venueStatus.${venue.status}`)}
                        </Text>
                      </View>
                    </View>
                    <Text className={`text-sm ${subtextColor} mt-1`} numberOfLines={1}>
                      {venue.address}
                    </Text>
                    <View className="flex-row items-center mt-2">
                      <Ionicons name="time-outline" size={14} color={isDark ? '#9CA3AF' : '#6B7280'} />
                      <Text className={`text-xs ${subtextColor} ml-1`}>
                        {venue.opening_time?.slice(0, 5)} - {venue.closing_time?.slice(0, 5)}
                      </Text>
                    </View>
                  </View>
                </View>
              </Pressable>
            </Link>
          ))}

          {(!venues || venues.length === 0) && (
            <View className={`${cardBg} p-6 rounded-xl items-center`}>
              <Ionicons name="business-outline" size={48} color={isDark ? '#6B7280' : '#9CA3AF'} />
              <Text className={`${subtextColor} mt-2 text-center`}>
                No venues yet. Add your first venue!
              </Text>
              <Link href="/owner/venues/create" asChild>
                <Pressable className="mt-4 px-6 py-2 bg-secondary rounded-full">
                  <Text className="text-white font-medium">{t('owner.addVenue')}</Text>
                </Pressable>
              </Link>
            </View>
          )}
        </View>

        {/* Today's Bookings */}
        <View className="px-6 mb-6">
          <View className="flex-row items-center justify-between mb-4">
            <Text className={`text-lg font-bold ${textColor}`}>{t('owner.todaysBookings')}</Text>
            <Text className={subtextColor}>{format(new Date(), 'MMM d, yyyy')}</Text>
          </View>

          {todaysBookings && todaysBookings.length > 0 ? (
            <View className="space-y-3">
              {todaysBookings.slice(0, 5).map((booking) => (
                <View key={booking.id} className={`${cardBg} rounded-xl p-4`}>
                  <View className="flex-row items-center justify-between">
                    <View className="flex-1">
                      <Text className={`font-semibold ${textColor}`}>{booking.court?.name}</Text>
                      <Text className={`text-sm ${subtextColor}`}>
                        {formatTime(booking.start_time)} - {formatTime(booking.end_time)}
                      </Text>
                    </View>
                    <View className="items-end">
                      <Text className="text-secondary font-bold">
                        {formatCurrency(booking.total_price)}
                      </Text>
                      <View className={`px-2 py-0.5 rounded-full mt-1 ${
                        booking.is_walk_in ? 'bg-orange-500/20' : 'bg-primary/20'
                      }`}>
                        <Text className={`text-xs font-medium ${
                          booking.is_walk_in ? 'text-orange-600' : 'text-primary'
                        }`}>
                          {booking.is_walk_in ? 'Walk-in' : 'Online'}
                        </Text>
                      </View>
                    </View>
                  </View>
                  {booking.user && (
                    <View className="flex-row items-center mt-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                      <Ionicons name="person-outline" size={14} color={isDark ? '#9CA3AF' : '#6B7280'} />
                      <Text className={`text-sm ${subtextColor} ml-1`}>{booking.user.full_name}</Text>
                    </View>
                  )}
                </View>
              ))}
            </View>
          ) : (
            <View className={`${cardBg} p-6 rounded-xl items-center`}>
              <Ionicons name="calendar-outline" size={48} color={isDark ? '#6B7280' : '#9CA3AF'} />
              <Text className={`${subtextColor} mt-2`}>No bookings for today</Text>
            </View>
          )}
        </View>

        {/* Quick Actions */}
        <View className="px-6 mb-8">
          <Text className={`text-lg font-bold ${textColor} mb-4`}>Quick Actions</Text>
          <View className="flex-row gap-3">
            <Link href="/owner/walk-in" asChild>
              <Pressable className={`flex-1 ${cardBg} rounded-xl p-4 items-center`}>
                <View className="w-12 h-12 rounded-full bg-orange-500/20 items-center justify-center mb-2">
                  <Ionicons name="person-add" size={24} color="#F97316" />
                </View>
                <Text className={`text-sm font-medium ${textColor} text-center`}>
                  {t('owner.walkIn')}
                </Text>
              </Pressable>
            </Link>
            
            <Link href="/(owner)/pricing" asChild>
              <Pressable className={`flex-1 ${cardBg} rounded-xl p-4 items-center`}>
                <View className="w-12 h-12 rounded-full bg-purple-500/20 items-center justify-center mb-2">
                  <Ionicons name="pricetag" size={24} color="#8B5CF6" />
                </View>
                <Text className={`text-sm font-medium ${textColor} text-center`}>
                  {t('owner.dynamicPricing')}
                </Text>
              </Pressable>
            </Link>
            
            <Link href="/(owner)/analytics" asChild>
              <Pressable className={`flex-1 ${cardBg} rounded-xl p-4 items-center`}>
                <View className="w-12 h-12 rounded-full bg-blue-500/20 items-center justify-center mb-2">
                  <Ionicons name="stats-chart" size={24} color="#3B82F6" />
                </View>
                <Text className={`text-sm font-medium ${textColor} text-center`}>
                  {t('owner.analytics.title')}
                </Text>
              </Pressable>
            </Link>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}











