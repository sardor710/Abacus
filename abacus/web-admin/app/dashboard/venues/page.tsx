'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatDate } from '@/lib/utils'
import { Search, Check, X, Eye, MapPin, Clock } from 'lucide-react'
import { toast } from 'sonner'
import { Venue, VenueStatus, Profile } from '@actra/shared'

interface VenueWithOwner extends Venue {
  owner: Profile
}

export default function VenuesPage() {
  const [venues, setVenues] = useState<VenueWithOwner[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const supabase = createClient()

  useEffect(() => {
    fetchVenues()
  }, [statusFilter])

  const fetchVenues = async () => {
    setLoading(true)
    let query = supabase
      .from('venues')
      .select(`
        *,
        owner:profiles!owner_id (*)
      `)
      .order('created_at', { ascending: false })

    if (statusFilter !== 'all') {
      query = query.eq('status', statusFilter)
    }

    const { data, error } = await query

    if (error) {
      toast.error('Failed to fetch venues')
    } else {
      setVenues(data as VenueWithOwner[])
    }
    setLoading(false)
  }

  const updateVenueStatus = async (venueId: string, status: VenueStatus) => {
    const { error } = await (supabase
      .from('venues') as any)
      .update({ status })
      .eq('id', venueId)

    if (error) {
      toast.error('Failed to update venue status')
    } else {
      toast.success(`Venue ${status}!`)
      fetchVenues()
    }
  }

  const filteredVenues = venues.filter(
    (venue) =>
      venue.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      venue.address.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getStatusBadge = (status: VenueStatus) => {
    switch (status) {
      case 'approved':
        return <Badge variant="success">Approved</Badge>
      case 'pending':
        return <Badge variant="warning">Pending</Badge>
      case 'rejected':
        return <Badge variant="destructive">Rejected</Badge>
      case 'suspended':
        return <Badge variant="outline">Suspended</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Venue Management</h1>
        <p className="text-muted-foreground">
          Review and approve venue registrations
        </p>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search venues..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Venues List */}
      {loading ? (
        <div className="text-center py-8 text-muted-foreground">Loading...</div>
      ) : filteredVenues.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          No venues found
        </div>
      ) : (
        <div className="space-y-4">
          {filteredVenues.map((venue) => (
            <Card key={venue.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex gap-4">
                    <div className="h-20 w-20 rounded-lg bg-muted flex items-center justify-center overflow-hidden">
                      {venue.images?.[0] ? (
                        <img
                          src={venue.images[0]}
                          alt={venue.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <MapPin className="h-8 w-8 text-muted-foreground" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-lg">{venue.name}</h3>
                        {getStatusBadge(venue.status)}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {venue.address}
                      </p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {venue.opening_time?.slice(0, 5)} - {venue.closing_time?.slice(0, 5)}
                        </span>
                        <span>Owner: {venue.owner?.full_name || 'Unknown'}</span>
                        <span>Created: {formatDate(venue.created_at)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {venue.status === 'pending' && (
                      <>
                        <Button
                          size="sm"
                          onClick={() => updateVenueStatus(venue.id, 'approved')}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => updateVenueStatus(venue.id, 'rejected')}
                        >
                          <X className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                      </>
                    )}
                    {venue.status === 'approved' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateVenueStatus(venue.id, 'suspended')}
                      >
                        Suspend
                      </Button>
                    )}
                    {venue.status === 'suspended' && (
                      <Button
                        size="sm"
                        onClick={() => updateVenueStatus(venue.id, 'approved')}
                      >
                        Reactivate
                      </Button>
                    )}
                    <Button size="sm" variant="ghost">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}








