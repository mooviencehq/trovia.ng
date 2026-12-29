import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/**
 * Optimistic role routing before render. The `trovia_role` cookie only mirrors
 * the account type; real authorization is enforced by the API and RoleGuard.
 */
const AREAS: { prefix: string; allowed: string[] }[] = [
  { prefix: '/admin', allowed: ['ADMIN'] },
  { prefix: '/client', allowed: ['CLIENT', 'BOTH'] },
  { prefix: '/dashboard', allowed: ['WORKER', 'BOTH'] },
  { prefix: '/apprentice', allowed: ['APPRENTICE'] },
]

function homeFor(role: string) {
  if (role === 'ADMIN') return '/admin/overview'
  if (role === 'CLIENT') return '/client/overview'
  if (role === 'APPRENTICE') return '/apprentice/overview'
  return '/dashboard/overview'
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const area = AREAS.find((a) => pathname === a.prefix || pathname.startsWith(a.prefix + '/'))
  if (!area) return NextResponse.next()

  const role = request.cookies.get('trovia_role')?.value
  if (!role) {
    const url = new URL('/login', request.url)
    url.searchParams.set('next', pathname + search)
    return NextResponse.redirect(url)
  }
  if (!area.allowed.includes(role)) {
    return NextResponse.redirect(new URL(homeFor(role), request.url))
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/client/:path*', '/dashboard/:path*', '/apprentice/:path*'],
}
