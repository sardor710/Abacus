import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatCurrency, formatDateTime } from '@/lib/utils'
import { Calendar, Trophy, TrendingUp, Building2, Plus, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'

const statusBadge = (status: string) => {
  const map: Record<string, string> = {
    confirmed: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
    completed: 'bg-blue-500/15 text-blue-700 dark:text-blue-400',
    pending: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
    cancelled: 'bg-red-500/15 text-red-700 dark:text-red-400',
    no_show: 'bg-rose-500/15 text-rose-700 dark:text-rose-400',
  }
  return map[status] || 'bg-gray-500/15 text-gray-700 dark:text-gray-400'
}

async function getOwnerStats(ownerId: string) {
  const supabase = createClient()

  const { data: venuesData } = await supabase
    .from('venues')
    .select('id')
    .eq('owner_id', ownerId)
  const venueIds = (venuesData ?? []).map((v: { id: string }) => v.id)

  if (venueIds.length === 0) {
    return { totalBookings: 0, activeTournaments: 0, revenue: 0, venueCount: 0 }
  }

  const { data: courtsData } = await supabase
    .from('courts')
    .select('id')
    .in('venue_id', venueIds)
  const courtIds = (courtsData ?? []).map((c: { id: string }) => c.id)

  let totalBookings = 0
  let revenue = 0
  if (courtIds.length > 0) {
    const { count } = await supabase
      .from('bookings')
      .select('*', { count: 'exact', head: true })
      .in('court_id', courtIds)
    totalBookings = count ?? 0
    const { data: revenueData } = await supabase
      .from('bookings')
      .select('total_price')
      .in('court_id', courtIds)
      .in('status', ['confirmed', 'completed'])
    revenue = (revenueData ?? []).reduce((sum: number, b: { total_price: number }) => sum + Number(b.total_price || 0), 0)
  }

  const { count: activeEvents } = await supabase
    .from('events')
    .select('*', { count: 'exact', head: true })
    .in('venue_id', venueIds)

  return {
    totalBookings,
    activeTournaments: activeEvents ?? 0,
    revenue,
    venueCount: venueIds.length,
  }
}

async function getOwnerBookings(ownerId: string) {
  const supabase = createClient()

  const { data: venuesData } = await supabase
    .from('venues')
    .select('id')
    .eq('owner_id', ownerId)
  const venueIds = (venuesData ?? []).map((v: { id: string }) => v.id)

  if (venueIds.length === 0) return []

  const { data: courtsData } = await supabase
    .from('courts')
    .select('id')
    .in('venue_id', venueIds)
  const courtIds = (courtsData ?? []).map((c: { id: string }) => c.id)

  if (courtIds.length === 0) return []

  const { data } = await supabase
    .from('bookings')
    .select(`
      id,
      start_time,
      end_time,
      total_price,
      status,
      payment_status,
      is_walk_in,
      user:profiles!user_id (full_name),
      court:courts!court_id (
        name,
        venue:venues!venue_id (name)
      )
    `)
    .in('court_id', courtIds)
    .order('created_at', { ascending: false })
    .limit(10)

  return (data || []) as any[]
}

export default async function OwnerDashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const [stats, recentBookings] = await Promise.all([
    getOwnerStats(user.id),
    getOwnerBookings(user.id),
  ])

  const analyticsCards = [
    {
      title: 'Total Bookings',
      value: stats.totalBookings.toLocaleString(),
      subtitle: 'Across your venues',
      icon: Calendar,
      gradient: 'from-blue-500 to-blue-600',
      shadow: 'shadow-blue-500/20',
    },
    {
      title: 'Active Tournaments',
      value: stats.activeTournaments.toLocaleString(),
      subtitle: 'Events at your venues',
      icon: Trophy,
      gradient: 'from-amber-500 to-orange-500',
      shadow: 'shadow-amber-500/20',
    },
    {
      title: 'Revenue',
      value: formatCurrency(stats.revenue),
      subtitle: 'From confirmed bookings',
      icon: TrendingUp,
      gradient: 'from-emerald-500 to-green-500',
      shadow: 'shadow-emerald-500/20',
    },
    {
      title: 'Venues',
      value: stats.venueCount.toLocaleString(),
      subtitle: 'Registered',
      icon: Building2,
      gradient: 'from-violet-500 to-purple-500',
      shadow: 'shadow-violet-500/20',
    },
  ]

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 animate-fade-in-up">
      {/* Page header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Your venue overview</p>
      </div>

      {/* Analytics Cards */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {analyticsCards.map((card) => (
          <Card key={card.title} className="relative overflow-hidden border-0 shadow-lg dark:shadow-none dark:border dark:border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{card.title}</CardTitle>
              <div className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${card.gradient} ${card.shadow} shadow-md`}>
                <card.icon className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{card.subtitle}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <Card className="border-0 shadow-lg dark:shadow-none dark:border dark:border-border">
        <CardHeader>
          <CardTitle className="text-lg">Quick Actions</CardTitle>
          <p className="text-sm text-muted-foreground">
            Create a tournament or add a new venue to start earning.
          </p>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button asChild className="rounded-xl shadow-md transition-transform hover:scale-105">
            <Link href="/owner/events/new">
              <Trophy className="h-4 w-4 mr-2" />
              Create Tournament
            </Link>
          </Button>
          <Button asChild variant="outline" className="rounded-xl transition-transform hover:scale-105">
            <Link href="/owner/venues/new">
              <Plus className="h-4 w-4 mr-2" />
              Add New Venue
            </Link>
          </Button>
        </CardContent>
      </Card>

      {/* Booking Management */}
      <Card className="border-0 shadow-lg dark:shadow-none dark:border dark:border-border">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Recent Bookings</CardTitle>
          <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
            <Link href="/owner/bookings">
              View all <ArrowUpRight className="h-4 w-4 ml-1" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto -mx-6">
            <table className="w-full min-w-[550px] text-sm">
              <thead>
                <tr className="border-b text-muted-foreground">
                  <th className="text-left font-medium py-2 px-6">User</th>
                  <th className="text-left font-medium py-2">Venue / Court</th>
                  <th className="text-left font-medium py-2">Date</th>
                  <th className="text-left font-medium py-2">Status</th>
                  <th className="text-right font-medium py-2 pr-6">Price</th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-8 text-muted-foreground">
                      No bookings yet. Share your venue to get started!
                    </td>
                  </tr>
                )}
                {recentBookings.map((b: any) => (
                  <tr key={b.id} className="border-b last:border-0 hover:bg-muted/40 transition-colors">
                    <td className="py-3 px-6">
                      <div className="font-medium">{b.user?.full_name || '—'}</div>
                      {b.is_walk_in && (
                        <span className="text-xs text-muted-foreground">Walk-in</span>
                      )}
                    </td>
                    <td className="py-3">
                      <div className="font-medium">{b.court?.venue?.name || '—'}</div>
                      <div className="text-xs text-muted-foreground">{b.court?.name || ''}</div>
                    </td>
                    <td className="py-3 text-muted-foreground text-xs">
                      {b.start_time ? formatDateTime(b.start_time) : '—'}
                    </td>
                    <td className="py-3">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${statusBadge(b.status)}`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="py-3 pr-6 text-right font-medium">
                      {formatCurrency(Number(b.total_price || 0))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
