import { useQuery } from '@tanstack/react-query';
import { supabase } from '../supabase';
import { queryKeys } from '../query';
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, format } from 'date-fns';

interface RevenueData {
  total: number;
  bookings: number;
  avgBookingValue: number;
}

interface OccupancyData {
  rate: number;
  totalSlots: number;
  bookedSlots: number;
}

interface CourtPopularity {
  courtId: string;
  courtName: string;
  bookings: number;
  revenue: number;
}

export function useVenueRevenue(venueId: string, period: 'week' | 'month') {
  return useQuery({
    queryKey: queryKeys.analytics.revenue(venueId, period),
    queryFn: async (): Promise<RevenueData> => {
      const now = new Date();
      const start = period === 'week' ? startOfWeek(now) : startOfMonth(now);
      const end = period === 'week' ? endOfWeek(now) : endOfMonth(now);

      // Get all courts for this venue
      const { data: courts } = await supabase
        .from('courts')
        .select('id')
        .eq('venue_id', venueId);

      if (!courts?.length) {
        return { total: 0, bookings: 0, avgBookingValue: 0 };
      }

      const courtIds = courts.map((c) => c.id);

      const { data: bookings, error } = await supabase
        .from('bookings')
        .select('total_price')
        .in('court_id', courtIds)
        .eq('status', 'confirmed')
        .in('payment_status', ['paid', 'pay_on_arrival'])
        .gte('start_time', start.toISOString())
        .lte('start_time', end.toISOString());

      if (error) throw error;

      const total = bookings?.reduce((sum, b) => sum + Number(b.total_price), 0) || 0;
      const count = bookings?.length || 0;

      return {
        total,
        bookings: count,
        avgBookingValue: count > 0 ? total / count : 0,
      };
    },
    enabled: !!venueId,
  });
}

export function useVenueOccupancy(venueId: string) {
  return useQuery({
    queryKey: queryKeys.analytics.occupancy(venueId),
    queryFn: async (): Promise<OccupancyData> => {
      const now = new Date();
      const weekStart = startOfWeek(now);
      const weekEnd = endOfWeek(now);

      // Get all courts for this venue
      const { data: courts } = await supabase
        .from('courts')
        .select('id')
        .eq('venue_id', venueId)
        .eq('is_active', true);

      if (!courts?.length) {
        return { rate: 0, totalSlots: 0, bookedSlots: 0 };
      }

      const courtIds = courts.map((c) => c.id);

      // Get venue operating hours
      const { data: venue } = await supabase
        .from('venues')
        .select('opening_time, closing_time')
        .eq('id', venueId)
        .single();

      // Calculate total available slots (assuming 1-hour slots, 7 days)
      const openHour = venue?.opening_time ? parseInt(venue.opening_time.split(':')[0]) : 6;
      const closeHour = venue?.closing_time ? parseInt(venue.closing_time.split(':')[0]) : 23;
      const hoursPerDay = closeHour - openHour;
      const totalSlots = hoursPerDay * 7 * courts.length;

      // Get booked slots this week
      const { data: bookings } = await supabase
        .from('bookings')
        .select('start_time, end_time')
        .in('court_id', courtIds)
        .neq('status', 'cancelled')
        .gte('start_time', weekStart.toISOString())
        .lte('start_time', weekEnd.toISOString());

      const bookedSlots = bookings?.length || 0;
      const rate = totalSlots > 0 ? (bookedSlots / totalSlots) * 100 : 0;

      return {
        rate: Math.round(rate * 10) / 10,
        totalSlots,
        bookedSlots,
      };
    },
    enabled: !!venueId,
  });
}

export function usePopularCourts(venueId: string) {
  return useQuery({
    queryKey: ['popularCourts', venueId],
    queryFn: async (): Promise<CourtPopularity[]> => {
      const { data: courts } = await supabase
        .from('courts')
        .select('id, name')
        .eq('venue_id', venueId);

      if (!courts?.length) return [];

      const popularity: CourtPopularity[] = [];

      for (const court of courts) {
        const { data: bookings } = await supabase
          .from('bookings')
          .select('total_price')
          .eq('court_id', court.id)
          .neq('status', 'cancelled')
          .gte('start_time', startOfMonth(new Date()).toISOString());

        const revenue = bookings?.reduce((sum, b) => sum + Number(b.total_price), 0) || 0;

        popularity.push({
          courtId: court.id,
          courtName: court.name,
          bookings: bookings?.length || 0,
          revenue,
        });
      }

      return popularity.sort((a, b) => b.bookings - a.bookings);
    },
    enabled: !!venueId,
  });
}











