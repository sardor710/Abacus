import { useState, useCallback } from 'react';
import { View, Text, Pressable, useColorScheme, RefreshControl, FlatList } from 'react-native';
import { Link } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useMyBookings } from '../../lib/hooks';
import { COLORS, SPORTS, BookingWithDetails, formatDate, formatTime, formatCurrency } from '@actra/shared';

export default function BookingsScreen() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');
  const { data: bookings, isLoading, refetch } = useMyBookings(activeTab);
  const [refreshing, setRefreshing] = useState(false);

  const textColor = isDark ? 'text-white' : 'text-gray-900';
  const subtextColor = isDark ? 'text-gray-400' : 'text-gray-600';
  const cardBg = isDark ? 'bg-gray-800' : 'bg-white';

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-500/20 text-green-600';
      case 'pending': return 'bg-yellow-500/20 text-yellow-600';
      case 'cancelled': return 'bg-red-500/20 text-red-600';
      case 'completed': return 'bg-gray-500/20 text-gray-600';
      default: return 'bg-gray-500/20 text-gray-600';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'text-green-600';
      case 'pay_on_arrival': return 'text-orange-600';
      case 'pending': return 'text-yellow-600';
      case 'refunded': return 'text-gray-600';
      default: return 'text-gray-600';
    }
  };

  const renderBookingCard = ({ item: booking }: { item: BookingWithDetails }) => {
    const sportType = booking.court?.sport_type;
    const sportConfig = sportType ? SPORTS[sportType] : null;
    
    return (
      <Link href={`/booking/${booking.id}`} asChild>
        <Pressable className={`${cardBg} rounded-2xl overflow-hidden mb-4 mx-6 active:opacity-80`}>
          {/* Venue Image */}
          <View className="relative">
            <Image
              source={{ uri: booking.court?.venue?.images?.[0] || 'https://via.placeholder.com/400x120' }}
              style={{ width: '100%', height: 100 }}
              contentFit="cover"
            />
            <View className="absolute top-3 left-3">
              <View className={`px-3 py-1 rounded-full ${getStatusColor(booking.status).split(' ')[0]}`}>
                <Text className={`text-xs font-bold ${getStatusColor(booking.status).split(' ')[1]}`}>
                  {booking.status.toUpperCase()}
                </Text>
              </View>
            </View>
          </View>

          {/* Content */}
          <View className="p-4">
            <View className="flex-row items-start justify-between">
              <View className="flex-1">
                <Text className={`font-bold text-lg ${textColor}`} numberOfLines={1}>
                  {booking.court?.venue?.name}
                </Text>
                <Text className={`${subtextColor}`}>
                  {booking.court?.name}
                </Text>
              </View>
              {sportConfig && (
                <View 
                  className="w-10 h-10 rounded-full items-center justify-center"
                  style={{ backgroundColor: sportConfig.color + '20' }}
                >
                  <Text className="text-xl">{sportConfig.icon}</Text>
                </View>
              )}
            </View>

            {/* Date & Time */}
            <View className="flex-row items-center mt-3">
              <View className="flex-row items-center flex-1">
                <Ionicons name="calendar-outline" size={16} color={isDark ? '#9CA3AF' : '#6B7280'} />
                <Text className={`ml-2 ${subtextColor}`}>
                  {formatDate(booking.start_time)}
                </Text>
              </View>
              <View className="flex-row items-center">
                <Ionicons name="time-outline" size={16} color={isDark ? '#9CA3AF' : '#6B7280'} />
                <Text className={`ml-2 ${subtextColor}`}>
                  {formatTime(booking.start_time)} - {formatTime(booking.end_time)}
                </Text>
              </View>
            </View>

            {/* Price & Payment */}
            <View className="flex-row items-center justify-between mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
              <View>
                <Text className={`text-xs ${subtextColor}`}>{t('booking.totalPrice')}</Text>
                <Text className={`text-lg font-bold ${textColor}`}>
                  {formatCurrency(booking.total_price)}
                </Text>
              </View>
              <View className="items-end">
                <Text className={`text-xs ${subtextColor}`}>Payment</Text>
                <Text className={`text-sm font-medium ${getPaymentStatusColor(booking.payment_status)}`}>
                  {booking.payment_status === 'pay_on_arrival' ? 'Pay on Arrival' : booking.payment_status}
                </Text>
              </View>
            </View>
          </View>
        </Pressable>
      </Link>
    );
  };

  return (
    <SafeAreaView className="flex-1" edges={['top']}>
      {/* Header */}
      <View className="px-6 pt-4 pb-4">
        <Text className={`text-2xl font-bold ${textColor}`}>{t('booking.myBookings')}</Text>
      </View>

      {/* Tabs */}
      <View className="flex-row px-6 mb-4">
        <Pressable
          className={`flex-1 py-3 rounded-xl mr-2 ${activeTab === 'upcoming' ? 'bg-primary' : isDark ? 'bg-gray-800' : 'bg-gray-100'}`}
          onPress={() => setActiveTab('upcoming')}
        >
          <Text className={`text-center font-semibold ${activeTab === 'upcoming' ? 'text-white' : textColor}`}>
            {t('booking.upcoming')}
          </Text>
        </Pressable>
        <Pressable
          className={`flex-1 py-3 rounded-xl ml-2 ${activeTab === 'past' ? 'bg-primary' : isDark ? 'bg-gray-800' : 'bg-gray-100'}`}
          onPress={() => setActiveTab('past')}
        >
          <Text className={`text-center font-semibold ${activeTab === 'past' ? 'text-white' : textColor}`}>
            {t('booking.past')}
          </Text>
        </Pressable>
      </View>

      {/* Bookings List */}
      <FlatList
        data={bookings}
        renderItem={renderBookingCard}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center py-20">
            <Ionicons name="calendar-outline" size={64} color={isDark ? '#6B7280' : '#9CA3AF'} />
            <Text className={`${subtextColor} mt-4 text-center text-lg`}>
              {t('booking.noBookings')}
            </Text>
            <Link href="/venues" asChild>
              <Pressable className="mt-6 px-6 py-3 bg-primary rounded-full">
                <Text className="text-white font-semibold">{t('venues.bookNow')}</Text>
              </Pressable>
            </Link>
          </View>
        }
      />
    </SafeAreaView>
  );
}











