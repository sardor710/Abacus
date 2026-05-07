'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import {
  LayoutDashboard,
  Building2,
  Calendar,
  Settings,
  LogOut,
  Trophy,
  Plus,
  X,
  BarChart3,
  Users,
  CheckCircle2,
  Wrench,
  Megaphone,
} from 'lucide-react'

const mainNav = [
  { name: 'Dashboard', href: '/owner/dashboard', icon: LayoutDashboard },
  { name: 'Analytics', href: '/owner/analytics', icon: BarChart3 },
]

const managementNav = [
  { name: 'Bookings', href: '/owner/bookings', icon: Calendar },
  { name: 'My Venues', href: '/owner/venues', icon: Building2 },
  { name: 'Events', href: '/owner/events', icon: Trophy },
  { name: 'Staff', href: '/owner/staff', icon: Users },
]

const toolsNav = [
  { name: 'Quick Check-in', href: '/owner/tools/check-in', icon: CheckCircle2 },
  { name: 'Broadcast', href: '/owner/tools/broadcast', icon: Megaphone },
  { name: 'Settings', href: '/owner/settings', icon: Settings },
]

interface SidebarOwnerProps {
  isOpen?: boolean
  onClose?: () => void
}

export function SidebarOwner({ isOpen, onClose }: SidebarOwnerProps) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  const handleNavClick = () => {
    onClose?.()
  }

  const renderNavGroup = (title: string, items: typeof mainNav) => (
    <div className="space-y-1 py-2">
      <h3 className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
        {title}
      </h3>
      {items.map((item) => {
        const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
        return (
          <Link
            key={item.name}
            href={item.href}
            onClick={handleNavClick}
            className={cn(
              'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-200',
              isActive
                ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20'
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            )}
          >
            <item.icon className="h-5 w-5 shrink-0" />
            {item.name}
          </Link>
        )
      })}
    </div>
  )

  return (
    <>
      {/* Mobile overlay backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
          onClick={onClose}
        />
      )}

      <div
        className={cn(
          'flex h-full w-72 flex-col border-r border-border bg-card/95 backdrop-blur-sm',
          'hidden md:flex',
          isOpen && 'fixed inset-y-0 left-0 z-50 flex animate-slide-in-left md:relative md:animate-none'
        )}
      >
        {/* Header */}
        <div className="flex h-16 items-center justify-between border-b border-border px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-emerald-500 shadow-md shadow-blue-500/20">
              <Trophy className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight">Actra</span>
              <span className="ml-2 text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full">Owner</span>
            </div>
          </div>
          <button onClick={onClose} className="md:hidden p-1 rounded-lg hover:bg-accent">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 overflow-y-auto space-y-4">
          {renderNavGroup('Main', mainNav)}
          {renderNavGroup('Management', managementNav)}
          {renderNavGroup('Tools', toolsNav)}
        </nav>

        {/* Footer */}
        <div className="border-t border-border p-4 space-y-2">
          <Button
            variant="default"
            className="w-full justify-start gap-3 rounded-xl"
            asChild
          >
            <Link href="/owner/venues/new" onClick={handleNavClick}>
              <Plus className="h-5 w-5" />
              Add New Venue
            </Link>
          </Button>
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 text-muted-foreground hover:text-destructive rounded-xl"
            onClick={handleSignOut}
          >
            <LogOut className="h-5 w-5" />
            Sign Out
          </Button>
        </div>
      </div>
    </>
  )
}
