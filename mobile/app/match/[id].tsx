import { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, Pressable, useColorScheme, Alert, TextInput, KeyboardAvoidingView, Platform, FlatList } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { useMatch, useJoinMatch, useLeaveMatch, useMatchChat, useSendMessage } from '../../lib/hooks';
import { useAuthStore } from '../../lib/stores';
import { supabase } from '../../lib/supabase';
import { COLORS, SPORTS, SKILL_LEVELS, formatDate, formatTime, formatCurrency, getInitials, ChatMessage, Profile } from '@actra/shared';

export default function MatchDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { profile } = useAuthStore();

  const { data: match, isLoading, refetch } = useMatch(id);
  const { data: chatMessages, refetch: refetchChat } = useMatchChat(id);
  const joinMatch = useJoinMatch();
  const leaveMatch = useLeaveMatch();
  const sendMessage = useSendMessage();

  const [showChat, setShowChat] = useState(false);
  const [messageText, setMessageText] = useState('');
  const chatScrollRef = useRef<FlatList>(null);

  const textColor = isDark ? 'text-white' : 'text-gray-900';
  const subtextColor = isDark ? 'text-gray-400' : 'text-gray-600';
  const cardBg = isDark ? 'bg-gray-800' : 'bg-white';

  // Check if user is part of this match
  const isUserInMatch = match?.creator_id === profile?.id || 
    match?.participants?.some((p) => p.user_id === profile?.id);
  const isCreator = match?.creator_id === profile?.id;

  // Subscribe to realtime chat
  useEffect(() => {
    if (!id || !isUserInMatch) return;

    const channel = supabase
      .channel(`chat:${id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `match_id=eq.${id}`,
        },
        () => {
          refetchChat();
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [id, isUserInMatch, refetchChat]);

  const handleJoin = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await joinMatch.mutateAsync(id);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      refetch();
    } catch (error) {
      Alert.alert(t('common.error'), (error as Error).message);
    }
  };

  const handleLeave = () => {
    Alert.alert(
      t('matches.leaveMatch'),
      'Are you sure you want to leave this match?',
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('matches.leaveMatch'),
          style: 'destructive',
          onPress: async () => {
            try {
              await leaveMatch.mutateAsync(id);
              refetch();
            } catch (error) {
              Alert.alert(t('common.error'), (error as Error).message);
            }
          },
        },
      ]
    );
  };

  const handleSendMessage = async () => {
    if (!messageText.trim()) return;
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await sendMessage.mutateAsync({ matchId: id, content: messageText.trim() });
      setMessageText('');
    } catch (error) {
      Alert.alert(t('common.error'), (error as Error).message);
    }
  };

  if (isLoading || !match) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center">
        <Text className={textColor}>{t('common.loading')}</Text>
      </SafeAreaView>
    );
  }

  const sportConfig = SPORTS[match.sport];

  if (showChat) {
    return (
      <SafeAreaView className="flex-1" edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1"
        >
          {/* Chat Header */}
          <View className={`flex-row items-center px-4 py-3 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
            <Pressable
              className="w-10 h-10 rounded-full items-center justify-center"
              onPress={() => setShowChat(false)}
            >
              <Ionicons name="arrow-back" size={24} color={isDark ? '#fff' : '#000'} />
            </Pressable>
            <Text className={`flex-1 text-lg font-bold ${textColor} ml-2`}>{t('chat.title')}</Text>
          </View>

          {/* Chat Messages */}
          <FlatList
            ref={chatScrollRef}
            data={chatMessages}
            keyExtractor={(item) => item.id}
            className="flex-1 px-4"
            contentContainerStyle={{ paddingVertical: 16 }}
            onContentSizeChange={() => chatScrollRef.current?.scrollToEnd({ animated: true })}
            renderItem={({ item }) => {
              const isOwnMessage = item.sender_id === profile?.id;
              return (
                <View className={`flex-row mb-3 ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>
                  {!isOwnMessage && (
                    <View className="w-8 h-8 rounded-full bg-primary items-center justify-center mr-2">
                      <Text className="text-white text-xs font-bold">
                        {getInitials(item.sender?.full_name || 'U')}
                      </Text>
                    </View>
                  )}
                  <View className={`max-w-[75%] ${isOwnMessage ? 'bg-primary' : cardBg} rounded-2xl px-4 py-2`}>
                    {!isOwnMessage && (
                      <Text className={`text-xs font-medium ${subtextColor} mb-1`}>
                        {item.sender?.full_name}
                      </Text>
                    )}
                    <Text className={isOwnMessage ? 'text-white' : textColor}>
                      {item.content}
                    </Text>
                  </View>
                </View>
              );
            }}
            ListEmptyComponent={
              <View className="flex-1 items-center justify-center py-20">
                <Ionicons name="chatbubbles-outline" size={48} color={isDark ? '#6B7280' : '#9CA3AF'} />
                <Text className={`${subtextColor} mt-2`}>{t('chat.noMessages')}</Text>
              </View>
            }
          />

          {/* Message Input */}
          <View className={`px-4 py-3 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
            <View className={`flex-row items-center ${cardBg} rounded-full px-4`}>
              <TextInput
                className={`flex-1 py-3 ${textColor}`}
                placeholder={t('chat.placeholder')}
                placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
                value={messageText}
                onChangeText={setMessageText}
                multiline
              />
              <Pressable
                className={`w-10 h-10 rounded-full items-center justify-center ${messageText.trim() ? 'bg-primary' : ''}`}
                onPress={handleSendMessage}
                disabled={!messageText.trim()}
              >
                <Ionicons 
                  name="send" 
                  size={20} 
                  color={messageText.trim() ? '#fff' : isDark ? '#6B7280' : '#9CA3AF'} 
                />
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={['top']}>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="flex-row items-center px-6 py-4">
          <Pressable
            className="w-10 h-10 rounded-full items-center justify-center -ml-2"
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color={isDark ? '#fff' : '#000'} />
          </Pressable>
          <Text className={`flex-1 text-lg font-bold ${textColor} ml-2`}>{t('matches.matchDetails')}</Text>
          {isUserInMatch && (
            <Pressable
              className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center"
              onPress={() => setShowChat(true)}
            >
              <Ionicons name="chatbubbles" size={20} color={COLORS.primary} />
            </Pressable>
          )}
        </View>

        {/* Match Info Card */}
        <View className={`mx-6 ${cardBg} rounded-2xl p-6`}>
          <View className="flex-row items-center mb-4">
            <View 
              className="w-16 h-16 rounded-full items-center justify-center mr-4"
              style={{ backgroundColor: sportConfig?.color + '20' }}
            >
              <Text className="text-4xl">{sportConfig?.icon}</Text>
            </View>
            <View className="flex-1">
              <Text className={`text-2xl font-bold ${textColor}`}>{t(`sports.${match.sport}`)}</Text>
              <View className="flex-row items-center mt-1">
                <View className={`px-2 py-0.5 rounded-full ${
                  match.status === 'open' ? 'bg-green-500/20' : 'bg-orange-500/20'
                }`}>
                  <Text className={`text-sm font-medium ${
                    match.status === 'open' ? 'text-green-600' : 'text-orange-600'
                  }`}>
                    {t(`matches.status.${match.status}`)}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Details */}
          <View className="space-y-4">
            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center">
                <Ionicons name="calendar" size={20} color={COLORS.primary} />
              </View>
              <View className="ml-3">
                <Text className={`text-sm ${subtextColor}`}>{t('matches.dateTime')}</Text>
                <Text className={`font-medium ${textColor}`}>
                  {formatDate(match.date_time)} • {formatTime(match.date_time)}
                </Text>
              </View>
            </View>

            {match.location_text && (
              <View className="flex-row items-center">
                <View className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center">
                  <Ionicons name="location" size={20} color={COLORS.primary} />
                </View>
                <View className="ml-3">
                  <Text className={`text-sm ${subtextColor}`}>{t('matches.location')}</Text>
                  <Text className={`font-medium ${textColor}`}>{match.location_text}</Text>
                </View>
              </View>
            )}

            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center">
                <Ionicons name="trophy" size={20} color={COLORS.primary} />
              </View>
              <View className="ml-3">
                <Text className={`text-sm ${subtextColor}`}>{t('matches.skillLevel')}</Text>
                <Text className={`font-medium ${textColor}`}>{t(`skills.${match.skill_required}`)}</Text>
              </View>
            </View>

            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center">
                <Ionicons name="cash" size={20} color={COLORS.primary} />
              </View>
              <View className="ml-3">
                <Text className={`text-sm ${subtextColor}`}>{t('matches.fee')}</Text>
                <Text className={`font-medium ${match.fee_per_player > 0 ? 'text-primary' : 'text-green-500'}`}>
                  {match.fee_per_player > 0 ? formatCurrency(match.fee_per_player) : t('matches.free')}
                </Text>
              </View>
            </View>
          </View>

          {/* Description */}
          {match.description && (
            <View className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <Text className={`text-sm ${subtextColor} mb-1`}>{t('matches.description')}</Text>
              <Text className={textColor}>{match.description}</Text>
            </View>
          )}
        </View>

        {/* Creator */}
        <View className={`mx-6 mt-4 ${cardBg} rounded-xl p-4`}>
          <Text className={`text-sm ${subtextColor} mb-2`}>{t('matches.createdBy')}</Text>
          <View className="flex-row items-center">
            {match.creator?.avatar_url ? (
              <Image
                source={{ uri: match.creator.avatar_url }}
                style={{ width: 44, height: 44, borderRadius: 22 }}
              />
            ) : (
              <View className="w-11 h-11 rounded-full bg-primary items-center justify-center">
                <Text className="text-white font-bold">
                  {getInitials(match.creator?.full_name || 'U')}
                </Text>
              </View>
            )}
            <View className="ml-3">
              <Text className={`font-medium ${textColor}`}>{match.creator?.full_name}</Text>
              {match.creator?.city && (
                <Text className={`text-sm ${subtextColor}`}>{match.creator.city}</Text>
              )}
            </View>
          </View>
        </View>

        {/* Participants */}
        <View className={`mx-6 mt-4 ${cardBg} rounded-xl p-4 mb-32`}>
          <View className="flex-row items-center justify-between mb-3">
            <Text className={`font-semibold ${textColor}`}>{t('matches.players')}</Text>
            <Text className={subtextColor}>
              {match.current_players}/{match.max_players}
            </Text>
          </View>
          <View className="space-y-3">
            {match.participants?.map((participant) => (
              <View key={participant.id} className="flex-row items-center">
                {participant.user?.avatar_url ? (
                  <Image
                    source={{ uri: participant.user.avatar_url }}
                    style={{ width: 40, height: 40, borderRadius: 20 }}
                  />
                ) : (
                  <View className="w-10 h-10 rounded-full bg-gray-400 items-center justify-center">
                    <Text className="text-white text-sm font-bold">
                      {getInitials(participant.user?.full_name || 'U')}
                    </Text>
                  </View>
                )}
                <Text className={`ml-3 font-medium ${textColor}`}>
                  {participant.user?.full_name}
                </Text>
                {participant.user_id === match.creator_id && (
                  <View className="ml-2 px-2 py-0.5 bg-primary/20 rounded-full">
                    <Text className="text-xs text-primary font-medium">Host</Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action */}
      <View 
        className={`absolute bottom-0 left-0 right-0 ${cardBg} px-6 py-4 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'}`}
        style={{ paddingBottom: 34 }}
      >
        {!isUserInMatch && match.status === 'open' ? (
          <Pressable
            className={`w-full py-4 bg-primary rounded-xl items-center ${joinMatch.isPending ? 'opacity-50' : ''}`}
            onPress={handleJoin}
            disabled={joinMatch.isPending}
          >
            <Text className="text-white text-lg font-semibold">
              {joinMatch.isPending ? t('common.loading') : t('matches.joinMatch')}
            </Text>
          </Pressable>
        ) : isUserInMatch && !isCreator ? (
          <Pressable
            className="w-full py-4 bg-red-500 rounded-xl items-center"
            onPress={handleLeave}
          >
            <Text className="text-white text-lg font-semibold">{t('matches.leaveMatch')}</Text>
          </Pressable>
        ) : match.status === 'full' && !isUserInMatch ? (
          <View className="w-full py-4 bg-gray-300 dark:bg-gray-600 rounded-xl items-center">
            <Text className="text-gray-600 dark:text-gray-300 text-lg font-semibold">
              {t('matches.matchFull')}
            </Text>
          </View>
        ) : (
          <Pressable
            className="w-full py-4 bg-primary rounded-xl items-center"
            onPress={() => setShowChat(true)}
          >
            <Text className="text-white text-lg font-semibold">{t('matches.chat')}</Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}











