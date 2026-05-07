import { useState } from 'react';
import { View, Text, ScrollView, Pressable, useColorScheme, Dimensions } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useMyVenues, useVenueRevenue, useVenueOccupancy, usePopularCourts } from '../../lib/hooks';
import { COLORS, formatCurrency } from '@actra/shared';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function AnalyticsScreen() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const { data: venues } = useMyVenues();
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month'>('week');

  const primaryVenue = venues?.[0];
  const { data: revenue } = useVenueRevenue(primaryVenue?.id || '', selectedPeriod);
  const { data: occupancy } = useVenueOccupancy(primaryVenue?.id || '');
  const { data: popularCourts } = usePopularCourts(primaryVenue?.id || '');

  const textColor = isDark ? 'text-white' : 'text-gray-900';
  const subtextColor = isDark ? 'text-gray-400' : 'text-gray-600';
  const cardBg = isDark ? 'bg-gray-800' : 'bg-white';

  return (
    <SafeAreaView className="flex-1" edges={['top']}>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-6 pt-4 pb-4">
          <Text className={`text-2xl font-bold ${textColor}`}>{t('owner.analytics.title')}</Text>
          <Text className={subtextColor}>{primaryVenue?.name || 'Select a venue'}</Text>
        </View>

        {/* Period Selector */}
        <View className="flex-row px-6 mb-6">
          <Pressable
            className={`flex-1 py-3 rounded-xl mr-2 ${selectedPeriod === 'week' ? 'bg-secondary' : cardBg}`}
            onPress={() => setSelectedPeriod('week')}
          >
            <Text className={`text-center font-semibold ${selectedPeriod === 'week' ? 'text-white' : textColor}`}>
              This Week
            </Text>
          </Pressable>
          <Pressable
            className={`flex-1 py-3 rounded-xl ml-2 ${selectedPeriod === 'month' ? 'bg-secondary' : cardBg}`}
            onPress={() => setSelectedPeriod('month')}
          >
            <Text className={`text-center font-semibold ${selectedPeriod === 'month' ? 'text-white' : textColor}`}>
              This Month
            </Text>
          </Pressable>
        </View>

        {/* Revenue Card */}
        <View className={`mx-6 ${cardBg} rounded-2xl p-6 mb-4`}>
          <View className="flex-row items-center mb-4">
            <View className="w-12 h-12 rounded-full bg-green-500/20 items-center justify-center">
              <Ionicons name="cash" size={24} color="#22C55E" />
            </View>
            <View className="ml-4">
              <Text className={subtextColor}>
                {selectedPeriod === 'week' ? t('owner.analytics.revenueThisWeek') : t('owner.analytics.revenueThisMonth')}
              </Text>
              <Text className={`text-3xl font-bold ${textColor}`}>
                {formatCurrency(revenue?.total || 0)}
              </Text>
            </View>
          </View>
          
          <View className="flex-row justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
            <View>
              <Text className={`text-2xl font-bold ${textColor}`}>{revenue?.bookings || 0}</Text>
              <Text className={subtextColor}>{t('owner.analytics.totalBookings')}</Text>
            </View>
            <View className="items-end">
              <Text className={`text-2xl font-bold ${textColor}`}>
                {formatCurrency(revenue?.avgBookingValue || 0)}
              </Text>
              <Text className={subtextColor}>Avg. Booking</Text>
            </View>
          </View>
        </View>

        {/* Occupancy Card */}
        <View className={`mx-6 ${cardBg} rounded-2xl p-6 mb-4`}>
          <View className="flex-row items-center mb-4">
            <View className="w-12 h-12 rounded-full bg-blue-500/20 items-center justify-center">
              <Ionicons name="pie-chart" size={24} color="#3B82F6" />
            </View>
            <View className="ml-4 flex-1">
              <Text className={subtextColor}>{t('owner.analytics.occupancyRate')}</Text>
              <Text className={`text-3xl font-bold ${textColor}`}>{occupancy?.rate || 0}%</Text>
            </View>
          </View>

          {/* Occupancy Bar */}
          <View className="h-4 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <View 
              className="h-full bg-blue-500 rounded-full"
              style={{ width: `${occupancy?.rate || 0}%` }}
            />
          </View>
          
          <View className="flex-row justify-between mt-4">
            <View>
              <Text className={`font-semibold ${textColor}`}>{occupancy?.bookedSlots || 0}</Text>
              <Text className={`text-sm ${subtextColor}`}>Booked Slots</Text>
            </View>
            <View className="items-end">
              <Text className={`font-semibold ${textColor}`}>{occupancy?.totalSlots || 0}</Text>
              <Text className={`text-sm ${subtextColor}`}>Total Slots</Text>
            </View>
          </View>
        </View>

        {/* Popular Courts */}
        <View className="px-6 mb-8">
          <Text className={`text-lg font-bold ${textColor} mb-4`}>{t('owner.analytics.popularCourts')}</Text>
          
          {popularCourts && popularCourts.length > 0 ? (
            <View className="space-y-3">
              {popularCourts.map((court, index) => {
                const maxBookings = Math.max(...popularCourts.map((c) => c.bookings));
                const percentage = maxBookings > 0 ? (court.bookings / maxBookings) * 100 : 0;
                
                return (
                  <View key={court.courtId} className={`${cardBg} rounded-xl p-4`}>
                    <View className="flex-row items-center justify-between mb-2">
                      <View className="flex-row items-center">
                        <View className={`w-8 h-8 rounded-full items-center justify-center ${
                          index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : index === 2 ? 'bg-orange-400' : 'bg-gray-300'
                        }`}>
                          <Text className="text-white font-bold text-sm">{index + 1}</Text>
                        </View>
                        <Text className={`ml-3 font-semibold ${textColor}`}>{court.courtName}</Text>
                      </View>
                      <View className="items-end">
                        <Text className="text-secondary font-bold">{formatCurrency(court.revenue)}</Text>
                        <Text className={`text-sm ${subtextColor}`}>{court.bookings} bookings</Text>
                      </View>
                    </View>
                    <View className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <View 
                        className="h-full bg-secondary rounded-full"
                        style={{ width: `${percentage}%` }}
                      />
                    </View>
                  </View>
                );
              })}
            </View>
          ) : (
            <View className={`${cardBg} p-6 rounded-xl items-center`}>
              <Ionicons name="bar-chart-outline" size={48} color={isDark ? '#6B7280' : '#9CA3AF'} />
              <Text className={`${subtextColor} mt-2`}>No booking data yet</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}











