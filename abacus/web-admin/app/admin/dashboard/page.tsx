import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatCurrency, formatDateTime } from '@/lib/utils'
import { Building2, Users, Calendar, TrendingUp, Trophy, Plus, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { AssignStaffCard } from '@/components/assign-staff-card'

async function getStats() {
  const supabase = createClient()

  const [venuesResult, usersResult, bookingsResult, eventsResult] = await Promise.all([
    supabase.from('venues').select('*', { count: 'exact', head: true }),
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('bookings').select('total_price, status'),
    supabase.from('events').select('*', { count: 'exact', head: true }),
  ])

  const confirmedBookings = (bookingsResult.data ?? []).filter(
    (b: any) => b.status === 'confirmed' || b.status === 'completed'
  )
  const totalRevenue = confirmedBookings.reduce(
    (sum: number, b: any) => sum + Number(b.total_price || 0),
    0
  )

  return {
    venues: venuesResult.count || 0,
    users: usersResult.count || 0,
    bookings: bookingsResult.data?.length || 0,
    activeTournaments: eventsResult.count || 0,
    revenue: totalRevenue,
  }
}

async function getRecentBookings() {
  const supabase = createClient()
  const { data } = await supabase
    .from('bookings')
    .select(`
      id,
      start_time,
      end_time,
      total_price,
      status,
      payment_status,
      user:profiles!user_id (full_name),
      court:courts!court_id (
        name,
        venue:venues!venue_id (name)
      )
    `)
    .order('created_at', { ascending: false })
    .limit(8)

  return (data || []) as any[]
}

async function getRecentUsers() {
  const supabase = createClient()
  const { data } = await supabase
    .from('profiles')
    .select('id, full_name, role, city, is_banned, is_shadow_banned, created_at')
    .order('created_at', { ascending: false })
    .limit(8)

  return (data || []) as any[]
}

async function getRecentVenues() {
  const supabase = createClient()
  const { data } = await supabase
    .from('venues')
    .select(`
      id,
      name,
      status,
      address,
      owner:profiles!owner_id (full_name)
    `)
    .order('created_at', { ascending: false })
    .limit(5)

  return (data || []) as any[]
}

const statusBadge = (status: string) => {
  const map: Record<string, string> = {
    confirmed: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
    completed: 'bg-blue-500/15 text-blue-700 dark:text-blue-400',
    pending: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
    cancelled: 'bg-red-500/15 text-red-700 dark:text-red-400',
    no_show: 'bg-rose-500/15 text-rose-700 dark:text-rose-400',
    approved: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
    rejected: 'bg-red-500/15 text-red-700 dark:text-red-400',
    suspended: 'bg-orange-500/15 text-orange-700 dark:text-orange-400',
  }
  return map[status] || 'bg-gray-500/15 text-gray-700 dark:text-gray-400'
}

export default async function AdminDashboardPage() {
  const [stats, recentBookings, recentUsers, recentVenues] = await Promise.all([
    getStats(),
    getRecentBookings(),
    getRecentUsers(),
    getRecentVenues(),
  ])

  const analyticsCards = [
    {
      title: 'Total Bookings',
      value: stats.bookings.toLocaleString(),
      subtitle: 'All bookings',
      icon: Calendar,
      gradient: 'from-blue-500 to-blue-600',
      shadow: 'shadow-blue-500/20',
    },
    {
      title: 'Active Tournaments',
      value: stats.activeTournaments.toLocaleString(),
      subtitle: 'Events & tournaments',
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
      title: 'Total Users',
      value: stats.users.toLocaleString(),
      subtitle: 'Registered on platform',
      icon: Users,
      gradient: 'from-violet-500 to-purple-500',
      shadow: 'shadow-violet-500/20',
    },
  ]

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 animate-fade-in-up">
      {/* Page header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Welcome to Actra Admin Panel</p>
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
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button asChild className="rounded-xl shadow-md transition-transform hover:scale-105">
            <Link href="/admin/events">
              <Trophy className="h-4 w-4 mr-2" />
              Create Tournament
            </Link>
          </Button>
          <Button asChild variant="outline" className="rounded-xl transition-transform hover:scale-105">
            <Link href="/admin/venues">
              <Plus className="h-4 w-4 mr-2" />
              Add New Venue
            </Link>
          </Button>
          <Button asChild variant="outline" className="rounded-xl transition-transform hover:scale-105">
            <Link href="/admin/users">
              <Users className="h-4 w-4 mr-2" />
              Manage Users
            </Link>
          </Button>
        </CardContent>
      </Card>

      <AssignStaffCard />

      {/* Two-column grid: Bookings & Users */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Bookings */}
        <Card className="border-0 shadow-lg dark:shadow-none dark:border dark:border-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Recent Bookings</CardTitle>
            <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
              <Link href="/admin/venues">
                View all <ArrowUpRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto -mx-6">
              <table className="w-full min-w-[500px] text-sm">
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
                        No bookings yet
                      </td>
                    </tr>
                  )}
                  {recentBookings.map((b: any) => (
                    <tr key={b.id} className="border-b last:border-0 hover:bg-muted/40 transition-colors">
                      <td className="py-3 px-6 font-medium">{b.user?.full_name || '—'}</td>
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

        {/* Recent Users */}
        <Card className="border-0 shadow-lg dark:shadow-none dark:border dark:border-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Recent Users</CardTitle>
            <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
              <Link href="/admin/users">
                View all <ArrowUpRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto -mx-6">
              <table className="w-full min-w-[400px] text-sm">
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th className="text-left font-medium py-2 px-6">Name</th>
                    <th className="text-left font-medium py-2">Role</th>
                    <th className="text-left font-medium py-2">City</th>
                    <th className="text-left font-medium py-2 pr-6">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentUsers.length === 0 && (
                    <tr>
                      <td colSpan={4} className="text-center py-8 text-muted-foreground">
                        No users yet
                      </td>
                    </tr>
                  )}
                  {recentUsers.map((u: any) => (
                    <tr key={u.id} className="border-b last:border-0 hover:bg-muted/40 transition-colors">
                      <td className="py-3 px-6 font-medium">{u.full_name || '—'}</td>
                      <td className="py-3">
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${u.role === 'admin'
                            ? 'bg-violet-500/15 text-violet-700 dark:text-violet-400'
                            : u.role === 'owner'
                              ? 'bg-blue-500/15 text-blue-700 dark:text-blue-400'
                              : 'bg-gray-500/15 text-gray-700 dark:text-gray-400'
                          }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 text-muted-foreground">{u.city || '—'}</td>
                      <td className="py-3 pr-6">
                        {u.is_banned ? (
                          <span className="text-xs text-red-500 font-medium">Banned</span>
                        ) : u.is_shadow_banned ? (
                          <span className="text-xs text-orange-500 font-medium">Shadow Banned</span>
                        ) : (
                          <span className="text-xs text-emerald-500 font-medium">Active</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Venues */}
      <Card className="border-0 shadow-lg dark:shadow-none dark:border dark:border-border">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Recent Venues</CardTitle>
          <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
            <Link href="/admin/venues">
              View all <ArrowUpRight className="h-4 w-4 ml-1" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentVenues.length === 0 && (
              <p className="text-center py-8 text-muted-foreground">No venues yet</p>
            )}
            {recentVenues.map((venue: any) => (
              <div
                key={venue.id}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border p-4 hover:bg-muted/30 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500/10 to-emerald-500/10 flex items-center justify-center shrink-0">
                    <Building2 className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{venue.name}</p>
                    <p className="text-sm text-muted-foreground">
                      by {venue.owner?.full_name || 'Unknown'} · {venue.address || 'No address'}
                    </p>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium w-fit ${statusBadge(venue.status)}`}
                >
                  {venue.status}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
