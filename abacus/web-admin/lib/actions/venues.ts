'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createVenueAction(payload: any) {
  const supabase = createClient()
  
  const { data: userData, error: userError } = await supabase.auth.getUser()
  if (userError || !userData.user) {
    throw new Error('Unauthorized')
  }

  if (!payload.name || !payload.address) {
    throw new Error('Name and address are required.')
  }

  let location = null
  if (payload.lat && payload.lng) {
    location = `POINT(${payload.lng} ${payload.lat})`
  }

  const { data: venue, error: venueError } = await (supabase as any)
    .from('venues')
    .insert({
      name: payload.name,
      description: payload.description,
      address: payload.address,
      location,
      images: payload.images || [],
      owner_id: userData.user.id,
      status: payload.status || 'pending',
      amenities: payload.amenities || [],
      opening_time: payload.opening_time || '08:00:00',
      closing_time: payload.closing_time || '22:00:00',
      contact_phone: payload.contact_phone,
      contact_email: payload.contact_email,
    })
    .select()
    .single()

  if (venueError) {
    throw new Error(venueError.message)
  }

  if (venue && payload.courts && payload.courts.length > 0) {
    const courtsToInsert = payload.courts.map((court: any) => ({
      venue_id: venue.id,
      name: court.name,
      sport_type: court.sport_type,
      base_price: court.base_price,
      capacity: court.capacity,
      is_indoor: court.is_indoor,
      is_active: court.is_active,
      description: court.description
    }))

    const { error: courtsError } = await (supabase as any)
      .from('courts')
      .insert(courtsToInsert)

    if (courtsError) {
      console.error('Error creating courts:', courtsError)
    }
  }

  revalidatePath('/owner/venues')
  redirect(`/owner/venues/${venue.id}`)
}

export async function updateVenueAction(venueId: string, payload: any) {
  const supabase = createClient()

  if (!payload.name || !payload.address) {
    throw new Error('Name and address are required.')
  }

  let location = null
  if (payload.lat && payload.lng) {
    location = `POINT(${payload.lng} ${payload.lat})`
  }

  const { error: venueError } = await (supabase as any)
    .from('venues')
    .update({
      name: payload.name,
      description: payload.description,
      address: payload.address,
      location,
      images: payload.images || [],
      status: payload.status,
      amenities: payload.amenities || [],
      opening_time: payload.opening_time || '08:00:00',
      closing_time: payload.closing_time || '22:00:00',
      contact_phone: payload.contact_phone,
      contact_email: payload.contact_email,
    })
    .eq('id', venueId)

  if (venueError) {
    throw new Error(venueError.message)
  }

  if (payload.courts) {
    for (const court of payload.courts) {
      const courtData = {
        name: court.name,
        sport_type: court.sport_type,
        base_price: court.base_price,
        capacity: court.capacity,
        is_indoor: court.is_indoor,
        is_active: court.is_active,
        description: court.description,
        venue_id: venueId
      }

      if (court.id) {
        const { error: courtError } = await (supabase as any).from('courts').update(courtData).eq('id', court.id)
        if (courtError) console.error('Error updating court:', courtError)
      } else {
        const { error: courtError } = await (supabase as any).from('courts').insert(courtData)
        if (courtError) console.error('Error inserting court:', courtError)
      }
    }
  }

  revalidatePath(`/owner/venues/${venueId}`)
  revalidatePath('/owner/venues')
}
