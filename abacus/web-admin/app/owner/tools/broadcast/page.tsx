'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Megaphone, Send, Users, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

export default function BroadcastPage() {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [selectedVenue, setSelectedVenue] = useState('all')
  const [venues, setVenues] = useState<any[]>([])
  const [isSending, setIsSending] = useState(false)
  const [targetCount, setTargetCount] = useState(0)
  const supabase = createClient()

  useEffect(() => {
    fetchVenues()
  }, [])

  useEffect(() => {
    if (venues.length > 0) {
      calculateTargetCount()
    }
  }, [selectedVenue, venues])

  async function fetchVenues() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('venues')
      .select('id, name')
      .eq('owner_id', user.id)
    
    setVenues(data || [])
  }

  async function calculateTargetCount() {
    const venueIds = selectedVenue === 'all' 
      ? venues.map(v => v.id) 
      : [selectedVenue]
    
    if (venueIds.length === 0) {
      setTargetCount(0)
      return
    }

    // Get unique users who have booked at these venues
    const { data: courts } = await supabase
      .from('courts')
      .select('id')
      .in('venue_id', venueIds)
    const courtIds = ((courts as any[]) ?? []).map(c => c.id)

    if (courtIds.length === 0) {
      setTargetCount(0)
      return
    }

    const { data: bookings } = await supabase
      .from('bookings')
      .select('user_id')
      .in('court_id', courtIds)
    
    const uniqueUsers = new Set((bookings as any[])?.map(b => b.user_id) || [])
    setTargetCount(uniqueUsers.size)
  }

  const handleSend = async () => {
    if (!title || !body) {
      toast.error('Please provide both title and body')
      return
    }

    setIsSending(true)
    try {
      const venueIds = selectedVenue === 'all' 
        ? venues.map(v => v.id) 
        : [selectedVenue]

      const { data: courts } = await supabase
        .from('courts')
        .select('id')
        .in('venue_id', venueIds)
      const courtIds = ((courts as any[]) ?? []).map(c => c.id)

      const { data: bookings } = await supabase
        .from('bookings')
        .select('user_id')
        .in('court_id', courtIds)
      
      const uniqueUserIds = Array.from(new Set((bookings as any[])?.map(b => b.user_id) || []))

      if (uniqueUserIds.length === 0) {
        toast.error('No athletes found to broadcast to')
        return
      }

      // Create notifications for all target users
      const notifications = uniqueUserIds.map(userId => ({
        user_id: userId,
        title,
        body,
        type: 'broadcast',
        data: { venue_ids: venueIds }
      }))

      const { error } = await supabase
        .from('notifications')
        .insert(notifications as any)

      if (error) throw error

      toast.success(`Broadcast sent to ${uniqueUserIds.length} athletes!`)
      setTitle('')
      setBody('')
    } catch (err) {
      toast.error('Failed to send broadcast')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Broadcast Tool</h1>
        <p className="text-muted-foreground mt-1">Send important updates or promotions to your athletes</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-0 shadow-lg dark:shadow-none dark:border dark:border-border">
            <CardHeader>
              <CardTitle>Create Broadcast</CardTitle>
              <CardDescription>This message will appear in the athlete's notifications</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Message Title</label>
                <Input 
                  placeholder="e.g., Weekend Special Offer!" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Message Body</label>
                <Textarea 
                  placeholder="Type your message here..." 
                  className="min-h-[150px]"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-0 shadow-lg dark:shadow-none dark:border dark:border-border">
            <CardHeader>
              <CardTitle>Target Audience</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">Target Venue</label>
                <Select value={selectedVenue} onValueChange={setSelectedVenue}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select venue..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Venues</SelectItem>
                    {venues.map(v => (
                      <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="p-4 rounded-xl bg-primary/5 border border-primary/10 flex items-center gap-4">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Users className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{targetCount}</p>
                  <p className="text-xs text-muted-foreground">Estimated Athletes</p>
                </div>
              </div>

              <Button 
                className="w-full gap-2 py-6 text-lg shadow-lg shadow-primary/20" 
                onClick={handleSend}
                disabled={isSending || targetCount === 0 || !title || !body}
              >
                {isSending ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Send className="h-5 w-5" />
                )}
                Send Broadcast
              </Button>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg dark:shadow-none dark:border dark:border-border bg-amber-500/5 border-amber-500/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold text-amber-600 dark:text-amber-400">Pro Tip</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Personalized broadcasts can increase booking rates by up to 30%. 
                Mention specific court availability or temporary price drops for best results.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
