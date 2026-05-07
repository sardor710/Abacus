import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'
import { Building2, Users, Calendar, TrendingUp } from 'lucide-react'

async function getStats() {
  const supabase = createClient()
  
  const [venuesResult, usersResult, bookingsResult] = await Promise.all([
    supabase.from('venues').select('*', { count: 'exact', head: true }),
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('bookings').select('total_price').eq('status', 'confirmed'),
  ])

  const totalRevenue = (bookingsResult.data as any)?.reduce(
    (sum: number, b: any) => sum + Number(b.total_price || 0), 
    0
  ) || 0

  return {
    venues: venuesResult.count || 0,
    users: usersResult.count || 0,
    bookings: bookingsResult.data?.length || 0,
    revenue: totalRevenue,
  }
}

async function getRecentVenues() {
  const supabase = createClient()
  
  const { data } = await supabase
    .from('venues')
    .select(`
      *,
      owner:profiles!owner_id (full_name)
    `)
    .order('created_at', { ascending: false })
    .limit(5)

  return (data || []) as any[]
}

export default async function DashboardPage() {
  const stats = await getStats()
  const recentVenues = await getRecentVenues()

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Welcome to Actra Admin Panel</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Venues</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.venues}</div>
            <p className="text-xs text-muted-foreground">
              Registered venues
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.users}</div>
            <p className="text-xs text-muted-foreground">
              Registered users
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.bookings}</div>
            <p className="text-xs text-muted-foreground">
              Confirmed bookings
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.revenue)}</div>
            <p className="text-xs text-muted-foreground">
              Platform revenue
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Venues */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Venues</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentVenues.map((venue: any) => (
              <div
                key={venue.id}
                className="flex items-center justify-between rounded-lg border p-4"
              >
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                    <Building2 className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-medium">{venue.name}</p>
                    <p className="text-sm text-muted-foreground">
                      by {venue.owner?.full_name || 'Unknown'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      venue.status === 'approved'
                        ? 'bg-green-500/20 text-green-700'
                        : venue.status === 'pending'
                        ? 'bg-yellow-500/20 text-yellow-700'
                        : 'bg-red-500/20 text-red-700'
                    }`}
                  >
                    {venue.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}








