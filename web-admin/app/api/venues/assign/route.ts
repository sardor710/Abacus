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
    const { venue_id, user_id } = body

    if (!venue_id || !user_id) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Update venue's owner_id (for backward compatibility/primary owner)
    await (supabase.from('venues') as any)
      .update({ owner_id: user_id })
      .eq('id', venue_id)

    // Insert into venue_staff for multi-owner support
    const { data, error } = await (supabase.from('venue_staff') as any)
      .upsert({ 
        venue_id: venue_id, 
        user_id: user_id,
        role: 'owner' 
      }, {
        onConflict: 'venue_id,user_id'
      })
      .select()
      .single()

    if (error) throw error

    // Also update the user's role to 'owner' if they aren't already an owner or admin
    const { data: targetProfileData } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user_id)
      .single()

    const targetProfile = targetProfileData as { role?: string } | null
    if (targetProfile && targetProfile.role === 'athlete') {
      await (supabase.from('profiles') as any).update({ role: 'owner' }).eq('id', user_id)
    }

    return NextResponse.json({ success: true, data })
  } catch (err: any) {
    console.error('Assign staff error:', err)
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 })
  }
}
