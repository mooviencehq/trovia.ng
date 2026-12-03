'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Filter, MoreHorizontal, Plus, Search } from 'lucide-react'
import { RowModal } from './row-modal'

type Metric = [string, string, string, string]
type Action = { label: string; onClick?: () => void; variant?: 'primary' | 'outline' | 'danger' }

export function ManagementPage({
  title,
  description,
  dateLine,
  primaryAction,
  metrics,
  columns,
  rows,
  modalTitle,
  modalActions,
  emptyText = 'No records found.',
  filters = ['All', 'Active', 'Pending', 'Completed'],
}: {
  title: string
  description: string
  dateLine?: string
  primaryAction?: { label: string; href?: string; onClick?: () => void }
  metrics?: Metric[]
  columns: string[]
  rows: string[][]
  modalTitle?: string
  modalActions?: Action[]
  emptyText?: string
  filters?: string[]
}) {
  const router = useRouter()
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState<string[] | null>(null)
  const [notice, setNotice] = useState('')
  const [activeFilter, setActiveFilter] = useState(filters[0])
  const filtered = rows.filter((r) => r.join(' ').toLowerCase().includes(q.toLowerCase()))
  const iconMap: Record<string, string> = { users: '👥', jobs: '💼', money: '₦', alert: '⚠', check: '✓', wallet: '💰', chart: '📊' }

  const runPrimary = () => {
    if (primaryAction?.href) router.push(primaryAction.href)
    else primaryAction?.onClick?.()
  }

  return (
    <div>
      <div className="dash-heading">
        <div>
          {dateLine && <div className="date-line">{dateLine}</div>}
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        {primaryAction && (
          <button className="button button-primary" onClick={runPrimary}>
            <Plus /> {primaryAction.label}
          </button>
        )}
      </div>

      {metrics && (
        <div className="metrics-grid">
          {metrics.map(([label, value, change, key]) => (
            <article className="metric-card" key={label}>
              <div className="metric-top">
                <span>{label}</span>
                <span className={`metric-icon metric-${key}`}>{iconMap[key] || '•'}</span>
              </div>
              <div className="metric-value">{value}</div>
              <div className="metric-change">{change}</div>
            </article>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '12px 0' }}>
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => { setActiveFilter(f); setNotice(`${f} filter applied`) }}
            className={activeFilter === f ? 'button button-primary button-small' : 'button button-outline button-small'}
            style={{ minHeight: 32 }}
          >
            {f}
          </button>
        ))}
      </div>

      <article className="panel table-panel">
        <div className="table-tools">
          <label className="search-field">
            <Search />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${title.toLowerCase()}...`} aria-label={`Search ${title}`} />
          </label>
          <button className="filter-button" onClick={() => setNotice('Filters applied')}>
            <Filter /> Filters
          </button>
        </div>
        <div className="responsive-table">
          <table>
            <thead>
              <tr>
                {columns.map((c) => (
                  <th key={c}>{c.toUpperCase()}</th>
                ))}
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row, i) => (
                <tr key={row[0] + i}>
                  {row.map((cell, ci) => (
                    <td key={ci} className={ci === 0 ? 'reference-cell' : ''}>
                      {ci === 1 ? (
                        <span className="job-cell">
                          <span className={`job-avatar job-${i % 4}`}>{String(cell).slice(0, 1)}</span>
                          <b>{cell}</b>
                        </span>
                      ) : (
                        cell
                      )}
                    </td>
                  ))}
                  <td>
                    <button className="row-action" aria-label={`Actions for ${row[1] || row[0]}`} onClick={() => setSelected(row)}>
                      <MoreHorizontal />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="empty-table">{emptyText}</div>}
        </div>
        <div className="table-footer">
          <span>
            Showing <b>{filtered.length}</b> of {rows.length} results
          </span>
        </div>
      </article>

      <RowModal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={modalTitle || `${title} details`}
        headers={columns}
        row={selected}
        actions={
          modalActions || [
            { label: 'View', onClick: () => {}, variant: 'primary' },
            { label: 'Edit', onClick: () => {}, variant: 'outline' },
            { label: 'Close', onClick: () => {}, variant: 'outline' },
          ]
        }
      />

      {notice && (
        <div role="status" className="toast-note" style={{ position: 'fixed', top: 70, right: 20, zIndex: 50 }}>
          {notice}
          <button onClick={() => setNotice('')} aria-label="Dismiss">
            ×
          </button>
        </div>
      )}
    </div>
  )
}