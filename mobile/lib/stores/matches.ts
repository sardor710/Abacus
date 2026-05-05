import { create } from 'zustand';
import { Match, MatchInsert, SportType, SkillLevel } from '@actra/shared';
import { supabase } from '../supabase';

interface MatchFilters {
  sport?: SportType;
  skillLevel?: SkillLevel;
  date?: Date;
}

interface MatchState {
  filters: MatchFilters;
  
  // Actions
  setFilters: (filters: MatchFilters) => void;
  clearFilters: () => void;
  
  // API calls
  createMatch: (match: Omit<MatchInsert, 'creator_id'>) => Promise<{ match: Match | null; error: Error | null }>;
  joinMatch: (matchId: string) => Promise<{ error: Error | null }>;
  leaveMatch: (matchId: string) => Promise<{ error: Error | null }>;
  cancelMatch: (matchId: string) => Promise<{ error: Error | null }>;
}

export const useMatchStore = create<MatchState>((set) => ({
  filters: {},

  setFilters: (filters) => set((state) => ({ filters: { ...state.filters, ...filters } })),
  
  clearFilters: () => set({ filters: {} }),

  createMatch: async (matchData) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('matches')
        .insert({
          ...matchData,
          creator_id: user.id,
        })
        .select()
        .single();

      if (error) throw error;

      // Add creator as first participant
      await supabase.from('match_participants').insert({
        match_id: data.id,
        user_id: user.id,
      });

      return { match: data, error: null };
    } catch (error) {
      return { match: null, error: error as Error };
    }
  },

  joinMatch: async (matchId) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Check if match is full
      const { data: match } = await supabase
        .from('matches')
        .select('current_players, max_players, status')
        .eq('id', matchId)
        .single();

      if (!match) throw new Error('Match not found');
      if (match.status === 'full') throw new Error('Match is full');
      if (match.current_players >= match.max_players) throw new Error('Match is full');

      const { error } = await supabase.from('match_participants').insert({
        match_id: matchId,
        user_id: user.id,
      });

      if (error) throw error;

      // Send notification to match creator
      const { data: matchData } = await supabase
        .from('matches')
        .select('creator_id')
        .eq('id', matchId)
        .single();

      if (matchData && matchData.creator_id !== user.id) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', user.id)
          .single();

        await supabase.from('notifications').insert({
          user_id: matchData.creator_id,
          title: 'New Player Joined',
          body: `${profile?.full_name || 'Someone'} joined your match!`,
          type: 'match_joined',
          data: { match_id: matchId },
        });
      }

      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  },

  leaveMatch: async (matchId) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('match_participants')
        .delete()
        .eq('match_id', matchId)
        .eq('user_id', user.id);

      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  },

  cancelMatch: async (matchId) => {
    try {
      const { error } = await supabase
        .from('matches')
        .update({ status: 'cancelled' })
        .eq('id', matchId);

      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  },
}));











