'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatDateTime } from '@/lib/utils'
import { Search, UserCheck, Loader2, CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'

export default function QuickCheckInPage() {
  const [search, setSearch] = useState('')
  const [bookings, setBookings] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isUpdating, setIsUpdating] = useState<string | null>(null)
  const supabase = createClient()

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!search.trim()) return

    setIsLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      // Get owner's venues
      const { data: venues } = await supabase
        .from('venues')
        .select('id')
        .eq('owner_id', user.id)
      const venueIds = ((venues as any[]) ?? []).map(v => v.id)

      if (venueIds.length === 0) {
        setBookings([])
        return
      }

      // Search bookings for today (+/- 1 day for convenience)
      const start = new Date()
      start.setHours(0, 0, 0, 0)
      const end = new Date()
      end.setHours(23, 59, 59, 999)

      const { data, error } = await supabase
        .from('bookings')
        .select(`
          id,
          start_time,
          status,
          total_price,
          user:profiles!user_id (full_name),
          court:courts!court_id (
            name,
            venue:venues!venue_id (name, id)
          )
        `)
        .in('court.venue_id', venueIds)
        .or(`status.eq.confirmed,status.eq.pending`)
        .order('start_time', { ascending: true })

      // Filter by search term locally (Supabase doesn't support complex join filtering easily without RPC)
      const filtered = (data || []).filter((b: any) => 
        b.user?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
        b.id.includes(search)
      )

      setBookings(filtered)
    } catch (err) {
      toast.error('Search failed')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCheckIn = async (bookingId: string) => {
    setIsUpdating(bookingId)
    try {
      const { error } = await (supabase.from('bookings') as any)
        .update({ status: 'completed' })
        .eq('id', bookingId)

      if (error) throw error
      
      toast.success('Athlete checked in successfully!')
      setBookings(prev => prev.filter(b => b.id !== bookingId))
    } catch (err) {
      toast.error('Check-in failed')
    } finally {
      setIsUpdating(null)
    }
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Quick Check-in</h1>
        <p className="text-muted-foreground mt-1">Search and check-in athletes arriving at your venue</p>
      </div>

      <Card className="border-0 shadow-lg dark:shadow-none dark:border dark:border-border">
        <CardHeader>
          <CardTitle className="text-lg">Find Booking</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search by athlete name or booking ID..." 
                className="pl-10"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Search'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {bookings.length === 0 && !isLoading && search && (
          <div className="text-center py-12 text-muted-foreground bg-accent/20 rounded-xl border border-dashed">
            No active bookings found for "{search}"
          </div>
        )}

        {bookings.map((booking) => (
          <Card key={booking.id} className="overflow-hidden border-0 shadow-md dark:shadow-none dark:border dark:border-border">
            <div className="flex flex-col md:flex-row md:items-center">
              <div className="flex-1 p-4 md:p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-lg">{booking.user?.full_name || 'Anonymous'}</h3>
                  </div>
                  <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">
                    {booking.status}
                  </Badge>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Venue / Court</p>
                    <p className="font-medium">{booking.court?.venue?.name} - {booking.court?.name}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Scheduled Time</p>
                    <p className="font-medium">{formatDateTime(booking.start_time)}</p>
                  </div>
                </div>
              </div>
              <div className="bg-muted/30 md:bg-transparent p-4 md:p-6 md:border-l border-border flex items-center justify-center">
                <Button 
                  onClick={() => handleCheckIn(booking.id)}
                  disabled={isUpdating === booking.id}
                  className="w-full md:w-auto gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {isUpdating === booking.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <UserCheck className="h-4 w-4" />
                  )}
                  Check-in Athlete
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
