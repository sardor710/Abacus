import { create } from 'zustand';
import { Booking, BookingWithDetails } from '@actra/shared';
import { supabase } from '../supabase';

interface BookingState {
  // Selected booking flow
  selectedDate: Date | null;
  selectedCourtId: string | null;
  selectedSlots: { start: Date; end: Date }[];
  totalPrice: number;
  
  // Actions
  setSelectedDate: (date: Date | null) => void;
  setSelectedCourt: (courtId: string | null) => void;
  addSlot: (slot: { start: Date; end: Date }, price: number) => void;
  removeSlot: (slot: { start: Date; end: Date }, price: number) => void;
  clearSelection: () => void;
  
  // API calls
  createBooking: (
    courtId: string,
    startTime: Date,
    endTime: Date,
    totalPrice: number,
    payOnArrival: boolean
  ) => Promise<{ booking: Booking | null; error: Error | null }>;
  
  cancelBooking: (bookingId: string) => Promise<{ error: Error | null }>;
}

export const useBookingStore = create<BookingState>((set, get) => ({
  selectedDate: null,
  selectedCourtId: null,
  selectedSlots: [],
  totalPrice: 0,

  setSelectedDate: (date) => set({ selectedDate: date, selectedSlots: [], totalPrice: 0 }),
  
  setSelectedCourt: (courtId) => set({ selectedCourtId: courtId, selectedSlots: [], totalPrice: 0 }),
  
  addSlot: (slot, price) => set((state) => ({
    selectedSlots: [...state.selectedSlots, slot],
    totalPrice: state.totalPrice + price,
  })),
  
  removeSlot: (slot, price) => set((state) => ({
    selectedSlots: state.selectedSlots.filter(
      (s) => s.start.getTime() !== slot.start.getTime()
    ),
    totalPrice: Math.max(0, state.totalPrice - price),
  })),
  
  clearSelection: () => set({
    selectedDate: null,
    selectedCourtId: null,
    selectedSlots: [],
    totalPrice: 0,
  }),

  createBooking: async (courtId, startTime, endTime, totalPrice, payOnArrival) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Check for conflicts first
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

      get().clearSelection();
      return { booking: data, error: null };
    } catch (error) {
      return { booking: null, error: error as Error };
    }
  },

  cancelBooking: async (bookingId) => {
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ status: 'cancelled' })
        .eq('id', bookingId);

      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  },
}));











