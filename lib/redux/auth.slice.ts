import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { DashboardRole, SessionUser, clearSession, persistSession, roleFor, toSessionUser } from '../auth/session'
import type { SessionResponse } from '../services/auth.service'

export interface AuthState {
  token: string | null
  refreshToken: string | null
  user: SessionUser | null
  /** Dashboard role derived from accountType: platform | client | artisan | apprentice */
  role: DashboardRole | null
  isAuthenticated: boolean
}

const initialState: AuthState = {
  token: null,
  refreshToken: null,
  user: null,
  role: null,
  isAuthenticated: false,
}

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionStarted: (state, action: PayloadAction<{ accessToken: string; refreshToken: string; user: SessionUser }>) => {
      state.token = action.payload.accessToken
      state.refreshToken = action.payload.refreshToken
      state.user = action.payload.user
      state.role = roleFor(action.payload.user.accountType)
      state.isAuthenticated = true
    },
    tokensRefreshed: (state, action: PayloadAction<{ accessToken: string; refreshToken?: string }>) => {
      state.token = action.payload.accessToken
      if (action.payload.refreshToken) state.refreshToken = action.payload.refreshToken
    },
    userUpdated: (state, action: PayloadAction<SessionUser>) => {
      state.user = action.payload
      state.role = roleFor(action.payload.accountType)
    },
    logout: () => initialState,
  },
})

export const { sessionStarted, tokensRefreshed, userUpdated, logout } = authSlice.actions

/** Persist tokens for the API client and put the session in the store. */
export function startSession(dispatch: (a: any) => void, res: Pick<SessionResponse, 'accessToken' | 'refreshToken' | 'user'>) {
  const user = toSessionUser(res.user)
  persistSession(res, user)
  dispatch(sessionStarted({ accessToken: res.accessToken, refreshToken: res.refreshToken, user }))
  return user
}

export function endSession(dispatch: (a: any) => void) {
  clearSession()
  dispatch(logout())
}

export const authReducer = authSlice.reducer
export default authSlice.reducer
