'use client'

import { useSearchParams } from 'next/navigation'
import { useApi } from '@/lib/hooks'
import { PageHeader, Panel } from '@/components/app-ui'
import { Award } from 'lucide-react'

export default function ApprenticeCertificate() {
  const params = useSearchParams()
  const id = params.get('id')
  const c = useApi<any>(id ? `/apprenticeships/${id}` : null)
  const data = c.data
  return (
    <div>
      <PageHeader title="Certificate of completion" description="Your apprenticeship certificate." />
      <Panel>
        {c.loading ? <p className="muted">Loading…</p> : !data ? <p className="muted">Not found.</p> : (
          <div style={{ textAlign: 'center', padding: 24 }}>
            <Award size={48} />
            <h2>Certificate of Completion</h2>
            <p>This certifies that <b>{data.apprentice?.fullName}</b> has successfully completed an apprenticeship under <b>{data.artisan?.fullName}</b>.</p>
            <p>Period: {data.periodMonths} months · {new Date(data.startDate).toLocaleDateString()} – {new Date(data.endDate).toLocaleDateString()}</p>
            <p>Status: {data.status}</p>
          </div>
        )}
      </Panel>
    </div>
  )
}
