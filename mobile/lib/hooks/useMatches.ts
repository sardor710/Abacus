import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../supabase';
import { queryKeys } from '../query';
import { Match, MatchWithParticipants, MatchInsert, SportType, SkillLevel, ChatMessage, Profile } from '@actra/shared';

interface MatchFilters {
  sport?: SportType;
  skillLevel?: SkillLevel;
  date?: string;
}

export function useMatches(filters?: MatchFilters) {
  return useQuery({
    queryKey: queryKeys.matches.list(filters),
    queryFn: async (): Promise<MatchWithParticipants[]> => {
      let query = supabase
        .from('matches')
        .select(`
          *,
          creator:profiles!creator_id (*),
          venue:venues (*),
          participants:match_participants (
            *,
            user:profiles (*)
          )
        `)
        .in('status', ['open', 'full'])
        .eq('is_private', false)
        .gte('date_time', new Date().toISOString())
        .order('date_time', { ascending: true });

      if (filters?.sport) {
        query = query.eq('sport', filters.sport);
      }
      if (filters?.skillLevel) {
        query = query.eq('skill_required', filters.skillLevel);
      }
      if (filters?.date) {
        query = query.gte('date_time', `${filters.date}T00:00:00`).lt('date_time', `${filters.date}T23:59:59`);
      }

      const { data, error } = await query;
      if (error) throw error;
      return (data || []) as unknown as MatchWithParticipants[];
    },
  });
}

export function useMatch(matchId: string) {
  return useQuery({
    queryKey: queryKeys.matches.detail(matchId),
    queryFn: async (): Promise<MatchWithParticipants | null> => {
      const { data, error } = await supabase
        .from('matches')
        .select(`
          *,
          creator:profiles!creator_id (*),
          venue:venues (*),
          participants:match_participants (
            *,
            user:profiles (*)
          )
        `)
        .eq('id', matchId)
        .single();

      if (error) throw error;
      return data as unknown as MatchWithParticipants;
    },
    enabled: !!matchId,
  });
}

export function useMyMatches() {
  return useQuery({
    queryKey: ['myMatches'],
    queryFn: async (): Promise<MatchWithParticipants[]> => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      // Get matches where user is creator or participant
      const { data: participantData } = await supabase
        .from('match_participants')
        .select('match_id')
        .eq('user_id', user.id);

      const matchIds = participantData?.map((p) => p.match_id) || [];

      const { data, error } = await supabase
        .from('matches')
        .select(`
          *,
          creator:profiles!creator_id (*),
          venue:venues (*),
          participants:match_participants (
            *,
            user:profiles (*)
          )
        `)
        .or(`creator_id.eq.${user.id},id.in.(${matchIds.join(',')})`)
        .neq('status', 'cancelled')
        .gte('date_time', new Date().toISOString())
        .order('date_time', { ascending: true });

      if (error) throw error;
      return (data || []) as unknown as MatchWithParticipants[];
    },
  });
}

export function useCreateMatch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (matchData: Omit<MatchInsert, 'creator_id'>) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('matches')
        .insert({ ...matchData, creator_id: user.id })
        .select()
        .single();

      if (error) throw error;

      // Add creator as first participant
      await supabase.from('match_participants').insert({
        match_id: data.id,
        user_id: user.id,
      });

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.matches.all });
    },
  });
}

export function useJoinMatch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (matchId: string) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Check if already joined
      const { data: existing } = await supabase
        .from('match_participants')
        .select('id')
        .eq('match_id', matchId)
        .eq('user_id', user.id)
        .single();

      if (existing) throw new Error('Already joined this match');

      const { error } = await supabase.from('match_participants').insert({
        match_id: matchId,
        user_id: user.id,
      });

      if (error) throw error;

      // Send notification to creator
      const { data: match } = await supabase
        .from('matches')
        .select('creator_id')
        .eq('id', matchId)
        .single();

      if (match && match.creator_id !== user.id) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', user.id)
          .single();

        await supabase.from('notifications').insert({
          user_id: match.creator_id,
          title: 'New Player Joined',
          body: `${profile?.full_name || 'Someone'} joined your match!`,
          type: 'match_joined',
          data: { match_id: matchId },
        });
      }
    },
    onSuccess: (_, matchId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.matches.detail(matchId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.matches.all });
    },
  });
}

export function useLeaveMatch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (matchId: string) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('match_participants')
        .delete()
        .eq('match_id', matchId)
        .eq('user_id', user.id);

      if (error) throw error;
    },
    onSuccess: (_, matchId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.matches.detail(matchId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.matches.all });
    },
  });
}

// Match Chat
export function useMatchChat(matchId: string) {
  return useQuery({
    queryKey: queryKeys.matches.chat(matchId),
    queryFn: async (): Promise<(ChatMessage & { sender: Profile })[]> => {
      const { data, error } = await supabase
        .from('chat_messages')
        .select(`
          *,
          sender:profiles!sender_id (*)
        `)
        .eq('match_id', matchId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      return (data || []) as unknown as (ChatMessage & { sender: Profile })[];
    },
    enabled: !!matchId,
    refetchInterval: 5000, // Poll every 5 seconds (or use realtime)
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ matchId, content }: { matchId: string; content: string }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('chat_messages')
        .insert({
          match_id: matchId,
          sender_id: user.id,
          content,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, { matchId }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.matches.chat(matchId) });
    },
  });
}











