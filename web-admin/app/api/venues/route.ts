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
    const { name, address, sport_type, base_price, manager_id } = body

    if (!name || !address || !sport_type || !base_price) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // 1. Create venue
    const { data: venue, error: venueError } = await (supabase.from('venues') as any)
      .insert({
        name,
        address,
        owner_id: manager_id || user.id, // assign owner/manager or fallback to admin
        status: 'approved', // auto-approve admin creations
      })
      .select()
      .single()

    if (venueError) throw venueError

    // 2. Create court for the hourly rate and sport type
    const { error: courtError } = await (supabase.from('courts') as any)
      .insert({
        venue_id: venue.id,
        name: 'Main Court',
        sport_type: sport_type,
        base_price: parseFloat(base_price),
        capacity: 10,
      })

    if (courtError) throw courtError

    return NextResponse.json({ success: true, venue })
  } catch (err: any) {
    console.error('Create venue error:', err)
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 })
  }
}
