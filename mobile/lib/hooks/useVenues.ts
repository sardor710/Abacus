import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../supabase';
import { queryKeys } from '../query';
import { Venue, VenueWithCourts, VenueInsert, VenueUpdate, SportType } from '@actra/shared';

interface VenueFilters {
  sport?: SportType;
  search?: string;
  nearLat?: number;
  nearLng?: number;
  radius?: number; // km
}

export function useVenues(filters?: VenueFilters) {
  return useQuery({
    queryKey: queryKeys.venues.list(filters),
    queryFn: async (): Promise<Venue[]> => {
      let query = supabase
        .from('venues')
        .select('*')
        .eq('status', 'approved')
        .order('created_at', { ascending: false });

      if (filters?.search) {
        query = query.ilike('name', `%${filters.search}%`);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    },
  });
}

export function useVenue(venueId: string) {
  return useQuery({
    queryKey: queryKeys.venues.detail(venueId),
    queryFn: async (): Promise<VenueWithCourts | null> => {
      const { data, error } = await supabase
        .from('venues')
        .select(`
          *,
          courts (*)
        `)
        .eq('id', venueId)
        .single();

      if (error) throw error;
      return data as VenueWithCourts;
    },
    enabled: !!venueId,
  });
}

export function useMyVenues() {
  return useQuery({
    queryKey: queryKeys.venues.myVenues,
    queryFn: async (): Promise<Venue[]> => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      // First get venue IDs where the user is staff
      const { data: staffRecords, error: staffError } = await supabase
        .from('venue_staff')
        .select('venue_id')
        .eq('user_id', user.id);

      if (staffError) throw staffError;
      
      const venueIds = staffRecords?.map(r => r.venue_id) || [];
      if (venueIds.length === 0) return [];

      const { data, error } = await supabase
        .from('venues')
        .select('*')
        .in('id', venueIds)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    },
  });
}

export function useCreateVenue() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (venue: Omit<VenueInsert, 'owner_id'>) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('venues')
        .insert({ ...venue, owner_id: user.id })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.venues.myVenues });
    },
  });
}

export function useUpdateVenue() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: VenueUpdate }) => {
      const { data, error } = await supabase
        .from('venues')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.venues.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.venues.myVenues });
    },
  });
}

export function useFavoriteVenues() {
  return useQuery({
    queryKey: queryKeys.favorites.venues,
    queryFn: async (): Promise<Venue[]> => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      const { data, error } = await supabase
        .from('favorites')
        .select(`
          venue:venues (*)
        `)
        .eq('user_id', user.id);

      if (error) throw error;
      return data?.map((f) => f.venue).filter(Boolean) as Venue[] || [];
    },
  });
}

export function useToggleFavorite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ venueId, isFavorite }: { venueId: string; isFavorite: boolean }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      if (isFavorite) {
        const { error } = await supabase
          .from('favorites')
          .delete()
          .eq('user_id', user.id)
          .eq('venue_id', venueId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('favorites')
          .insert({ user_id: user.id, venue_id: venueId });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.favorites.venues });
    },
  });
}











