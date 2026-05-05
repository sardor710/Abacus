import { useState } from 'react';
import { View, Text, ScrollView, Pressable, useColorScheme, TextInput, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useMyVenues } from '../../lib/hooks';
import { supabase } from '../../lib/supabase';
import { COLORS, SPORTS, DAY_LABELS, DayOfWeek, Court, PriceRule, formatCurrency } from '@actra/shared';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export default function PricingScreen() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const queryClient = useQueryClient();

  const { data: venues } = useMyVenues();
  const [selectedVenueId, setSelectedVenueId] = useState<string | null>(null);
  const [selectedCourtId, setSelectedCourtId] = useState<string | null>(null);
  const [showAddRule, setShowAddRule] = useState(false);

  // Form state for new rule
  const [newRule, setNewRule] = useState({
    day_of_week: 'saturday' as DayOfWeek,
    start_time: '18:00',
    end_time: '22:00',
    price: '',
  });

  const selectedVenue = venues?.find((v) => v.id === selectedVenueId) || venues?.[0];

  // Fetch courts for selected venue
  const { data: courts } = useQuery({
    queryKey: ['courts', selectedVenue?.id],
    queryFn: async () => {
      if (!selectedVenue?.id) return [];
      const { data, error } = await supabase
        .from('courts')
        .select('*')
        .eq('venue_id', selectedVenue.id);
      if (error) throw error;
      return data as Court[];
    },
    enabled: !!selectedVenue?.id,
  });

  const selectedCourt = courts?.find((c) => c.id === selectedCourtId) || courts?.[0];

  // Fetch price rules for selected court
  const { data: priceRules, refetch: refetchRules } = useQuery({
    queryKey: ['priceRules', selectedCourt?.id],
    queryFn: async () => {
      if (!selectedCourt?.id) return [];
      const { data, error } = await supabase
        .from('price_rules')
        .select('*')
        .eq('court_id', selectedCourt.id)
        .order('day_of_week');
      if (error) throw error;
      return data as PriceRule[];
    },
    enabled: !!selectedCourt?.id,
  });

  // Add price rule mutation
  const addRuleMutation = useMutation({
    mutationFn: async () => {
      if (!selectedCourt?.id) throw new Error('No court selected');
      const { error } = await supabase.from('price_rules').insert({
        court_id: selectedCourt.id,
        day_of_week: newRule.day_of_week,
        start_time: newRule.start_time,
        end_time: newRule.end_time,
        price: parseFloat(newRule.price),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      refetchRules();
      setShowAddRule(false);
      setNewRule({ day_of_week: 'saturday', start_time: '18:00', end_time: '22:00', price: '' });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    },
    onError: (error) => {
      Alert.alert(t('common.error'), (error as Error).message);
    },
  });

  // Delete price rule mutation
  const deleteRuleMutation = useMutation({
    mutationFn: async (ruleId: string) => {
      const { error } = await supabase.from('price_rules').delete().eq('id', ruleId);
      if (error) throw error;
    },
    onSuccess: () => {
      refetchRules();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    },
  });

  const textColor = isDark ? 'text-white' : 'text-gray-900';
  const subtextColor = isDark ? 'text-gray-400' : 'text-gray-600';
  const cardBg = isDark ? 'bg-gray-800' : 'bg-white';
  const inputBg = isDark ? 'bg-gray-700' : 'bg-gray-100';

  const handleAddRule = () => {
    if (!newRule.price || parseFloat(newRule.price) <= 0) {
      Alert.alert(t('common.error'), 'Please enter a valid price');
      return;
    }
    addRuleMutation.mutate();
  };

  const handleDeleteRule = (ruleId: string) => {
    Alert.alert(
      t('common.confirm'),
      'Are you sure you want to delete this price rule?',
      [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('common.delete'), style: 'destructive', onPress: () => deleteRuleMutation.mutate(ruleId) },
      ]
    );
  };

  return (
    <SafeAreaView className="flex-1" edges={['top']}>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-6 pt-4 pb-4">
          <Text className={`text-2xl font-bold ${textColor}`}>{t('owner.dynamicPricing')}</Text>
          <Text className={subtextColor}>Set custom prices for peak hours and weekends</Text>
        </View>

        {/* Court Selection */}
        {courts && courts.length > 0 && (
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            className="px-6 mb-4"
            contentContainerStyle={{ gap: 8 }}
          >
            {courts.map((court) => {
              const sportConfig = SPORTS[court.sport_type];
              const isSelected = court.id === selectedCourt?.id;
              return (
                <Pressable
                  key={court.id}
                  className={`px-4 py-3 rounded-xl flex-row items-center ${
                    isSelected ? 'bg-secondary' : cardBg
                  }`}
                  onPress={() => setSelectedCourtId(court.id)}
                >
                  <Text className="mr-2">{sportConfig?.icon}</Text>
                  <Text className={`font-medium ${isSelected ? 'text-white' : textColor}`}>
                    {court.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}

        {/* Base Price */}
        {selectedCourt && (
          <View className={`mx-6 ${cardBg} rounded-xl p-4 mb-6`}>
            <View className="flex-row items-center justify-between">
              <View>
                <Text className={`font-semibold ${textColor}`}>{t('owner.basePricePerHour')}</Text>
                <Text className={`text-sm ${subtextColor}`}>Default price for all hours</Text>
              </View>
              <Text className="text-2xl font-bold text-secondary">
                {formatCurrency(selectedCourt.base_price)}
              </Text>
            </View>
          </View>
        )}

        {/* Price Rules */}
        <View className="px-6">
          <View className="flex-row items-center justify-between mb-4">
            <Text className={`text-lg font-bold ${textColor}`}>{t('owner.primeTime')}</Text>
            <Pressable
              className="flex-row items-center"
              onPress={() => setShowAddRule(!showAddRule)}
            >
              <Ionicons name={showAddRule ? 'close' : 'add'} size={20} color={COLORS.secondary} />
              <Text className="text-secondary font-medium ml-1">
                {showAddRule ? t('common.cancel') : t('owner.addPriceRule')}
              </Text>
            </Pressable>
          </View>

          {/* Add Rule Form */}
          {showAddRule && (
            <View className={`${cardBg} rounded-xl p-4 mb-4`}>
              <Text className={`font-medium ${textColor} mb-3`}>Add New Price Rule</Text>
              
              {/* Day Selection */}
              <Text className={`text-sm ${subtextColor} mb-2`}>Day of Week</Text>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                className="mb-4"
                contentContainerStyle={{ gap: 8 }}
              >
                {Object.entries(DAY_LABELS).map(([key, label]) => (
                  <Pressable
                    key={key}
                    className={`px-3 py-2 rounded-lg ${
                      newRule.day_of_week === key ? 'bg-secondary' : inputBg
                    }`}
                    onPress={() => setNewRule({ ...newRule, day_of_week: key as DayOfWeek })}
                  >
                    <Text className={newRule.day_of_week === key ? 'text-white' : textColor}>
                      {label.slice(0, 3)}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>

              {/* Time Range */}
              <View className="flex-row gap-4 mb-4">
                <View className="flex-1">
                  <Text className={`text-sm ${subtextColor} mb-2`}>Start Time</Text>
                  <TextInput
                    className={`${inputBg} rounded-lg px-4 py-3 ${textColor}`}
                    value={newRule.start_time}
                    onChangeText={(text) => setNewRule({ ...newRule, start_time: text })}
                    placeholder="18:00"
                    placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
                  />
                </View>
                <View className="flex-1">
                  <Text className={`text-sm ${subtextColor} mb-2`}>End Time</Text>
                  <TextInput
                    className={`${inputBg} rounded-lg px-4 py-3 ${textColor}`}
                    value={newRule.end_time}
                    onChangeText={(text) => setNewRule({ ...newRule, end_time: text })}
                    placeholder="22:00"
                    placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
                  />
                </View>
              </View>

              {/* Price */}
              <Text className={`text-sm ${subtextColor} mb-2`}>Price per Hour ($)</Text>
              <TextInput
                className={`${inputBg} rounded-lg px-4 py-3 ${textColor} mb-4`}
                value={newRule.price}
                onChangeText={(text) => setNewRule({ ...newRule, price: text })}
                placeholder="25.00"
                placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
                keyboardType="decimal-pad"
              />

              <Pressable
                className={`py-3 rounded-lg items-center ${
                  addRuleMutation.isPending ? 'bg-gray-400' : 'bg-secondary'
                }`}
                onPress={handleAddRule}
                disabled={addRuleMutation.isPending}
              >
                <Text className="text-white font-semibold">
                  {addRuleMutation.isPending ? t('common.loading') : t('common.save')}
                </Text>
              </Pressable>
            </View>
          )}

          {/* Existing Rules */}
          <View className="space-y-3 mb-8">
            {priceRules?.map((rule) => (
              <View key={rule.id} className={`${cardBg} rounded-xl p-4`}>
                <View className="flex-row items-center justify-between">
                  <View className="flex-1">
                    <Text className={`font-semibold ${textColor}`}>
                      {t(`days.${rule.day_of_week}`)}
                    </Text>
                    <Text className={`text-sm ${subtextColor}`}>
                      {rule.start_time.slice(0, 5)} - {rule.end_time.slice(0, 5)}
                    </Text>
                  </View>
                  <Text className="text-lg font-bold text-secondary mr-4">
                    {formatCurrency(rule.price)}
                  </Text>
                  <Pressable
                    className="w-10 h-10 rounded-full bg-red-500/20 items-center justify-center"
                    onPress={() => handleDeleteRule(rule.id)}
                  >
                    <Ionicons name="trash" size={18} color="#EF4444" />
                  </Pressable>
                </View>
              </View>
            ))}

            {(!priceRules || priceRules.length === 0) && (
              <View className={`${cardBg} p-6 rounded-xl items-center`}>
                <Ionicons name="pricetag-outline" size={48} color={isDark ? '#6B7280' : '#9CA3AF'} />
                <Text className={`${subtextColor} mt-2 text-center`}>
                  No custom pricing rules yet.{'\n'}Add rules for peak hours to maximize revenue.
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}











