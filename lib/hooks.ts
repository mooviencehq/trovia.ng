'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import api, { errorMessage } from './api'

export type Page<T> = { items: T[]; meta: { total: number; page: number; limit: number; totalPages: number } }

/** Removes empty values so they are not sent as `?status=`. */
export function cleanParams(params?: Record<string, unknown>) {
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(params || {})) {
    if (v === undefined || v === null || v === '' || v === 'ALL') continue
    out[k] = v
  }
  return out
}

/**
 * Loads `path` (with `params`) and reloads whenever either changes.
 * Pass `null` as the path to skip loading until something is ready.
 */
export function useApi<T = any>(path: string | null, params?: Record<string, unknown>, opts: { poll?: number } = {}) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(!!path)
  const key = path ? `${path}?${JSON.stringify(cleanParams(params))}` : null
  const seq = useRef(0)

  const load = useCallback(
    async (quiet = false) => {
      if (!path) return
      const id = ++seq.current
      if (!quiet) setLoading(true)
      try {
        const res = (await api.get(path, { params: cleanParams(params) })) as T
        if (id === seq.current) {
          setData(res)
          setError(null)
        }
      } catch (err) {
        if (id === seq.current) setError(errorMessage(err))
      } finally {
        if (id === seq.current) setLoading(false)
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  )

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    if (!opts.poll || !path) return
    const t = setInterval(() => {
      if (document.visibilityState === 'visible') load(true)
    }, opts.poll)
    return () => clearInterval(t)
  }, [load, opts.poll, path])

  return { data, error, loading, reload: () => load(true), setData }
}

/** Items from either a plain array or a `{ items }` page. */
export function itemsOf<T = any>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[]
  if (data && typeof data === 'object' && Array.isArray((data as any).items)) return (data as any).items
  return []
}

export function useDebounced<T>(value: T, ms = 300) {
  const [v, setV] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return v
}

/** Uploads one file to Cloudinary through the API and returns its https URL. */
export async function uploadFile(file: File, folder = 'trovia/uploads'): Promise<string> {
  const form = new FormData()
  form.append('file', file)
  form.append('folder', folder)
  const res: any = await api.post('/storage/upload', form, { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 60000 })
  return res.secureUrl || res.url
}
