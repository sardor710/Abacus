import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Building2, MapPin, Clock, Phone, Mail, ArrowLeft } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { CourtList } from '@/components/venue-management/court-list'
import { Badge } from '@/components/ui/badge'
import { WeeklyCalendar } from '@/components/calendar/weekly-calendar'
import { startOfWeek, endOfWeek } from 'date-fns'
import { getVenueCalendarData } from '@/lib/actions/bookings'

import { VenueForm } from '@/components/venue-management/venue-form'

async function getVenueDetails(venueId: string) {
  const supabase = createClient()
  
  const { data: venue } = await supabase
    .from('venues')
    .select('*')
    .eq('id', venueId)
    .single()
  
  const { data: courts } = await supabase
    .from('courts')
    .select('*')
    .eq('venue_id', venueId)
  
  return { venue: venue as any, courts: courts || [] }
}

export default async function OwnerVenueDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const { venue, courts } = await getVenueDetails(params.id)

  if (!venue) {
    return (
      <div className="p-8 text-center">
        <h1 className="text-2xl font-bold">Venue not found</h1>
        <Button asChild variant="link" className="mt-4">
          <Link href="/owner/venues">Back to My Venues</Link>
        </Button>
      </div>
    )
  }

  const now = new Date()
  const weekStart = startOfWeek(now, { weekStartsOn: 1 })
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 })
  
  const bookings = await getVenueCalendarData(
    venue.id, 
    weekStart.toISOString(), 
    weekEnd.toISOString()
  )

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-8 max-w-7xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <Button asChild variant="ghost" size="sm" className="-ml-2 text-muted-foreground">
            <Link href="/owner/venues">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back to Venues
            </Link>
          </Button>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl md:text-4xl font-bold tracking-tight">{venue.name}</h1>
            <Badge variant={venue.status === 'approved' ? 'default' : 'outline'} className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 capitalize">
              {venue.status}
            </Badge>
          </div>
          <div className="flex items-center text-muted-foreground gap-1 text-sm">
            <MapPin className="h-4 w-4" />
            {venue.address}
          </div>
        </div>
        <div className="flex gap-2">
          <Button>View on App</Button>
        </div>
      </div>

      <Tabs defaultValue="dashboard" className="space-y-6">
        <TabsList>
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="settings">Settings & Info</TabsTrigger>
        </TabsList>
        <TabsContent value="dashboard" className="space-y-8">
          <div className="grid gap-8 lg:grid-cols-4">
            {/* Main Content: Calendar and Courts */}
            <div className="lg:col-span-3 space-y-8">
              <WeeklyCalendar 
                venueId={venue.id}
                courts={courts}
                initialBookings={bookings as any[]}
                openingTime={venue.opening_time}
                closingTime={venue.closing_time}
              />

              <CourtList venueId={venue.id} initialCourts={courts} />
              
              <Card className="border-0 shadow-lg dark:shadow-none dark:border dark:border-border overflow-hidden">
                <CardHeader>
                  <CardTitle className="text-lg">Dynamic Pricing Rules</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">Dynamic pricing allows you to set higher rates for peak hours or specific dates.</p>
                    <Button variant="outline" className="mt-4" disabled>Configure Pricing Rules (Coming Soon)</Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar: Venue Details & Stats */}
            <div className="space-y-6">
              <Card className="border-0 shadow-lg dark:shadow-none dark:border dark:border-border overflow-hidden">
                <CardHeader>
                  <CardTitle className="text-lg">Operating Hours</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      Opens
                    </div>
                    <div className="font-medium">{venue.opening_time}</div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      Closes
                    </div>
                    <div className="font-medium">{venue.closing_time}</div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg dark:shadow-none dark:border dark:border-border overflow-hidden">
                <CardHeader>
                  <CardTitle className="text-lg">Contact Info</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3 text-sm">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Phone className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase font-bold tracking-tighter">Phone</p>
                      <p className="font-medium">{venue.contact_phone || 'Not set'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Mail className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase font-bold tracking-tighter">Email</p>
                      <p className="font-medium">{venue.contact_email || 'Not set'}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg dark:shadow-none dark:border dark:border-border overflow-hidden bg-primary/5 border-primary/20">
                <CardHeader>
                  <CardTitle className="text-lg">Amenities</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {venue.amenities?.length > 0 ? (
                      venue.amenities.map((a: string) => (
                        <Badge key={a} variant="secondary" className="bg-background/50">{a}</Badge>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">No amenities listed</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="settings">
          <VenueForm initialData={{ ...venue, courts }} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
