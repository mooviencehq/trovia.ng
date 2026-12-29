'use client'

import { useState } from 'react'
import api from '@/lib/api'
import { useApi } from '@/lib/hooks'
import { naira } from '@/lib/format'
import { PageHeader, Panel, EmptyState } from '@/components/app-ui'
import { FileText, Loader2 } from 'lucide-react'

export default function ApprenticeInvoices() {
  const { data, loading, reload } = useApi<any[]>('/invoices')
  const [paying, setPaying] = useState<string | null>(null)
  const pay = async (id: string) => {
    setPaying(id)
    try {
      const res: any = await api.post(`/payments/invoices/${id}/pay`, { source: 'card' })
      if (res?.authorizationUrl) window.location.href = res.authorizationUrl
      else reload()
    } catch { /* noop */ }
    setPaying(null)
  }
  return (
    <div>
      <PageHeader title="Invoices" description="Invoices from your apprenticeship. Pay when due." />
      <Panel>
        {loading ? <p className="muted">Loading…</p> : !data?.length ? (
          <EmptyState icon={FileText} title="No invoices yet" body="Invoices appear when your artisan sets a payment plan." />
        ) : (
          <div className="list-rows">
            {data.map((inv: any) => {
              const d = inv.data || {}
              const paid = d.status === 'PAID'
              return (
                <div className="list-row" key={inv.id}>
                  <span className="grow"><b>{inv.title}</b><small>Due {d.dueDate ? new Date(d.dueDate).toLocaleDateString() : '—'} · {paid ? 'Paid' : 'Pending'}</small></span>
                  <span className="amount">{naira(d.amount ?? 0)}</span>
                  {!paid && (
                    <button className="btn btn-primary btn-sm" disabled={paying === inv.id} onClick={() => pay(inv.id)}>
                      {paying === inv.id ? <Loader2 className="spin" /> : 'Pay'}
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </Panel>
    </div>
  )
}
