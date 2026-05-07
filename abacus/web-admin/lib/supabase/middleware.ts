import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

/** Base URL for redirects when behind Nginx (X-Forwarded-Proto/Host). */
function getBaseUrl(request: NextRequest): string {
  const forwardedProto = request.headers.get('x-forwarded-proto')
  const forwardedHost = request.headers.get('x-forwarded-host')
  const host = forwardedHost || request.headers.get('host') || ''
  const proto = forwardedProto === 'https' ? 'https' : 'http'
  return `${proto}://${host}`
}

export async function updateSession(request: NextRequest) {
  const baseUrl = getBaseUrl(request)

  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          // Ensure cookies work behind HTTPS Nginx reverse proxy
          const cookieOpts: CookieOptions = {
            ...options,
            sameSite: 'lax',
            secure: request.headers.get('x-forwarded-proto') === 'https',
          }
          request.cookies.set({
            name,
            value,
            ...cookieOpts,
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({
            name,
            value,
            ...cookieOpts,
          })
        },
        remove(name: string, options: CookieOptions) {
          const cookieOpts: CookieOptions = {
            ...options,
            sameSite: 'lax',
            secure: request.headers.get('x-forwarded-proto') === 'https',
          }
          request.cookies.set({
            name,
            value: '',
            ...cookieOpts,
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({
            name,
            value: '',
            ...cookieOpts,
          })
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const pathname = request.nextUrl.pathname
  const isLogin = pathname.startsWith('/login')
  const isAdminRoute = pathname.startsWith('/admin')
  const isOwnerRoute = pathname.startsWith('/owner')
  const isLegacyDashboard = pathname.startsWith('/dashboard') && !pathname.startsWith('/admin') && !pathname.startsWith('/owner')
  const isProtected = isAdminRoute || isOwnerRoute || isLegacyDashboard

  // Not logged in: redirect to login only for protected routes
  if (!user) {
    if (isProtected) {
      return NextResponse.redirect(new URL('/login', baseUrl))
    }
    return response
  }

  // Fetch role once for any auth-dependent route
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  const role = (profile as { role?: string } | null)?.role

  // Logged in on login page: redirect to role-based dashboard
  if (isLogin) {
    if (role === 'admin') {
      return NextResponse.redirect(new URL('/admin/dashboard', baseUrl))
    }
    if (role === 'owner') {
      return NextResponse.redirect(new URL('/owner/dashboard', baseUrl))
    }
    // athlete or unknown: allow staying on login
    return response
  }

  // Admin routes: only admin
  if (isAdminRoute) {
    if (role !== 'admin') {
      return NextResponse.redirect(new URL(role === 'owner' ? '/owner/dashboard' : '/unauthorized', baseUrl))
    }
    return response
  }

  // Owner routes: owner or admin
  if (isOwnerRoute) {
    if (role !== 'owner' && role !== 'admin') {
      return NextResponse.redirect(new URL('/unauthorized', baseUrl))
    }
    return response
  }

  // Legacy /dashboard: redirect to role-based dashboard
  if (isLegacyDashboard) {
    if (role === 'admin') {
      const rest = pathname.slice('/dashboard'.length) || '/dashboard'
      return NextResponse.redirect(new URL(`/admin${rest}`, baseUrl))
    }
    if (role === 'owner') {
      return NextResponse.redirect(new URL('/owner/dashboard', baseUrl))
    }
    return NextResponse.redirect(new URL('/unauthorized', baseUrl))
  }

  return response
}
