'use client'

import { ReactNode, useEffect } from 'react'
import { Provider as ReduxProvider } from 'react-redux'
import { store } from './store'
import { logout } from './auth.slice'
import { SESSION_EXPIRED_EVENT, getAccessToken } from '../auth/session'

export function StoreProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    // The API client fires this when a refresh fails; drop the session everywhere.
    const onExpired = () => store.dispatch(logout())
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired)

    // Keep Redux and localStorage in step (e.g. user signed out in another tab).
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'token' && !getAccessToken()) store.dispatch(logout())
    }
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  return <ReduxProvider store={store}>{children}</ReduxProvider>
}

export default StoreProvider
