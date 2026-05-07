'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { SportType } from '@actra/shared'

export async function createVenueAction(formData: FormData, amenities: string[], categories: SportType[], pricing: { hourlyRate: number }) {
  const supabase = createClient()
  
  const { data: userData, error: userError } = await supabase.auth.getUser()
  if (userError || !userData.user) {
    throw new Error('Unauthorized')
  }

  const name = formData.get('name') as string
  const address = formData.get('address') as string
  const opening_time = (formData.get('opening_time') as string) || '08:00:00'
  const closing_time = (formData.get('closing_time') as string) || '22:00:00'
  const contact_phone = formData.get('contact_phone') as string
  const contact_email = formData.get('contact_email') as string
  
  // Validate
  if (!name || !address || categories.length === 0) {
    throw new Error('Name, address, and at least one category are required.')
  }

  // Create Venue
  const { data: venue, error: venueError } = await (supabase as any)
    .from('venues')
    .insert({
      name,
      address,
      owner_id: userData.user.id,
      amenities,
      opening_time,
      closing_time,
      contact_phone,
      contact_email,
      status: 'approved', // Or pending, based on logic
      images: []
    })
    .select()
    .single()

  if (venueError) {
    throw new Error(venueError.message)
  }

  // Create primary court for each category
  if (venue) {
    const courtsToInsert = categories.map((cat, index) => ({
      venue_id: venue.id,
      name: `Main ${cat} Court`,
      sport_type: cat,
      base_price: pricing.hourlyRate || 0,
      capacity: 10,
      is_indoor: false,
      is_active: true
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

export async function updateVenueAction(venueId: string, formData: FormData, amenities: string[], categories: SportType[], pricing: { hourlyRate: number }) {
  const supabase = createClient()
  
  const name = formData.get('name') as string
  const address = formData.get('address') as string
  const opening_time = (formData.get('opening_time') as string) || '08:00:00'
  const closing_time = (formData.get('closing_time') as string) || '22:00:00'
  const contact_phone = formData.get('contact_phone') as string
  const contact_email = formData.get('contact_email') as string

  if (!name || !address) {
    throw new Error('Name and address are required.')
  }

  const { error: venueError } = await (supabase as any)
    .from('venues')
    .update({
      name,
      address,
      amenities,
      opening_time,
      closing_time,
      contact_phone,
      contact_email,
    })
    .eq('id', venueId)

  if (venueError) {
    throw new Error(venueError.message)
  }

  // We could update courts here as well, but for simplicity we'll focus on venue data.

  revalidatePath(`/owner/venues/${venueId}`)
  revalidatePath('/owner/venues')
}
