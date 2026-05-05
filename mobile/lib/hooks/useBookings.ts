import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../supabase';
import { queryKeys } from '../query';
import { Booking, BookingWithDetails, Court, Venue } from '@actra/shared';
import { startOfDay, endOfDay, format } from 'date-fns';

export function useMyBookings(type: 'upcoming' | 'past' = 'upcoming') {
  return useQuery({
    queryKey: queryKeys.bookings.list({ type }),
    queryFn: async (): Promise<BookingWithDetails[]> => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      const now = new Date().toISOString();
      let query = supabase
        .from('bookings')
        .select(`
          *,
          court:courts (
            *,
            venue:venues (*)
          )
        `)
        .eq('user_id', user.id);

      if (type === 'upcoming') {
        query = query
          .gte('start_time', now)
          .neq('status', 'cancelled')
          .order('start_time', { ascending: true });
      } else {
        query = query
          .lt('start_time', now)
          .order('start_time', { ascending: false });
      }

      const { data, error } = await query;
      if (error) throw error;
      return (data || []) as unknown as BookingWithDetails[];
    },
  });
}

export function useBooking(bookingId: string) {
  return useQuery({
    queryKey: queryKeys.bookings.detail(bookingId),
    queryFn: async (): Promise<BookingWithDetails | null> => {
      const { data, error } = await supabase
        .from('bookings')
        .select(`
          *,
          court:courts (
            *,
            venue:venues (*)
          ),
          user:profiles (*)
        `)
        .eq('id', bookingId)
        .single();

      if (error) throw error;
      return data as unknown as BookingWithDetails;
    },
    enabled: !!bookingId,
  });
}

export function useCourtBookings(courtId: string, date: Date) {
  const dateStr = format(date, 'yyyy-MM-dd');
  
  return useQuery({
    queryKey: queryKeys.bookings.byCourt(courtId, dateStr),
    queryFn: async (): Promise<Booking[]> => {
      const dayStart = startOfDay(date).toISOString();
      const dayEnd = endOfDay(date).toISOString();

      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .eq('court_id', courtId)
        .neq('status', 'cancelled')
        .gte('start_time', dayStart)
        .lte('start_time', dayEnd);

      if (error) throw error;
      return data || [];
    },
    enabled: !!courtId,
  });
}

// For venue owners
export function useVenueBookings(venueId: string, date?: Date) {
  const dateStr = date ? format(date, 'yyyy-MM-dd') : 'all';
  
  return useQuery({
    queryKey: ['venueBookings', venueId, dateStr],
    queryFn: async (): Promise<BookingWithDetails[]> => {
      // First get all courts for this venue
      const { data: courts } = await supabase
        .from('courts')
        .select('id')
        .eq('venue_id', venueId);

      if (!courts?.length) return [];

      const courtIds = courts.map((c) => c.id);

      let query = supabase
        .from('bookings')
        .select(`
          *,
          court:courts (*),
          user:profiles (*)
        `)
        .in('court_id', courtIds)
        .order('start_time', { ascending: true });

      if (date) {
        const dayStart = startOfDay(date).toISOString();
        const dayEnd = endOfDay(date).toISOString();
        query = query.gte('start_time', dayStart).lte('start_time', dayEnd);
      }

      const { data, error } = await query;
      if (error) throw error;
      return (data || []) as unknown as BookingWithDetails[];
    },
    enabled: !!venueId,
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      courtId,
      startTime,
      endTime,
      totalPrice,
      payOnArrival,
    }: {
      courtId: string;
      startTime: Date;
      endTime: Date;
      totalPrice: number;
      payOnArrival: boolean;
    }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Check for conflicts
      const { data: hasConflict } = await supabase.rpc('check_booking_conflict', {
        p_court_id: courtId,
        p_start_time: startTime.toISOString(),
        p_end_time: endTime.toISOString(),
      });

      if (hasConflict) {
        throw new Error('This slot is no longer available');
      }

      const { data, error } = await supabase
        .from('bookings')
        .insert({
          court_id: courtId,
          user_id: user.id,
          start_time: startTime.toISOString(),
          end_time: endTime.toISOString(),
          total_price: totalPrice,
          status: 'confirmed',
          payment_status: payOnArrival ? 'pay_on_arrival' : 'pending',
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
    },
  });
}

export function useCreateWalkInBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      courtId,
      startTime,
      endTime,
      totalPrice,
      notes,
    }: {
      courtId: string;
      startTime: Date;
      endTime: Date;
      totalPrice: number;
      notes?: string;
    }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('bookings')
        .insert({
          court_id: courtId,
          user_id: user.id,
          start_time: startTime.toISOString(),
          end_time: endTime.toISOString(),
          total_price: totalPrice,
          status: 'confirmed',
          payment_status: 'paid',
          is_walk_in: true,
          notes,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
    },
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (bookingId: string) => {
      const { error } = await supabase
        .from('bookings')
        .update({ status: 'cancelled' })
        .eq('id', bookingId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
    },
  });
}











