import { createClient } from '@/lib/supabase/server'
import { RevenueChart } from '@/components/analytics/revenue-chart'
import { SportDistributionChart } from '@/components/analytics/sport-distribution-chart'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp, Users, Calendar, DollarSign } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

async function getAnalyticsData(ownerId: string) {
  const supabase = createClient()

  // Get owner's venues
  const { data: venues } = await supabase
    .from('venues')
    .select('id, name')
    .eq('owner_id', ownerId)
  
  const venueIds = ((venues as any[]) ?? []).map(v => v.id)
  if (venueIds.length === 0) {
    return {
      revenueData: [],
      sportData: [],
      stats: { totalRevenue: 0, totalBookings: 0, avgTicketSize: 0, activeUsers: 0 }
    }
  }

  // Get courts for these venues
  const { data: courts } = await supabase
    .from('courts')
    .select('id, sport_type')
    .in('venue_id', venueIds)
  
  const courtIds = ((courts as any[]) ?? []).map(c => c.id)
  if (courtIds.length === 0) {
    return {
      revenueData: [],
      sportData: [],
      stats: { totalRevenue: 0, totalBookings: 0, avgTicketSize: 0, activeUsers: 0 }
    }
  }

  // Get bookings for last 30 days
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  const { data: bookings } = await supabase
    .from('bookings')
    .select('created_at, total_price, court_id, status, user_id')
    .in('court_id', courtIds)
    .gte('created_at', thirtyDaysAgo.toISOString())
    .in('status', ['confirmed', 'completed'])

  // Process revenue data (by day)
  const revenueMap = new Map<string, number>()
  const sportMap = new Map<string, number>()
  let totalRevenue = 0
  const uniqueUsers = new Set<string>();

  (bookings as any[])?.forEach(b => {
    const date = new Date(b.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    revenueMap.set(date, (revenueMap.get(date) || 0) + Number(b.total_price))
    totalRevenue += Number(b.total_price)
    uniqueUsers.add(b.user_id)

    const court = (courts as any[])?.find(c => c.id === b.court_id)
    if (court) {
      sportMap.set(court.sport_type, (sportMap.get(court.sport_type) || 0) + 1)
    }
  })

  const revenueData = Array.from(revenueMap.entries()).map(([date, revenue]) => ({ date, revenue }))
  const sportData = Array.from(sportMap.entries()).map(([name, value]) => ({ name, value }))

  return {
    revenueData,
    sportData,
    stats: {
      totalRevenue,
      totalBookings: bookings?.length || 0,
      avgTicketSize: bookings?.length ? totalRevenue / bookings.length : 0,
      activeUsers: uniqueUsers.size
    }
  }
}

export default async function OwnerAnalyticsPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const data = await getAnalyticsData(user.id)

  const statsCards = [
    {
      title: 'Total Revenue',
      value: formatCurrency(data.stats.totalRevenue),
      description: 'Last 30 days',
      icon: DollarSign,
      color: 'text-emerald-500',
    },
    {
      title: 'Total Bookings',
      value: data.stats.totalBookings.toString(),
      description: 'Last 30 days',
      icon: Calendar,
      color: 'text-blue-500',
    },
    {
      title: 'Avg. Booking Value',
      value: formatCurrency(data.stats.avgTicketSize),
      description: 'Per session',
      icon: TrendingUp,
      color: 'text-amber-500',
    },
    {
      title: 'Active Customers',
      value: data.stats.activeUsers.toString(),
      description: 'Unique athletes',
      icon: Users,
      color: 'text-violet-500',
    },
  ]

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground mt-1">Deep dive into your business performance</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((stat) => (
          <Card key={stat.title} className="border-0 shadow-lg dark:shadow-none dark:border dark:border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 grid-cols-1 lg:grid-cols-6">
        <div className="lg:col-span-4">
          <RevenueChart data={data.revenueData} />
        </div>
        <div className="lg:col-span-2">
          <SportDistributionChart data={data.sportData} />
        </div>
      </div>
    </div>
  )
}
