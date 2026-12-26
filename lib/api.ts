import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios'
import {
  SESSION_EXPIRED_EVENT,
  clearSession,
  getAccessToken,
  getRefreshToken,
  persistSession,
} from './auth/session'

function normalizeApiBaseUrl(raw?: string): string {
  const fallback = 'http://localhost:4000/api'
  const value = (raw || fallback).trim().replace(/\/+$/, '')
  if (/^https?:\/\//i.test(value)) return value
  const isLocal = /^localhost(?::|\/|$)|^127\.0\.0\.1(?::|\/|$)/i.test(value)
  return `${isLocal ? 'http' : 'https'}://${value}`
}

export const API_BASE_URL = normalizeApiBaseUrl(process.env.NEXT_PUBLIC_API_URL)

export const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  // Generous: the hosted database adds latency to every query.
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
})

export interface ApiResponse<T = any> {
  success: boolean
  data: T
  message?: string
  meta?: { total?: number; page?: number; limit?: number; totalPages?: number }
}

export interface PaginatedResponse<T = any> {
  items: T[]
  meta: { total: number; page: number; limit: number; totalPages: number }
}

export class ApiError extends Error {
  status: number
  /** Seconds until the action may be retried (OTP cooldowns). */
  retryAfter?: number
  response?: unknown
  constructor(message: string, status: number, retryAfter?: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.retryAfter = retryAfter
  }
}

/** Turns any thrown value into a sentence a person can read. */
export function errorMessage(err: unknown, fallback = 'Something went wrong. Please try again.') {
  if (err instanceof ApiError) return err.message || fallback
  if (err instanceof Error) return err.message || fallback
  return fallback
}

api.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token && config.headers) config.headers.Authorization = `Bearer ${token}`
  return config
})

// One refresh at a time; concurrent 401s wait for the same promise.
let refreshing: Promise<string | null> | null = null

async function refreshAccessToken() {
  const refreshToken = getRefreshToken()
  if (!refreshToken) return null
  try {
    const res = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken }, { timeout: 30000 })
    persistSession(res.data)
    return res.data.accessToken as string
  } catch {
    return null
  }
}

api.interceptors.response.use(
  (response) => response.data,
  async (error: AxiosError<any>) => {
    if (!error.response) {
      // A timeout means the server may still have finished the action.
      if (error.code === 'ECONNABORTED' || /timeout/i.test(error.message)) {
        throw new ApiError('This is taking longer than usual. Refresh in a moment to check whether it went through before trying again.', 0)
      }
      throw new ApiError('We could not reach Trovia. Check your connection and try again.', 0)
    }

    const original = error.config as (InternalAxiosRequestConfig & { _retried?: boolean }) | undefined
    const isAuthCall = original?.url?.startsWith('/auth/') && !original.url.startsWith('/auth/me')

    if (error.response.status === 401 && original && !original._retried && !isAuthCall) {
      original._retried = true
      refreshing = refreshing || refreshAccessToken().finally(() => { refreshing = null })
      const token = await refreshing
      if (token) {
        original.headers.Authorization = `Bearer ${token}`
        return api.request(original)
      }
      clearSession()
      if (typeof window !== 'undefined') window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
    }

    const body = error.response.data || {}
    const raw = body.message
    const message = Array.isArray(raw) ? raw[0] : raw || error.message
    throw new ApiError(message, error.response.status, body.retryAfter)
  },
)

export default api
