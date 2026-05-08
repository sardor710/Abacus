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
import { Search, Check, X, Eye, MapPin, Clock, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { Venue, VenueStatus, Profile } from '@actra/shared'

interface VenueWithOwner extends Venue {
  owner: Profile
}

const PAGE_SIZE = 10

export default function AdminVenuesPage() {
  const [venues, setVenues] = useState<VenueWithOwner[]>([])
  const [users, setUsers] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [page, setPage] = useState(0)
  const [total, setTotal] = useState(0)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const defaultCourt = {
    name: 'Main Court',
    sport_type: 'football',
    base_price: '',
    capacity: 10,
    is_indoor: false,
    is_active: true,
    description: ''
  }

  // Form State
  const [newVenue, setNewVenue] = useState({
    name: '',
    address: '',
    description: '',
    lat: '',
    lng: '',
    images: [] as string[],
    manager_id: '',
    courts: [defaultCourt]
  })
  const [newImage, setNewImage] = useState('')

  const addCourt = () => {
    setNewVenue(prev => ({
      ...prev,
      courts: [...prev.courts, { ...defaultCourt, name: `Court ${prev.courts.length + 1}` }]
    }))
  }

  const removeCourt = (index: number) => {
    setNewVenue(prev => ({
      ...prev,
      courts: prev.courts.filter((_, i) => i !== index)
    }))
  }

  const updateCourt = (index: number, field: string, value: any) => {
    const updatedCourts = [...newVenue.courts]
    updatedCourts[index] = { ...updatedCourts[index], [field]: value }
    setNewVenue(prev => ({ ...prev, courts: updatedCourts }))
  }

  const addImage = () => {
    if (newImage.trim()) {
      setNewVenue(prev => ({ ...prev, images: [...prev.images, newImage.trim()] }))
      setNewImage('')
    }
  }

  const removeImage = (index: number) => {
    setNewVenue(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }))
  }

  const supabase = createClient()

  useEffect(() => {
    fetchVenues()
    fetchUsers()
  }, [statusFilter, page])

  const fetchUsers = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('id, full_name, role')
      .in('role', ['owner', 'admin'])
    if (data) setUsers(data as Profile[])
  }

  const fetchVenues = async () => {
    setLoading(true)
    let query = supabase
      .from('venues')
      .select('*, owner:profiles!owner_id (*)', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1)

    if (statusFilter !== 'all') {
      query = query.eq('status', statusFilter)
    }

    const { data, error, count } = await query

    if (error) {
      toast.error('Failed to fetch venues')
    } else {
      setVenues((data as VenueWithOwner[]) || [])
      setTotal(count ?? 0)
    }
    setLoading(false)
  }

  const handleCreateVenue = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newVenue.manager_id) {
      toast.error('Please select a venue owner')
      return
    }
    setIsSubmitting(true)
    try {
      const res = await fetch('/api/venues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newVenue)
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      
      toast.success('Venue created successfully!')
      setShowCreateForm(false)
      setNewVenue({ name: '', address: '', description: '', lat: '', lng: '', images: [], manager_id: '', courts: [defaultCourt] })
      fetchVenues()
    } catch (err: any) {
      toast.error(err.message || 'Failed to create venue')
    } finally {
      setIsSubmitting(false)
    }
  }

  const updateVenueStatus = async (venueId: string, status: VenueStatus) => {
    const { error } = await (supabase.from('venues') as any)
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
        return (
          <Badge className="bg-green-500/20 text-green-700 dark:text-green-400">
            Approved
          </Badge>
        )
      case 'pending':
        return (
          <Badge className="bg-yellow-500/20 text-yellow-700 dark:text-yellow-400">
            Pending
          </Badge>
        )
      case 'rejected':
        return (
          <Badge className="bg-red-500/20 text-red-700 dark:text-red-400">
            Rejected
          </Badge>
        )
      case 'suspended':
        return <Badge variant="outline">Suspended</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const totalPages = Math.ceil(total / PAGE_SIZE)

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <div className="mb-6 md:mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Venue Management</h1>
          <p className="text-muted-foreground">Review, approve, and add venues</p>
        </div>
        <Button onClick={() => setShowCreateForm(!showCreateForm)}>
          {showCreateForm ? 'Cancel' : <><Plus className="h-4 w-4 mr-2" /> Add Venue</>}
        </Button>
      </div>

      {showCreateForm && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Create New Venue</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateVenue} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Venue Name</label>
                <Input required value={newVenue.name} onChange={(e) => setNewVenue({...newVenue, name: e.target.value})} placeholder="e.g. Central Arena" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Location / Address</label>
                <Input required value={newVenue.address} onChange={(e) => setNewVenue({...newVenue, address: e.target.value})} placeholder="e.g. 123 Main St, Tashkent" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <Input value={newVenue.description} onChange={(e) => setNewVenue({...newVenue, description: e.target.value})} placeholder="Describe the venue" />
              </div>
              <div className="space-y-2 flex gap-2">
                <div className="flex-1">
                  <label className="text-sm font-medium">Latitude</label>
                  <Input type="number" step="any" value={newVenue.lat} onChange={(e) => setNewVenue({...newVenue, lat: e.target.value})} placeholder="e.g. 41.2995" />
                </div>
                <div className="flex-1">
                  <label className="text-sm font-medium">Longitude</label>
                  <Input type="number" step="any" value={newVenue.lng} onChange={(e) => setNewVenue({...newVenue, lng: e.target.value})} placeholder="e.g. 69.2401" />
                </div>
              </div>
              <div className="col-span-1 md:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Courts</label>
                  <Button type="button" size="sm" variant="outline" onClick={addCourt}><Plus className="h-4 w-4 mr-1"/> Add Court</Button>
                </div>
                {newVenue.courts.map((court, index) => (
                  <div key={index} className="grid grid-cols-1 sm:grid-cols-4 gap-2 border p-2 rounded relative">
                    {newVenue.courts.length > 1 && (
                      <Button type="button" variant="ghost" size="icon" className="absolute top-1 right-1 h-6 w-6 text-red-500" onClick={() => removeCourt(index)}>
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                    <Input required value={court.name} onChange={e => updateCourt(index, 'name', e.target.value)} placeholder="Court Name" />
                    <Select value={court.sport_type} onValueChange={v => updateCourt(index, 'sport_type', v)}>
                      <SelectTrigger><SelectValue placeholder="Sport" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="football">Football</SelectItem>
                        <SelectItem value="basketball">Basketball</SelectItem>
                        <SelectItem value="tennis">Tennis</SelectItem>
                        <SelectItem value="volleyball">Volleyball</SelectItem>
                        <SelectItem value="padel">Padel</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input required type="number" value={court.base_price} onChange={e => updateCourt(index, 'base_price', Number(e.target.value))} placeholder="Base Price" />
                    <Input required type="number" value={court.capacity} onChange={e => updateCourt(index, 'capacity', Number(e.target.value))} placeholder="Capacity" />
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Venue Owner</label>
                <Select value={newVenue.manager_id} onValueChange={(v) => setNewVenue({...newVenue, manager_id: v})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select owner" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map(user => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.full_name} ({user.role})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-1 md:col-span-2 pt-2">
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Creating...' : 'Create Venue'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search venues..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(0) }}>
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

      {loading ? (
        <div className="text-center py-8 text-muted-foreground">Loading...</div>
      ) : filteredVenues.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">No venues found</div>
      ) : (
        <>
          <div className="space-y-4">
            {filteredVenues.map((venue) => (
              <Card key={venue.id}>
                <CardContent className="p-4 md:p-6">
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                    <div className="flex gap-4">
                      <div className="h-20 w-20 rounded-lg bg-muted flex items-center justify-center overflow-hidden shrink-0">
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
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-lg">{venue.name}</h3>
                          {getStatusBadge(venue.status)}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{venue.address}</p>
                        <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {venue.opening_time?.slice(0, 5)} - {venue.closing_time?.slice(0, 5)}
                          </span>
                          <span>Owner: {venue.owner?.full_name || 'Unknown'}</span>
                          <span>Created: {formatDate(venue.created_at)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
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
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 0}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {page + 1} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages - 1}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
