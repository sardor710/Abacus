'use client'

import { useState, useEffect } from 'react'
import { useTheme } from 'next-themes'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Trophy, Loader2, Sun, Moon, Eye, EyeOff } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  const supabase = createClient()
  const { theme, setTheme } = useTheme()

  useEffect(() => setMounted(true), [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .single()

      const role = (profile as { role?: string } | null)?.role
      if (role === 'admin') {
        toast.success('Welcome back, Admin!')
        // Full page reload so middleware can read the new session cookie
        window.location.href = '/admin/dashboard'
        return
      }
      if (role === 'owner') {
        toast.success('Welcome back!')
        window.location.href = '/owner/dashboard'
        return
      }
      await supabase.auth.signOut()
      toast.error('Access denied. Admin or venue owner access required.')
    } catch (error) {
      toast.error((error as Error).message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div
      className={cn(
        'min-h-screen flex items-center justify-center p-4 relative overflow-hidden',
        'bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50',
        'dark:from-slate-950 dark:via-slate-900 dark:to-slate-950'
      )}
    >
      {/* Animated gradient mesh background */}
      <div
        className="absolute inset-0 opacity-30 dark:opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(at 27% 37%, hsl(211, 100%, 50%) 0%, transparent 50%), ' +
            'radial-gradient(at 97% 21%, hsl(142, 71%, 45%) 0%, transparent 50%), ' +
            'radial-gradient(at 52% 99%, hsl(211, 100%, 70%) 0%, transparent 50%), ' +
            'radial-gradient(at 10% 29%, hsl(142, 71%, 65%) 0%, transparent 50%), ' +
            'radial-gradient(at 97% 96%, hsl(211, 70%, 40%) 0%, transparent 50%), ' +
            'radial-gradient(at 33% 50%, hsl(142, 50%, 50%) 0%, transparent 50%), ' +
            'radial-gradient(at 79% 53%, hsl(211, 80%, 60%) 0%, transparent 50%)',
        }}
        aria-hidden
      />

      {/* Subtle grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.02] dark:opacity-[0.05]"
        style={{
          backgroundImage:
            'linear-gradient(to right, currentColor 1px, transparent 1px), ' +
            'linear-gradient(to bottom, currentColor 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
        aria-hidden
      />

      {/* Day/Night mode toggle */}
      <div className="absolute top-6 right-6 z-10">
        <button
          type="button"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className={cn(
            'rounded-full p-3 transition-all duration-300 backdrop-blur-sm',
            'bg-white/70 dark:bg-white/10 border border-black/5 dark:border-white/10',
            'hover:bg-white dark:hover:bg-white/20',
            'shadow-lg shadow-black/5 dark:shadow-black/20',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2'
          )}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {mounted && (
            <>
              <Sun className="h-5 w-5 text-amber-500 block dark:hidden" />
              <Moon className="h-5 w-5 text-blue-300 hidden dark:block" />
            </>
          )}
        </button>
      </div>

      {/* Login card */}
      <Card
        className={cn(
          'w-full max-w-[420px] relative z-0',
          'border-0 shadow-2xl shadow-black/10 dark:shadow-black/40',
          'bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl',
          'animate-fade-in-up',
          'rounded-3xl overflow-hidden'
        )}
      >
        <CardHeader className="space-y-1 text-center pb-2 pt-8">
          {/* Actra logo */}
          <div className="flex justify-center mb-5">
            <div
              className={cn(
                'flex h-16 w-16 items-center justify-center rounded-2xl',
                'bg-gradient-to-br from-blue-500 to-emerald-500',
                'text-white',
                'shadow-lg shadow-blue-500/30 dark:shadow-blue-500/20',
                'transition-transform duration-300 hover:scale-110'
              )}
            >
              <Trophy className="h-8 w-8" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">
            Welcome to Actra
          </CardTitle>
          <CardDescription className="text-muted-foreground text-sm">
            Sign in to access your dashboard
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4 pb-8 px-8">
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground" htmlFor="email">
                Email
              </label>
              <Input
                id="email"
                type="email"
                placeholder="you@actra.app"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className={cn(
                  'h-12 rounded-xl border-border/50 bg-background/50',
                  'focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:border-primary/40',
                  'placeholder:text-muted-foreground/50',
                  'transition-all duration-200'
                )}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground" htmlFor="password">
                Password
              </label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  className={cn(
                    'h-12 rounded-xl border-border/50 bg-background/50 pr-12',
                    'focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:border-primary/40',
                    'placeholder:text-muted-foreground/50',
                    'transition-all duration-200'
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 hover:text-foreground transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>
            <Button
              type="submit"
              className={cn(
                'w-full h-12 rounded-xl font-semibold text-[15px]',
                'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700',
                'dark:from-blue-600 dark:to-blue-700 dark:hover:from-blue-500 dark:hover:to-blue-600',
                'shadow-lg shadow-blue-500/20 dark:shadow-blue-700/30',
                'transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]'
              )}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </Button>
          </form>
          <p className="text-center text-xs text-muted-foreground/60 mt-6">
            Actra Sports Platform &bull; Admin Panel
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
