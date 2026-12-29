'use client'

import { useApi } from '@/lib/hooks'
import { PageHeader, Panel, EmptyState } from '@/components/app-ui'
import { GraduationCap } from 'lucide-react'

export default function AdminApprenticeships() {
  const stats = useApi<any>('/apprenticeships/admin/stats')
  const requests = useApi<any[]>('/apprenticeships/admin/requests')
  const contracts = useApi<any[]>('/apprenticeships/admin/all')
  const s = stats.data
  return (
    <div>
      <PageHeader title="Apprenticeships" description="Platform-wide apprenticeship activity." />
      <div className="grid-2" style={{ marginTop: 16 }}>
        <Panel title="Stats">
          {s ? (
            <ul>
              <li>Requests: {s.requests} ({s.pendingRequests} pending)</li>
              <li>Contracts: {s.contracts}</li>
              <li>Active: {s.active}</li>
              <li>Completed: {s.completed}</li>
              <li>Cancelled: {s.cancelled}</li>
            </ul>
          ) : <p className="muted">Loading…</p>}
        </Panel>
        <Panel title="Recent requests">
          {!requests.data?.length ? <EmptyState icon={GraduationCap} title="No requests" body="None yet." /> : (
            <div className="list-rows">
              {requests.data.slice(0, 10).map((r: any) => (
                <div className="list-row" key={r.id}>
                  <span className="grow"><b>{r.apprentice?.fullName}</b><small>→ {r.artisan?.fullName} · {r.requestedPeriodMonths}mo · {r.status}</small></span>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>
      <Panel title="Contracts" style={{ marginTop: 16 }}>
        {!contracts.data?.length ? <EmptyState icon={GraduationCap} title="No contracts" body="None yet." /> : (
          <div className="list-rows">
            {contracts.data.slice(0, 20).map((c: any) => (
              <div className="list-row" key={c.id}>
                <span className="grow"><b>{c.apprentice?.fullName}</b><small> with {c.artisan?.fullName} · {c.periodMonths}mo · {c.status}</small></span>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  )
}
