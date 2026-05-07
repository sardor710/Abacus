'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/utils'
import { Building2, MapPin, Plus, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'
import { Venue } from '@actra/shared'

export default function OwnerVenuesPage() {
  const [venues, setVenues] = useState<Venue[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    fetchVenues()
  }, [])

  async function fetchVenues() {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setLoading(false)
      return
    }

    const { data: staffRecords, error: staffError } = await supabase
      .from('venue_staff')
      .select('venue_id')
      .eq('user_id', user.id)

    if (staffError) {
      toast.error('Failed to load venues')
      setLoading(false)
      return
    }

    const venueIds = staffRecords?.map((r: any) => r.venue_id) || []
    
    if (venueIds.length === 0) {
      setVenues([])
      setLoading(false)
      return
    }

    const { data, error } = await supabase
      .from('venues')
      .select('*')
      .in('id', venueIds)
      .order('created_at', { ascending: false })

    if (error) {
      toast.error('Failed to load venues')
      setVenues([])
    } else {
      setVenues((data as Venue[]) ?? [])
    }
    setLoading(false)
  }

  const getStatusBadge = (status: string) => {
    const map: Record<string, string> = {
      approved: 'bg-green-500/20 text-green-700 dark:text-green-400',
      pending: 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-400',
      rejected: 'bg-red-500/20 text-red-700 dark:text-red-400',
      suspended: 'bg-muted text-muted-foreground',
    }
    return (
      <Badge className={map[status] ?? ''} variant="secondary">
        {status}
      </Badge>
    )
  }

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 md:mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">My Venues</h1>
          <p className="text-muted-foreground">Manage your registered venues</p>
        </div>
        <Button asChild>
          <Link href="/owner/venues/new">
            <Plus className="h-4 w-4 mr-2" />
            Add New Venue
          </Link>
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : venues.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Building2 className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <p className="text-muted-foreground mb-4">You haven&apos;t added any venues yet.</p>
            <Button asChild>
              <Link href="/owner/venues/new">
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Venue
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {venues.map((venue) => (
            <Card key={venue.id}>
              <CardContent className="p-4 md:p-6">
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  <div className="h-20 w-20 rounded-lg bg-muted flex items-center justify-center overflow-hidden shrink-0">
                    {venue.images?.[0] ? (
                      <img
                        src={venue.images[0]}
                        alt={venue.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Building2 className="h-8 w-8 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-lg">{venue.name}</h3>
                      {getStatusBadge(venue.status)}
                    </div>
                    <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                      <MapPin className="h-4 w-4 shrink-0" />
                      {venue.address}
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      Created {formatDate(venue.created_at)}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/owner/venues/${venue.id}`}>Manage</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
