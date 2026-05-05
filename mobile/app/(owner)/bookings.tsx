import { useState, useCallback } from 'react';
import { View, Text, ScrollView, Pressable, useColorScheme, RefreshControl, FlatList } from 'react-native';
import { Link } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { format, addDays, startOfDay } from 'date-fns';
import { useMyVenues, useVenueBookings } from '../../lib/hooks';
import { COLORS, BookingWithDetails, formatTime, formatCurrency } from '@actra/shared';

export default function OwnerBookingsScreen() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const { data: venues } = useMyVenues();
  const primaryVenue = venues?.[0];

  const [selectedDate, setSelectedDate] = useState(new Date());
  const { data: bookings, isLoading, refetch } = useVenueBookings(primaryVenue?.id || '', selectedDate);
  const [refreshing, setRefreshing] = useState(false);

  const textColor = isDark ? 'text-white' : 'text-gray-900';
  const subtextColor = isDark ? 'text-gray-400' : 'text-gray-600';
  const cardBg = isDark ? 'bg-gray-800' : 'bg-white';

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  // Generate dates for the next 7 days
  const dates = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i));

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-500/20 text-green-600';
      case 'pending': return 'bg-yellow-500/20 text-yellow-600';
      case 'cancelled': return 'bg-red-500/20 text-red-600';
      default: return 'bg-gray-500/20 text-gray-600';
    }
  };

  const renderBookingCard = ({ item: booking }: { item: BookingWithDetails }) => (
    <View className={`${cardBg} rounded-xl p-4 mb-3 mx-6`}>
      <View className="flex-row items-start justify-between mb-2">
        <View className="flex-1">
          <Text className={`font-bold ${textColor}`}>{booking.court?.name}</Text>
          <Text className={`text-lg font-semibold text-secondary`}>
            {formatTime(booking.start_time)} - {formatTime(booking.end_time)}
          </Text>
        </View>
        <View className="items-end">
          <Text className="text-lg font-bold text-secondary">
            {formatCurrency(booking.total_price)}
          </Text>
          <View className={`px-2 py-0.5 rounded-full mt-1 ${getStatusColor(booking.status).split(' ')[0]}`}>
            <Text className={`text-xs font-medium ${getStatusColor(booking.status).split(' ')[1]}`}>
              {booking.status.toUpperCase()}
            </Text>
          </View>
        </View>
      </View>

      <View className="flex-row items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-700">
        <View className="flex-row items-center flex-1">
          <Ionicons name="person" size={16} color={isDark ? '#9CA3AF' : '#6B7280'} />
          <Text className={`ml-2 ${textColor}`} numberOfLines={1}>
            {booking.user?.full_name || 'Guest'}
          </Text>
        </View>
        <View className="flex-row items-center">
          {booking.is_walk_in && (
            <View className="bg-orange-500/20 px-2 py-0.5 rounded-full mr-2">
              <Text className="text-xs text-orange-600 font-medium">Walk-in</Text>
            </View>
          )}
          <View className={`px-2 py-0.5 rounded-full ${
            booking.payment_status === 'paid' 
              ? 'bg-green-500/20' 
              : booking.payment_status === 'pay_on_arrival'
                ? 'bg-blue-500/20'
                : 'bg-yellow-500/20'
          }`}>
            <Text className={`text-xs font-medium ${
              booking.payment_status === 'paid' 
                ? 'text-green-600' 
                : booking.payment_status === 'pay_on_arrival'
                  ? 'text-blue-600'
                  : 'text-yellow-600'
            }`}>
              {booking.payment_status === 'pay_on_arrival' ? 'Pay on Arrival' : booking.payment_status}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1" edges={['top']}>
      {/* Header */}
      <View className="px-6 pt-4 pb-4 flex-row items-center justify-between">
        <View>
          <Text className={`text-2xl font-bold ${textColor}`}>{t('tabs.bookings')}</Text>
          <Text className={subtextColor}>{primaryVenue?.name}</Text>
        </View>
        <Link href="/owner/walk-in" asChild>
          <Pressable className="flex-row items-center bg-secondary px-4 py-2 rounded-full">
            <Ionicons name="add" size={20} color="#fff" />
            <Text className="text-white font-medium ml-1">{t('owner.walkIn')}</Text>
          </Pressable>
        </Link>
      </View>

      {/* Date Selector */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        className="px-6 mb-4"
        contentContainerStyle={{ gap: 8 }}
      >
        {dates.map((date) => {
          const isSelected = format(date, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');
          const isToday = format(date, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');
          
          return (
            <Pressable
              key={date.toISOString()}
              className={`px-4 py-3 rounded-xl items-center min-w-[70px] ${
                isSelected ? 'bg-secondary' : cardBg
              }`}
              onPress={() => setSelectedDate(date)}
            >
              <Text className={`text-xs ${isSelected ? 'text-white/70' : subtextColor}`}>
                {isToday ? 'Today' : format(date, 'EEE')}
              </Text>
              <Text className={`text-xl font-bold ${isSelected ? 'text-white' : textColor}`}>
                {format(date, 'd')}
              </Text>
              <Text className={`text-xs ${isSelected ? 'text-white/70' : subtextColor}`}>
                {format(date, 'MMM')}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Summary */}
      <View className="flex-row px-6 gap-4 mb-4">
        <View className={`flex-1 ${cardBg} rounded-xl p-3`}>
          <Text className={`text-2xl font-bold ${textColor}`}>{bookings?.length || 0}</Text>
          <Text className={`text-sm ${subtextColor}`}>Total Bookings</Text>
        </View>
        <View className={`flex-1 ${cardBg} rounded-xl p-3`}>
          <Text className={`text-2xl font-bold text-secondary`}>
            {formatCurrency(bookings?.reduce((sum, b) => sum + Number(b.total_price), 0) || 0)}
          </Text>
          <Text className={`text-sm ${subtextColor}`}>Revenue</Text>
        </View>
      </View>

      {/* Bookings List */}
      <FlatList
        data={bookings}
        renderItem={renderBookingCard}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.secondary} />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center py-20">
            <Ionicons name="calendar-outline" size={64} color={isDark ? '#6B7280' : '#9CA3AF'} />
            <Text className={`${subtextColor} mt-4 text-lg`}>
              No bookings for {format(selectedDate, 'MMM d')}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}











