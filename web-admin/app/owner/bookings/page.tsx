'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatDateTime, formatCurrency } from '@/lib/utils'
import { Calendar, MapPin, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

const PAGE_SIZE = 10

type BookingRow = {
  id: string
  start_time: string
  end_time: string
  total_price: number
  status: string
  court_id: string
  courts?: { name: string; venues?: { name: string } | null } | null
}

export default function OwnerBookingsPage() {
  const [bookings, setBookings] = useState<BookingRow[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [total, setTotal] = useState(0)
  const supabase = createClient()

  useEffect(() => {
    fetchBookings()
  }, [page])

  async function fetchBookings() {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setLoading(false)
      return
    }

    const { data: venues } = await supabase
      .from('venues')
      .select('id')
      .eq('owner_id', user.id)
    const venueIds = (venues ?? []).map((v: { id: string }) => v.id)

    if (venueIds.length === 0) {
      setBookings([])
      setTotal(0)
      setLoading(false)
      return
    }

    const { data: courts } = await supabase
      .from('courts')
      .select('id')
      .in('venue_id', venueIds)
    const courtIds = (courts ?? []).map((c: { id: string }) => c.id)

    if (courtIds.length === 0) {
      setBookings([])
      setTotal(0)
      setLoading(false)
      return
    }

    const { data, error, count } = await supabase
      .from('bookings')
      .select(
        'id, start_time, end_time, total_price, status, court_id, courts(name, venues(name))',
        { count: 'exact' }
      )
      .in('court_id', courtIds)
      .order('start_time', { ascending: false })
      .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1)

    if (error) {
      toast.error('Failed to load bookings')
      setBookings([])
    } else {
      setBookings((data as BookingRow[]) ?? [])
      setTotal(count ?? 0)
    }
    setLoading(false)
  }

  const totalPages = Math.ceil(total / PAGE_SIZE)

  const getStatusBadge = (status: string) => {
    const map: Record<string, string> = {
      pending: 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-400',
      confirmed: 'bg-green-500/20 text-green-700 dark:text-green-400',
      cancelled: 'bg-red-500/20 text-red-700 dark:text-red-400',
      completed: 'bg-blue-500/20 text-blue-700 dark:text-blue-400',
    }
    return (
      <Badge className={map[status] ?? ''} variant="secondary">
        {status}
      </Badge>
    )
  }

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold">Booking Management</h1>
        <p className="text-muted-foreground">View and manage venue reservations</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : bookings.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No bookings yet. Bookings will appear here when customers reserve your courts.</p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="space-y-4">
            {bookings.map((booking) => (
              <Card key={booking.id}>
                <CardContent className="p-4 md:p-6">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="rounded-lg bg-primary/10 p-3 shrink-0">
                        <Calendar className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium">
                            {booking.courts?.venues?.name ?? 'Venue'} — {booking.courts?.name ?? 'Court'}
                          </span>
                          {getStatusBadge(booking.status)}
                        </div>
                        <div className="flex flex-wrap items-center gap-4 mt-1 text-sm text-muted-foreground">
                          <span>{formatDateTime(booking.start_time)}</span>
                          <span>→ {formatDateTime(booking.end_time)}</span>
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {booking.courts?.name}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="font-semibold text-primary shrink-0">
                      {formatCurrency(Number(booking.total_price))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <button
                type="button"
                className="inline-flex items-center justify-center rounded-md text-sm font-medium border border-input bg-background px-4 py-2 hover:bg-accent disabled:opacity-50"
                disabled={page === 0}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </button>
              <span className="text-sm text-muted-foreground">
                Page {page + 1} of {totalPages}
              </span>
              <button
                type="button"
                className="inline-flex items-center justify-center rounded-md text-sm font-medium border border-input bg-background px-4 py-2 hover:bg-accent disabled:opacity-50"
                disabled={page >= totalPages - 1}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
