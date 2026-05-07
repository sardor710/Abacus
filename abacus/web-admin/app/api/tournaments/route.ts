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
    const { title, description, start_date, fee, capacity, sport_type } = body

    if (!title || !start_date || !fee || !capacity || !sport_type) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Create event (tournament)
    const { data: event, error } = await (supabase.from('events') as any)
      .insert({
        title,
        description: description || '',
        start_date,
        end_date: start_date, // Setting end_date same as start_date as a fallback
        fee: parseFloat(fee),
        capacity: parseInt(capacity, 10),
        sport_type,
        organizer_id: user.id,
        is_published: true
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ success: true, event })
  } catch (err: any) {
    console.error('Create tournament error:', err)
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 })
  }
}
