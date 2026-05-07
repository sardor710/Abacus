/**
 * Abacus (Actra) Web Admin Middleware
 * 
 * This middleware runs on every request to the web-admin dashboard. Its primary 
 * responsibility is to manage the Supabase session, ensuring it is refreshed 
 * and available for server-side operations. It also acts as the entry point 
 * for route protection.
 */

import { type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

/**
 * Middleware function that updates the Supabase session on each request.
 */
export async function middleware(request: NextRequest) {
  return await updateSession(request)
}

/**
 * Configuration for the middleware matcher.
 * This ensures the middleware runs on all paths except for static assets
 * and internal Next.js routes.
 */
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - files with extensions (svg, png, jpg, etc.)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
