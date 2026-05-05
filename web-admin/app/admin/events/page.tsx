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
import { Calendar, Plus, Users, Trophy } from 'lucide-react'
import { toast } from 'sonner'

export default function AdminEventsPage() {
  const [events, setEvents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Form State
  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    start_date: '',
    fee: '',
    capacity: '',
    sport_type: 'football'
  })

  const supabase = createClient()

  useEffect(() => {
    fetchEvents()
  }, [])

  const fetchEvents = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      toast.error('Failed to fetch events')
    } else {
      setEvents(data || [])
    }
    setLoading(false)
  }

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      const res = await fetch('/api/tournaments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newEvent)
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      
      toast.success('Tournament created successfully!')
      setShowCreateForm(false)
      setNewEvent({ title: '', description: '', start_date: '', fee: '', capacity: '', sport_type: 'football' })
      fetchEvents()
    } catch (err: any) {
      toast.error(err.message || 'Failed to create tournament')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <div className="mb-6 md:mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Events & Tournaments</h1>
          <p className="text-muted-foreground">Manage platform tournaments and events</p>
        </div>
        <Button onClick={() => setShowCreateForm(!showCreateForm)}>
          {showCreateForm ? 'Cancel' : <><Plus className="h-4 w-4 mr-2" /> Create Tournament</>}
        </Button>
      </div>

      {showCreateForm && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Create New Tournament</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateEvent} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Tournament Title</label>
                <Input required value={newEvent.title} onChange={(e) => setNewEvent({...newEvent, title: e.target.value})} placeholder="e.g. Summer Cup 2026" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Sport Type</label>
                <Select value={newEvent.sport_type} onValueChange={(v) => setNewEvent({...newEvent, sport_type: v})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select sport" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="football">Football</SelectItem>
                    <SelectItem value="basketball">Basketball</SelectItem>
                    <SelectItem value="tennis">Tennis</SelectItem>
                    <SelectItem value="volleyball">Volleyball</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Start Date & Time</label>
                <Input required type="datetime-local" value={newEvent.start_date} onChange={(e) => setNewEvent({...newEvent, start_date: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Max Participants</label>
                <Input required type="number" value={newEvent.capacity} onChange={(e) => setNewEvent({...newEvent, capacity: e.target.value})} placeholder="e.g. 16" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Entry Fee (UZS/USD)</label>
                <Input required type="number" value={newEvent.fee} onChange={(e) => setNewEvent({...newEvent, fee: e.target.value})} placeholder="e.g. 100000" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <Input value={newEvent.description} onChange={(e) => setNewEvent({...newEvent, description: e.target.value})} placeholder="Short description..." />
              </div>
              <div className="col-span-1 md:col-span-2 pt-2">
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Creating...' : 'Create Tournament'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="text-center py-8 text-muted-foreground">Loading...</div>
      ) : events.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <Trophy className="h-12 w-12 mb-4 opacity-50" />
            <p>No tournaments found. Create your first one!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {events.map((event) => (
            <Card key={event.id}>
              <CardContent className="p-5">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg leading-tight mb-1">{event.title}</h3>
                    <Badge variant="secondary" className="capitalize">{event.sport_type}</Badge>
                  </div>
                  {event.is_published ? (
                    <Badge className="bg-green-500/20 text-green-700">Published</Badge>
                  ) : (
                    <Badge variant="outline">Draft</Badge>
                  )}
                </div>
                
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>{formatDate(event.start_date)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    <span>{event.current_registrations || 0} / {event.capacity || '∞'} participants</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t flex items-center justify-between">
                  <span className="font-semibold text-primary">
                    {Number(event.fee) === 0 ? 'Free Entry' : `${Number(event.fee).toLocaleString()} UZS`}
                  </span>
                  <Button variant="ghost" size="sm">Manage</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
