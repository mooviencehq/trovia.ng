'use client'

import { Modal } from './modal'

export function RowModal({
  open,
  onClose,
  title,
  headers,
  row,
  actions = [],
}: {
  open: boolean
  onClose: () => void
  title?: string
  headers: string[]
  row: string[] | null
  actions?: { label: string; onClick?: () => void; variant?: 'primary' | 'outline' | 'danger' }[]
}) {
  if (!row) return null
  return (
    <Modal open={open} onClose={onClose} title={title || 'Details'}>
      <div style={{ display: 'grid', gap: 10 }}>
        {headers.map((h, i) => (
          <div key={h} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '8px 0', borderBottom: '1px solid var(--line)', fontSize: 12 }}>
            <span style={{ color: '#777382', fontWeight: 600 }}>{h}</span>
            <span style={{ fontWeight: 600, textAlign: 'right' }}>{row[i] ?? '—'}</span>
          </div>
        ))}
      </div>
      {actions.length > 0 && (
        <div className="modal-actions">
          {actions.map((a) => (
            <button
              key={a.label}
              className={`button button-${a.variant === 'primary' ? 'primary' : a.variant === 'danger' ? 'primary' : 'outline'} button-small`}
              style={a.variant === 'danger' ? { background: '#dc2626' } : undefined}
              onClick={() => { a.onClick?.(); onClose() }}
            >
              {a.label}
            </button>
          ))}
        </div>
      )}
    </Modal>
  )
}