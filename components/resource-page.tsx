'use client'

import { ReactNode, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronLeft, ChevronRight, MoreHorizontal, Plus, Search, type LucideIcon } from 'lucide-react'
import { Modal } from './modal'
import { AskOptions, DetailList, EmptyState, ErrorState, Loading, Metric, MetricGrid, PageHeader, ask, toast } from './app-ui'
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
  detail,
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
  const [selected, setSelected] = useState<T | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const query = useDebounced(q, 350)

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
      setSelected(null)
      return reload()
    }
    setBusy(a.label)
    try {
      await a.run(row, values)
      if (a.quiet) {
        setSelected(null)
        return reload()
      }
      toast.success(a.success || `${a.label} done`)
      setSelected(null)
      reload()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setBusy(null)
    }
  }

  const open = (row: T) => {
    if (rowHref) return router.push(rowHref(row))
    if (detail || actions.length) setSelected(row)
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
                    {(actions.length > 0 || detail) && <th aria-label="Actions" />}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => (
                    <tr key={(row as any).id ?? i} className={rowHref || detail ? 'row-clickable' : ''} onClick={() => open(row)}>
                      {columns.map((c) => <td key={c.label} style={c.align ? { textAlign: c.align } : undefined}>{c.render(row)}</td>)}
                      {(actions.length > 0 || detail) && (
                        <td onClick={(e) => e.stopPropagation()}>
                          <button className="row-action" aria-label="Open" onClick={() => setSelected(row)}><MoreHorizontal /></button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="card-list mobile-cards">
              {rows.map((row, i) => (
                <li key={(row as any).id ?? i}>
                  <button className="list-card" onClick={() => (rowHref || detail || actions.length ? open(row) : undefined)}>
                    <div className="list-card-title">{primaryCol.render(row)}</div>
                    <dl>
                      {columns.filter((c) => c !== primaryCol && !c.desktopOnly).map((c) => (
                        <div key={c.label}><dt>{c.label}</dt><dd>{c.render(row)}</dd></div>
                      ))}
                    </dl>
                  </button>
                </li>
              ))}
            </ul>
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

      <Modal open={!!selected} onClose={() => setSelected(null)} title={`${title} — details`} width={560}>
        {selected && (
          <>
            <div className="detail-head">{primaryCol.render(selected)}</div>
            <DetailList rows={detail ? detail(selected) : columns.filter((c) => c !== primaryCol).map((c) => [c.label, c.render(selected)])} />
            {visibleActions(selected).length > 0 && (
              <div className="modal-actions">
                {visibleActions(selected).map((a) => (
                  <button
                    key={a.label}
                    className={`btn btn-sm ${a.variant === 'danger' ? 'btn-danger' : a.variant === 'outline' ? 'btn-outline' : 'btn-primary'}`}
                    disabled={!!busy}
                    onClick={() => runAction(a, selected)}
                  >
                    {a.icon && <a.icon />} {busy === a.label ? 'Working…' : a.label}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </Modal>
    </div>
  )
}
