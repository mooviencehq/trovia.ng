/**
 * Session helpers shared by the API client, Redux and route guards.
 *
 * Tokens live in localStorage (read by the axios interceptor). A small,
 * non-sensitive `trovia_role` cookie mirrors the account type so `proxy.ts`
 * can redirect before the page renders; the API remains the real authority.
 */

export type AccountType = 'WORKER' | 'CLIENT' | 'BOTH' | 'ADMIN' | 'APPRENTICE'
export type DashboardRole = 'artisan' | 'client' | 'platform' | 'apprentice'
export type Area = 'admin' | 'client' | 'dashboard' | 'apprentice'

export interface SessionUser {
  id: string
  fullName: string
  email: string | null
  phone: string | null
  avatarUrl: string | null
  accountType: AccountType
  emailVerified?: boolean
  phoneVerified?: boolean
}

export const TOKEN_KEY = 'token'
export const REFRESH_KEY = 'refreshToken'
export const USER_KEY = 'user'
export const ROLE_COOKIE = 'trovia_role'

/** Which dashboard theme/navigation an account type uses by default. */
export function roleFor(accountType?: string | null): DashboardRole | null {
  if (accountType === 'ADMIN') return 'platform'
  if (accountType === 'CLIENT') return 'client'
  if (accountType === 'APPRENTICE') return 'apprentice'
  if (accountType === 'WORKER' || accountType === 'BOTH') return 'artisan'
  return null
}

/** Landing page after sign-in for each actor. */
export function homePathFor(accountType?: string | null) {
  if (accountType === 'ADMIN') return '/admin/overview'
  if (accountType === 'CLIENT') return '/client/overview'
  if (accountType === 'APPRENTICE') return '/apprentice/overview'
  return '/dashboard/overview'
}

/** Dual-role accounts may use both the worker and client workspaces. */
export function canAccessArea(accountType: string | null | undefined, area: Area) {
  if (!accountType) return false
  if (area === 'admin') return accountType === 'ADMIN'
  if (area === 'client') return accountType === 'CLIENT' || accountType === 'BOTH'
  if (area === 'apprentice') return accountType === 'APPRENTICE'
  return accountType === 'WORKER' || accountType === 'BOTH'
}

export function areaForPath(pathname: string): Area | null {
  if (pathname.startsWith('/admin')) return 'admin'
  if (pathname.startsWith('/client')) return 'client'
  if (pathname.startsWith('/apprentice')) return 'apprentice'
  if (pathname.startsWith('/dashboard')) return 'dashboard'
  return null
}

/** Only allow same-site relative redirects from ?next= to avoid open redirects. */
export function safeNext(next: string | null | undefined, accountType?: string | null) {
  if (!next || !next.startsWith('/') || next.startsWith('//')) return null
  const area = areaForPath(next)
  if (area && !canAccessArea(accountType, area)) return null
  return next
}

const isBrowser = () => typeof window !== 'undefined'

export function persistSession(tokens: { accessToken?: string; refreshToken?: string }, user?: SessionUser) {
  if (!isBrowser()) return
  if (tokens.accessToken) localStorage.setItem(TOKEN_KEY, tokens.accessToken)
  if (tokens.refreshToken) localStorage.setItem(REFRESH_KEY, tokens.refreshToken)
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user))
    document.cookie = `${ROLE_COOKIE}=${user.accountType}; Path=/; Max-Age=${60 * 60 * 24 * 30}; SameSite=Lax`
  }
}

export function clearSession() {
  if (!isBrowser()) return
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(REFRESH_KEY)
  localStorage.removeItem(USER_KEY)
  document.cookie = `${ROLE_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`
}

export function getAccessToken() {
  return isBrowser() ? localStorage.getItem(TOKEN_KEY) : null
}

export function getRefreshToken() {
  return isBrowser() ? localStorage.getItem(REFRESH_KEY) : null
}

/** Fired when the session can no longer be refreshed; the store listens and logs out. */
export const SESSION_EXPIRED_EVENT = 'trovia:session-expired'

export function toSessionUser(raw: any): SessionUser {
  return {
    id: raw.id,
    fullName: raw.fullName,
    email: raw.email ?? null,
    phone: raw.phone ?? null,
    avatarUrl: raw.avatarUrl ?? null,
    accountType: raw.accountType,
    emailVerified: raw.emailVerified,
    phoneVerified: raw.phoneVerified,
  }
}

export function initialsOf(name?: string | null) {
  if (!name) return 'TR'
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] || '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
}
