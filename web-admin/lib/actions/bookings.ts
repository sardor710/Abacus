'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createManualBooking(formData: {
  venueId: string
  courtId: string
  userId?: string
  customerName?: string
  startTime: string
  endTime: string
  notes?: string
}) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  // Verify ownership
  const { data: venue } = await supabase
    .from('venues')
    .select('owner_id')
    .eq('id', formData.venueId)
    .single()

  if (!venue || (venue as any).owner_id !== user.id) {
    throw new Error('You do not own this venue')
  }

  // Calculate price using SQL function
  const { data: totalPrice } = await (supabase as any).rpc('calculate_booking_price', {
    p_court_id: formData.courtId,
    p_start_time: formData.startTime,
    p_end_time: formData.endTime
  })

  // Create booking
  const { data, error } = await (supabase as any)
    .from('bookings')
    .insert({
      court_id: formData.courtId,
      user_id: formData.userId || user.id, // Fallback to owner if no user selected
      start_time: formData.startTime,
      end_time: formData.endTime,
      total_price: totalPrice,
      status: 'confirmed',
      payment_status: 'pay_on_arrival',
      is_walk_in: true,
      notes: formData.customerName ? `Customer: ${formData.customerName}. ${formData.notes || ''}` : formData.notes
    })
    .select()
    .single()

  if (error) throw new Error(error.message)

  revalidatePath(`/owner/venues/${formData.venueId}`)
  return data
}

export async function getVenueCalendarData(venueId: string, startDate: string, endDate: string) {
  const supabase = createClient()
  
  // Get courts for the venue
  const { data: courts } = await supabase
    .from('courts')
    .select('id, name')
    .eq('venue_id', venueId)
  
  const courtIds = ((courts as any[]) ?? []).map(c => c.id)
  if (courtIds.length === 0) return []

  // Get bookings in range
  const { data: bookings } = await supabase
    .from('bookings')
    .select(`
      id,
      start_time,
      end_time,
      status,
      court_id,
      notes,
      user:profiles!user_id (full_name, phone)
    `)
    .in('court_id', courtIds)
    .gte('start_time', startDate)
    .lte('end_time', endDate)
    .neq('status', 'cancelled')

  return bookings || []
}
