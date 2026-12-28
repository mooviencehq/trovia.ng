'use client'

import { ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronLeft, ChevronRight, MoreHorizontal, Plus, Search, type LucideIcon } from 'lucide-react'
import { AskOptions, EmptyState, ErrorState, Loading, Metric, MetricGrid, PageHeader, ask, toast } from './app-ui'
import { itemsOf, useApi, useDebounced } from '@/lib/hooks'
import { errorMessage } from '@/lib/api'

export type Column<T> = {
  label: string
  render: (row: T) => ReactNode
  /** Shown as the card title on phones. */
  primary?: boolean
  /** Hidden on phone cards. */
  desktopOnly?: boolean
  align?: 'right'
}

export type RowAction<T> = {
  label: string
  icon?: LucideIcon
  variant?: 'primary' | 'outline' | 'danger'
  hidden?: (row: T) => boolean
  /** A link instead of an API call. */
  href?: (row: T) => string
  /** Asks first; fields become the `values` given to run. */
  confirm?: Omit<AskOptions, 'onSubmit'> | ((row: T) => Omit<AskOptions, 'onSubmit'>)
  run?: (row: T, values: Record<string, any>) => Promise<unknown>
  success?: string
  /** The action shows its own feedback (dialogs, navigation): no toast, no reload. */
  quiet?: boolean
}

export type Filter = { label: string; params: Record<string, unknown> }

export function ResourcePage<T extends { id?: string } = any>({
  title,
  description,
  endpoint,
  params,
  filters,
  search = true,
  searchParam = 'search',
  columns,
  actions = [],
  rowHref,
  primaryAction,
  metrics,
  emptyTitle = 'Nothing here yet',
  emptyBody,
  emptyIcon,
  pageSize = 20,
  paged = true,
  clientSearch,
  above,
  header = true,
  filterRows,
}: {
  title: string
  description?: ReactNode
  endpoint: string | null
  params?: Record<string, unknown>
  filters?: Filter[]
  search?: boolean
  searchParam?: string
  columns: Column<T>[]
  actions?: RowAction<T>[]
  detail?: (row: T) => [ReactNode, ReactNode][]
  rowHref?: (row: T) => string
  primaryAction?: { label: string; href?: string; onClick?: () => void; icon?: LucideIcon }
  metrics?: (data: any) => Metric[]
  emptyTitle?: string
  emptyBody?: ReactNode
  emptyIcon?: LucideIcon
  pageSize?: number
  /** False when the endpoint returns a plain array: search and paging then happen here. */
  paged?: boolean
  clientSearch?: (row: T) => string
  above?: ReactNode
  header?: boolean
  /** Hides rows locally (for endpoints that return a plain array). */
  filterRows?: (row: T) => boolean
}) {
  const router = useRouter()
  const [filter, setFilter] = useState(0)
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [busy, setBusy] = useState<string | null>(null)
  const [menuKey, setMenuKey] = useState<string | null>(null)
  const menuRef = useRef<HTMLDivElement | null>(null)
  const query = useDebounced(q, 350)

  useEffect(() => {
    if (menuKey === null) return
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuKey(null)
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuKey(null) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [menuKey])

  const requestParams = useMemo(
    () => ({
      ...(params || {}),
      ...(filters?.[filter]?.params || {}),
      ...(paged ? { page, limit: pageSize, ...(search && query ? { [searchParam]: query } : {}) } : {}),
    }),
    [params, filters, filter, paged, page, pageSize, search, query, searchParam],
  )
  const { data, loading, error, reload } = useApi<any>(endpoint, requestParams)

  let rows = itemsOf<T>(data)
  let total = data?.meta?.total ?? rows.length
  let totalPages = data?.meta?.totalPages ?? 1
  if (filterRows) rows = rows.filter(filterRows)
  if (!paged) {
    const needle = query.trim().toLowerCase()
    if (needle) rows = rows.filter((r) => (clientSearch ? clientSearch(r) : JSON.stringify(r)).toLowerCase().includes(needle))
    total = rows.length
    totalPages = Math.max(1, Math.ceil(total / pageSize))
    rows = rows.slice((page - 1) * pageSize, page * pageSize)
  }

  const visibleActions = (row: T) => actions.filter((a) => !a.hidden?.(row))

  const runAction = async (a: RowAction<T>, row: T) => {
    if (a.href) return router.push(a.href(row))
    if (!a.run) return
    let values: Record<string, any> = {}
    const conf = typeof a.confirm === 'function' ? a.confirm(row) : a.confirm
    if (conf) {
      const out = await ask({ ...conf, onSubmit: (v) => a.run!(row, v) })
      if (!out) return
      toast.success(a.success || `${a.label} done`)
      return reload()
    }
    setBusy(a.label)
    try {
      await a.run(row, values)
      if (a.quiet) {
        return reload()
      }
      toast.success(a.success || `${a.label} done`)
      reload()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setBusy(null)
    }
  }

  const open = (row: T) => {
    if (rowHref) return router.push(rowHref(row))
  }

  const primaryCol = columns.find((c) => c.primary) || columns[0]
  const PrimaryIcon = primaryAction?.icon || Plus

  return (
    <div>
      {header && (
        <PageHeader
          title={title}
          description={description}
          actions={primaryAction && (
            <button className="btn btn-primary" onClick={() => (primaryAction.href ? router.push(primaryAction.href) : primaryAction.onClick?.())}>
              <PrimaryIcon /> {primaryAction.label}
            </button>
          )}
        />
      )}

      {metrics && data && <div style={{ marginBottom: 20 }}><MetricGrid metrics={metrics(data)} /></div>}
      {above}

      {filters && filters.length > 1 && (
        <div className="filter-chips" role="group" aria-label="Filter">
          {filters.map((f, i) => (
            <button key={f.label} className="filter-chip" aria-pressed={filter === i} onClick={() => { setFilter(i); setPage(1) }}>{f.label}</button>
          ))}
        </div>
      )}

      <article className="panel table-panel" style={{ marginTop: 0 }}>
        {search && (
          <div className="table-tools">
            <label className="search-field">
              <Search />
              <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} placeholder={`Search ${title.toLowerCase()}…`} aria-label={`Search ${title}`} />
            </label>
            <span className="table-count">{loading ? 'Loading…' : `${total.toLocaleString()} ${total === 1 ? 'result' : 'results'}`}</span>
          </div>
        )}

        {error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : loading && !data ? (
          <Loading />
        ) : rows.length === 0 ? (
          <EmptyState icon={emptyIcon} title={q ? `No results for “${q}”` : emptyTitle} body={q ? 'Try a different search.' : emptyBody} />
        ) : (
          <>
            <div className="responsive-table desktop-table">
              <table>
                <thead>
                  <tr>
                    {columns.map((c) => <th key={c.label} style={c.align ? { textAlign: c.align } : undefined}>{c.label}</th>)}
                    {actions.length > 0 && <th aria-label="Actions" />}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => {
                    const rowKey = String((row as any).id ?? i)
                    const isOpen = menuKey === rowKey
                    return (
                    <tr key={rowKey} className={rowHref ? 'row-clickable' : ''} onClick={() => open(row)}>
                      {columns.map((c) => <td key={c.label} style={c.align ? { textAlign: c.align } : undefined}>{c.render(row)}</td>)}
                      {actions.length > 0 && (
                        <td onClick={(e) => e.stopPropagation()}>
                          <div ref={isOpen ? menuRef : null} style={{ position: 'relative', display: 'inline-block' }}>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline"
                              aria-label="Actions"
                              aria-haspopup="menu"
                              aria-expanded={isOpen}
                              disabled={!!busy}
                              onClick={() => setMenuKey(isOpen ? null : rowKey)}
                            >
                              <MoreHorizontal />
                            </button>
                            {isOpen && (
                              <div role="menu" style={{ position: 'absolute', right: 0, top: 'calc(100% + 4px)', zIndex: 20, minWidth: 160, padding: 4, background: 'var(--panel, #fff)', border: '1px solid var(--border, #e5e7eb)', borderRadius: 8, boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}>
                                {visibleActions(row).map((a) => (
                                  <button
                                    key={a.label}
                                    role="menuitem"
                                    type="button"
                                    disabled={!!busy}
                                    onClick={() => { setMenuKey(null); runAction(a, row) }}
                                    style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '8px 10px', border: 0, background: 'transparent', cursor: 'pointer', textAlign: 'left', borderRadius: 6, color: a.variant === 'danger' ? 'var(--danger, #dc2626)' : 'inherit' }}
                                  >
                                    {a.icon && <a.icon />} {busy === a.label ? 'Working…' : a.label}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

          </>
        )}

        {totalPages > 1 && (
          <div className="table-footer">
            <span>Page <b>{page}</b> of {totalPages}</span>
            <div>
              <button aria-label="Previous page" disabled={page <= 1} onClick={() => setPage(page - 1)}><ChevronLeft /></button>
              <button aria-label="Next page" disabled={page >= totalPages} onClick={() => setPage(page + 1)}><ChevronRight /></button>
            </div>
          </div>
        )}
      </article>

    </div>
  )
}
