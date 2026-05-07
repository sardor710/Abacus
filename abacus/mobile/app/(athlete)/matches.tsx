import { useState, useCallback } from 'react';
import { View, Text, ScrollView, Pressable, useColorScheme, RefreshControl, FlatList } from 'react-native';
import { Link } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useMatches } from '../../lib/hooks';
import { useAuthStore } from '../../lib/stores';
import { COLORS, SPORTS, SKILL_LEVELS, SportType, SkillLevel, MatchWithParticipants, formatDate, formatTime, formatCurrency } from '@actra/shared';

export default function MatchesScreen() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { profile } = useAuthStore();

  const [selectedSport, setSelectedSport] = useState<SportType | undefined>();
  const [selectedSkill, setSelectedSkill] = useState<SkillLevel | undefined>();

  const { data: matches, isLoading, refetch } = useMatches({
    sport: selectedSport,
    skillLevel: selectedSkill,
  });

  const [refreshing, setRefreshing] = useState(false);

  const textColor = isDark ? 'text-white' : 'text-gray-900';
  const subtextColor = isDark ? 'text-gray-400' : 'text-gray-600';
  const cardBg = isDark ? 'bg-gray-800' : 'bg-white';

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const isUserInMatch = (match: MatchWithParticipants): boolean => {
    if (!profile) return false;
    return (
      match.creator_id === profile.id ||
      match.participants?.some((p) => p.user_id === profile.id)
    );
  };

  const renderMatchCard = ({ item: match }: { item: MatchWithParticipants }) => {
    const userInMatch = isUserInMatch(match);
    const sportConfig = SPORTS[match.sport];
    
    return (
      <Link href={`/match/${match.id}`} asChild>
        <Pressable className={`${cardBg} rounded-2xl p-4 mb-4 mx-6 active:opacity-80`}>
          {/* Header */}
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center">
              <View 
                className="w-12 h-12 rounded-full items-center justify-center mr-3"
                style={{ backgroundColor: sportConfig?.color + '20' }}
              >
                <Text className="text-2xl">{sportConfig?.icon}</Text>
              </View>
              <View>
                <Text className={`font-bold text-lg ${textColor}`}>
                  {t(`sports.${match.sport}`)}
                </Text>
                <View className="flex-row items-center">
                  <View className={`px-2 py-0.5 rounded-full ${
                    match.status === 'open' ? 'bg-green-500/20' : 'bg-orange-500/20'
                  }`}>
                    <Text className={`text-xs font-medium ${
                      match.status === 'open' ? 'text-green-600' : 'text-orange-600'
                    }`}>
                      {t(`matches.status.${match.status}`)}
                    </Text>
                  </View>
                  {userInMatch && (
                    <View className="ml-2 px-2 py-0.5 rounded-full bg-primary/20">
                      <Text className="text-xs font-medium text-primary">Joined</Text>
                    </View>
                  )}
                </View>
              </View>
            </View>
            <View className="items-end">
              <Text className={`text-lg font-bold ${match.fee_per_player > 0 ? 'text-primary' : 'text-green-500'}`}>
                {match.fee_per_player > 0 ? formatCurrency(match.fee_per_player) : t('matches.free')}
              </Text>
              <Text className={`text-xs ${subtextColor}`}>{t('matches.fee')}</Text>
            </View>
          </View>

          {/* Details */}
          <View className="space-y-2">
            <View className="flex-row items-center">
              <Ionicons name="calendar-outline" size={16} color={isDark ? '#9CA3AF' : '#6B7280'} />
              <Text className={`ml-2 ${subtextColor}`}>
                {formatDate(match.date_time)} • {formatTime(match.date_time)}
              </Text>
            </View>
            
            {match.location_text && (
              <View className="flex-row items-center">
                <Ionicons name="location-outline" size={16} color={isDark ? '#9CA3AF' : '#6B7280'} />
                <Text className={`ml-2 ${subtextColor}`} numberOfLines={1}>
                  {match.location_text}
                </Text>
              </View>
            )}

            <View className="flex-row items-center">
              <Ionicons name="trophy-outline" size={16} color={isDark ? '#9CA3AF' : '#6B7280'} />
              <Text className={`ml-2 ${subtextColor}`}>
                {t(`skills.${match.skill_required}`)}
              </Text>
            </View>
          </View>

          {/* Players & Creator */}
          <View className="flex-row items-center justify-between mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <View className="flex-row items-center">
              {/* Player avatars */}
              <View className="flex-row -space-x-2">
                {match.participants?.slice(0, 4).map((participant, index) => (
                  <View 
                    key={participant.id} 
                    className="w-8 h-8 rounded-full bg-primary items-center justify-center border-2 border-white dark:border-gray-800"
                    style={{ marginLeft: index > 0 ? -8 : 0 }}
                  >
                    <Text className="text-white text-xs font-bold">
                      {participant.user?.full_name?.[0] || '?'}
                    </Text>
                  </View>
                ))}
              </View>
              <Text className={`ml-3 ${subtextColor}`}>
                {t('matches.currentPlayers', { current: match.current_players, max: match.max_players })}
              </Text>
            </View>
            
            {!userInMatch && match.status === 'open' && (
              <View className="bg-primary px-4 py-2 rounded-full">
                <Text className="text-white font-medium text-sm">{t('matches.joinMatch')}</Text>
              </View>
            )}
          </View>
        </Pressable>
      </Link>
    );
  };

  return (
    <SafeAreaView className="flex-1" edges={['top']}>
      {/* Header */}
      <View className="px-6 pt-4 pb-4 flex-row items-center justify-between">
        <Text className={`text-2xl font-bold ${textColor}`}>{t('matches.title')}</Text>
        <Link href="/matches/create" asChild>
          <Pressable className="flex-row items-center bg-primary px-4 py-2 rounded-full">
            <Ionicons name="add" size={20} color="#fff" />
            <Text className="text-white font-medium ml-1">{t('matches.createMatch')}</Text>
          </Pressable>
        </Link>
      </View>

      {/* Sport Filters */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        className="px-6 mb-2"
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
        {Object.entries(SPORTS).slice(0, 5).map(([key, sport]) => (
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

      {/* Skill Filters */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        className="px-6 mb-4"
        contentContainerStyle={{ gap: 8 }}
      >
        {Object.entries(SKILL_LEVELS).map(([key, level]) => (
          <Pressable
            key={key}
            className={`px-3 py-1.5 rounded-full ${
              selectedSkill === key ? 'bg-secondary' : isDark ? 'bg-gray-800/50' : 'bg-gray-100'
            }`}
            onPress={() => setSelectedSkill(selectedSkill === key ? undefined : key as SkillLevel)}
          >
            <Text className={`text-sm font-medium ${selectedSkill === key ? 'text-white' : subtextColor}`}>
              {t(`skills.${key}`)}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Matches List */}
      <FlatList
        data={matches}
        renderItem={renderMatchCard}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center py-20">
            <Ionicons name="people-outline" size={64} color={isDark ? '#6B7280' : '#9CA3AF'} />
            <Text className={`${subtextColor} mt-4 text-center text-lg`}>
              {t('matches.noMatches')}
            </Text>
            <Text className={`${subtextColor} mt-1 text-center`}>
              {t('matches.createNew')}
            </Text>
            <Link href="/matches/create" asChild>
              <Pressable className="mt-6 px-6 py-3 bg-primary rounded-full">
                <Text className="text-white font-semibold">{t('matches.createMatch')}</Text>
              </Pressable>
            </Link>
          </View>
        }
      />
    </SafeAreaView>
  );
}











