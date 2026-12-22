'use client'

import { ReactNode, useEffect, useRef } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useDispatch } from 'react-redux'
import { useAppSelector, useAuthHydrated } from '@/lib/redux/store'
import { endSession, userUpdated } from '@/lib/redux/auth.slice'
import { Area, canAccessArea, clearSession, getAccessToken, homePathFor, toSessionUser } from '@/lib/auth/session'
import { authService } from '@/lib/services/auth.service'

/**
 * Gates an actor's area. Unauthenticated visitors go to /login?next=…,
 * signed-in users in the wrong area go to their own dashboard.
 */
export function RoleGuard({ area, children }: { area: Area; children: ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const dispatch = useDispatch()
  const hydrated = useAuthHydrated()
  const user = useAppSelector((s) => s.auth.user)
  const verified = useRef(false)

  const hasToken = hydrated && Boolean(getAccessToken())
  const allowed = hasToken && Boolean(user) && canAccessArea(user?.accountType, area)

  useEffect(() => {
    if (!hydrated) return
    if (!getAccessToken() || !user) {
      clearSession()
      router.replace(`/login?next=${encodeURIComponent(pathname)}`)
      return
    }
    if (!canAccessArea(user.accountType, area)) {
      router.replace(homePathFor(user.accountType))
    }
  }, [hydrated, user, area, pathname, router])

  // Re-validate once per mount so suspended accounts or role changes take effect.
  useEffect(() => {
    if (!allowed || verified.current) return
    verified.current = true
    authService
      .me()
      .then((fresh) => dispatch(userUpdated(toSessionUser(fresh))))
      .catch((err) => {
        if (err?.status === 401 || err?.status === 404) endSession(dispatch)
      })
  }, [allowed, dispatch])

  if (!allowed) {
    return (
      <div className="guard-splash" role="status" aria-live="polite">
        <span className="guard-spinner" />
        <span>Loading your workspace…</span>
      </div>
    )
  }
  return <>{children}</>
}
