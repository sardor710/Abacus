import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: Request) {
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    const userProfile = profile as { role?: string } | null
    if (userProfile?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json()
    const { name, address, manager_id, description, lat, lng, images, courts } = body

    if (!name || !address) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    let location = null
    if (lat && lng) {
      location = `POINT(${lng} ${lat})`
    }

    // 1. Create venue
    const { data: venue, error: venueError } = await (supabase.from('venues') as any)
      .insert({
        name,
        address,
        description,
        location,
        images: images || [],
        owner_id: manager_id || user.id, // assign owner/manager or fallback to admin
        status: 'approved', // auto-approve admin creations
      })
      .select()
      .single()

    if (venueError) throw venueError

    // 2. Create courts
    if (courts && courts.length > 0) {
      const courtsToInsert = courts.map((court: any) => ({
        venue_id: venue.id,
        name: court.name,
        sport_type: court.sport_type,
        base_price: court.base_price ? parseFloat(court.base_price) : 0,
        capacity: court.capacity || 10,
        is_indoor: court.is_indoor || false,
        is_active: court.is_active !== undefined ? court.is_active : true,
        description: court.description
      }))

      const { error: courtError } = await (supabase.from('courts') as any).insert(courtsToInsert)

      if (courtError) throw courtError
    }

    return NextResponse.json({ success: true, venue })
  } catch (err: any) {
    console.error('Create venue error:', err)
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 })
  }
}
