import { useState, useCallback, useMemo } from 'react';
import { View, Text, ScrollView, Pressable, useColorScheme, Alert } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { format, addDays, setHours, setMinutes, isBefore, addHours } from 'date-fns';
import { useVenue, useCourtBookings, useCreateBooking } from '../../lib/hooks';
import { COLORS, SPORTS, formatCurrency, generateTimeSlots } from '@actra/shared';

export default function CreateBookingScreen() {
  const { venueId, courtId } = useLocalSearchParams<{ venueId: string; courtId: string }>();
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const { data: venue } = useVenue(venueId);
  const createBooking = useCreateBooking();

  // State
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedSlots, setSelectedSlots] = useState<Date[]>([]);
  const [payOnArrival, setPayOnArrival] = useState(false);

  // Get existing bookings for the selected date
  const { data: existingBookings } = useCourtBookings(courtId, selectedDate);

  const court = venue?.courts?.find((c) => c.id === courtId);
  const sportConfig = court ? SPORTS[court.sport_type] : null;

  const textColor = isDark ? 'text-white' : 'text-gray-900';
  const subtextColor = isDark ? 'text-gray-400' : 'text-gray-600';
  const cardBg = isDark ? 'bg-gray-800' : 'bg-white';

  // Generate available dates (next 14 days)
  const availableDates = useMemo(() => {
    const dates = [];
    for (let i = 0; i < 14; i++) {
      dates.push(addDays(new Date(), i));
    }
    return dates;
  }, []);

  // Generate time slots based on venue hours
  const timeSlots = useMemo(() => {
    if (!venue) return [];
    const openHour = parseInt(venue.opening_time?.split(':')[0] || '6');
    const closeHour = parseInt(venue.closing_time?.split(':')[0] || '23');
    return generateTimeSlots(openHour, closeHour);
  }, [venue]);

  // Check if a slot is available
  const isSlotBooked = useCallback((slotDate: Date) => {
    if (!existingBookings) return false;
    const slotEnd = addHours(slotDate, 1);
    return existingBookings.some((booking) => {
      const bookingStart = new Date(booking.start_time);
      const bookingEnd = new Date(booking.end_time);
      return slotDate < bookingEnd && slotEnd > bookingStart;
    });
  }, [existingBookings]);

  // Check if a slot is in the past
  const isSlotPast = useCallback((slotDate: Date) => {
    return isBefore(slotDate, new Date());
  }, []);

  // Toggle slot selection
  const toggleSlot = (slot: { hour: number; minute: number }) => {
    const slotDate = setMinutes(setHours(selectedDate, slot.hour), slot.minute);
    
    if (isSlotBooked(slotDate) || isSlotPast(slotDate)) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    setSelectedSlots((prev) => {
      const exists = prev.some((s) => s.getTime() === slotDate.getTime());
      if (exists) {
        return prev.filter((s) => s.getTime() !== slotDate.getTime());
      }
      return [...prev, slotDate].sort((a, b) => a.getTime() - b.getTime());
    });
  };

  // Calculate total price
  const totalPrice = selectedSlots.length * (court?.base_price || 0);

  // Handle booking creation
  const handleCreateBooking = async () => {
    if (selectedSlots.length === 0) {
      Alert.alert(t('common.error'), 'Please select at least one time slot');
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Get first and last slot for the booking range
    const startTime = selectedSlots[0];
    const endTime = addHours(selectedSlots[selectedSlots.length - 1], 1);

    try {
      await createBooking.mutateAsync({
        courtId,
        startTime,
        endTime,
        totalPrice,
        payOnArrival,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace('/booking/success');
    } catch (error) {
      Alert.alert(t('common.error'), (error as Error).message);
    }
  };

  if (!venue || !court) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center">
        <Text className={textColor}>{t('common.loading')}</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={['top']}>
      {/* Header */}
      <View className="flex-row items-center px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <Pressable 
          className="w-10 h-10 rounded-full items-center justify-center -ml-2"
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color={isDark ? '#fff' : '#000'} />
        </Pressable>
        <View className="flex-1 ml-2">
          <Text className={`text-lg font-bold ${textColor}`}>{t('booking.title')}</Text>
          <Text className={subtextColor}>{venue.name}</Text>
        </View>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Court Info */}
        <View className={`mx-6 mt-4 ${cardBg} rounded-xl p-4`}>
          <View className="flex-row items-center">
            {sportConfig && (
              <View 
                className="w-12 h-12 rounded-full items-center justify-center mr-3"
                style={{ backgroundColor: sportConfig.color + '20' }}
              >
                <Text className="text-2xl">{sportConfig.icon}</Text>
              </View>
            )}
            <View className="flex-1">
              <Text className={`font-semibold ${textColor}`}>{court.name}</Text>
              <Text className={subtextColor}>{t(`sports.${court.sport_type}`)}</Text>
            </View>
            <View className="items-end">
              <Text className="text-primary font-bold">{formatCurrency(court.base_price)}</Text>
              <Text className={`text-xs ${subtextColor}`}>{t('venues.perHour')}</Text>
            </View>
          </View>
        </View>

        {/* Date Selection */}
        <View className="mt-6">
          <Text className={`text-lg font-bold ${textColor} px-6 mb-3`}>{t('booking.selectDate')}</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            className="px-6"
            contentContainerStyle={{ gap: 8 }}
          >
            {availableDates.map((date) => {
              const isSelected = format(date, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');
              return (
                <Pressable
                  key={date.toISOString()}
                  className={`px-4 py-3 rounded-xl items-center min-w-[70px] ${
                    isSelected ? 'bg-primary' : cardBg
                  }`}
                  onPress={() => {
                    setSelectedDate(date);
                    setSelectedSlots([]);
                  }}
                >
                  <Text className={`text-xs ${isSelected ? 'text-white/70' : subtextColor}`}>
                    {format(date, 'EEE')}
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
        </View>

        {/* Time Selection */}
        <View className="mt-6 px-6">
          <Text className={`text-lg font-bold ${textColor} mb-3`}>{t('booking.selectTime')}</Text>
          
          {/* Legend */}
          <View className="flex-row items-center mb-4 gap-6">
            <View className="flex-row items-center">
              <View className="w-4 h-4 rounded bg-primary mr-2" />
              <Text className={`text-sm ${subtextColor}`}>{t('booking.selected')}</Text>
            </View>
            <View className="flex-row items-center">
              <View className={`w-4 h-4 rounded ${cardBg} mr-2`} />
              <Text className={`text-sm ${subtextColor}`}>{t('booking.available')}</Text>
            </View>
            <View className="flex-row items-center">
              <View className="w-4 h-4 rounded bg-gray-300 dark:bg-gray-600 mr-2" />
              <Text className={`text-sm ${subtextColor}`}>{t('booking.booked')}</Text>
            </View>
          </View>

          {/* Time Slots Grid */}
          <View className="flex-row flex-wrap gap-2">
            {timeSlots.map((slot) => {
              const slotDate = setMinutes(setHours(selectedDate, slot.hour), slot.minute);
              const isBooked = isSlotBooked(slotDate);
              const isPast = isSlotPast(slotDate);
              const isSelected = selectedSlots.some((s) => s.getTime() === slotDate.getTime());
              const isDisabled = isBooked || isPast;

              return (
                <Pressable
                  key={slot.label}
                  className={`px-4 py-3 rounded-xl ${
                    isSelected 
                      ? 'bg-primary' 
                      : isDisabled 
                        ? 'bg-gray-300 dark:bg-gray-600'
                        : cardBg
                  }`}
                  style={{ width: '23%' }}
                  onPress={() => toggleSlot(slot)}
                  disabled={isDisabled}
                >
                  <Text 
                    className={`text-center font-medium ${
                      isSelected 
                        ? 'text-white' 
                        : isDisabled 
                          ? 'text-gray-500 dark:text-gray-400'
                          : textColor
                    }`}
                  >
                    {slot.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Payment Options */}
        <View className="mt-6 px-6">
          <Text className={`text-lg font-bold ${textColor} mb-3`}>Payment Method</Text>
          <View className="space-y-3">
            <Pressable
              className={`${cardBg} rounded-xl p-4 flex-row items-center ${
                !payOnArrival ? 'border-2 border-primary' : ''
              }`}
              onPress={() => setPayOnArrival(false)}
            >
              <View className={`w-6 h-6 rounded-full border-2 mr-3 items-center justify-center ${
                !payOnArrival ? 'border-primary bg-primary' : 'border-gray-400'
              }`}>
                {!payOnArrival && <Ionicons name="checkmark" size={14} color="#fff" />}
              </View>
              <View className="flex-1">
                <Text className={`font-medium ${textColor}`}>{t('booking.payNow')}</Text>
                <Text className={`text-sm ${subtextColor}`}>Pay securely with card</Text>
              </View>
              <Ionicons name="card" size={24} color={COLORS.primary} />
            </Pressable>

            <Pressable
              className={`${cardBg} rounded-xl p-4 flex-row items-center ${
                payOnArrival ? 'border-2 border-primary' : ''
              }`}
              onPress={() => setPayOnArrival(true)}
            >
              <View className={`w-6 h-6 rounded-full border-2 mr-3 items-center justify-center ${
                payOnArrival ? 'border-primary bg-primary' : 'border-gray-400'
              }`}>
                {payOnArrival && <Ionicons name="checkmark" size={14} color="#fff" />}
              </View>
              <View className="flex-1">
                <Text className={`font-medium ${textColor}`}>{t('booking.payOnArrival')}</Text>
                <Text className={`text-sm ${subtextColor}`}>Pay at the venue</Text>
              </View>
              <Ionicons name="cash" size={24} color={COLORS.secondary} />
            </Pressable>
          </View>
        </View>

        <View className="h-40" />
      </ScrollView>

      {/* Bottom Summary */}
      <View 
        className={`absolute bottom-0 left-0 right-0 ${cardBg} px-6 py-4 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'}`}
        style={{ paddingBottom: 34 }}
      >
        <View className="flex-row items-center justify-between mb-4">
          <View>
            <Text className={subtextColor}>
              {selectedSlots.length} {selectedSlots.length === 1 ? t('booking.hour') : t('booking.hours')}
            </Text>
            <Text className={`text-2xl font-bold ${textColor}`}>
              {formatCurrency(totalPrice)}
            </Text>
          </View>
          <Pressable
            className={`px-8 py-4 rounded-xl ${
              selectedSlots.length === 0 || createBooking.isPending
                ? 'bg-gray-300 dark:bg-gray-600'
                : 'bg-primary'
            }`}
            onPress={handleCreateBooking}
            disabled={selectedSlots.length === 0 || createBooking.isPending}
          >
            <Text className="text-white font-semibold text-lg">
              {createBooking.isPending ? t('common.loading') : t('booking.confirmBooking')}
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}











