'use client'

import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { useApi } from '@/lib/hooks'
import { naira } from '@/lib/format'
import { PageHeader, Panel, EmptyState } from '@/components/app-ui'
import { GraduationCap, Check, X, Plus } from 'lucide-react'

const PERIODS = [3, 6, 12, 24]

export default function ArtisanApprentices() {
  const settings = useApi<any>('/apprenticeships/me/settings')
  const requests = useApi<any[]>('/apprenticeships/requests/received')
  const [accepts, setAccepts] = useState(false)
  const [periods, setPeriods] = useState<number[]>([])
  const [saving, setSaving] = useState(false)
  const [planAmount, setPlanAmount] = useState('')
  const [planInstallments, setPlanInstallments] = useState('1')
  const [showPlanForm, setShowPlanForm] = useState(false)

  useEffect(() => {
    if (settings.data) {
      setAccepts(!!settings.data.acceptsApprentices)
      setPeriods(settings.data.apprenticePeriods || [])
    }
  }, [settings.data])

  const saveSettings = async () => {
    setSaving(true)
    await api.patch('/apprenticeships/me/settings', { acceptsApprentices: accepts, apprenticePeriods: periods })
    settings.reload()
    setSaving(false)
  }

  const togglePeriod = (m: number) => {
    setPeriods((p) => (p.includes(m) ? p.filter((x) => x !== m) : [...p, m]))
  }

  const createPlan = async () => {
    if (!planAmount) return
    await api.post('/apprenticeships/me/payment-plans', { totalAmount: Number(planAmount), installments: Number(planInstallments) || 1 })
    setPlanAmount('')
    setShowPlanForm(false)
    settings.reload()
  }

  const [selectedPlan, setSelectedPlan] = useState<Record<string, string>>({})
  const decide = async (id: string, status: 'ACCEPTED' | 'REJECTED') => {
    await api.patch(`/apprenticeships/requests/${id}/status`, { status, paymentPlanId: selectedPlan[id] })
    requests.reload()
  }

  return (
    <div>
      <PageHeader title="Apprentices" description="Manage whether you accept apprentices and review requests." />

      <div className="grid-2" style={{ marginTop: 16 }}>
        <Panel title="Accepting apprentices">
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <input type="checkbox" checked={accepts} onChange={(e) => setAccepts(e.target.checked)} />
            <span>Show me as accepting apprentices on the platform</span>
          </label>
          <p className="field-hint">Periods you offer:</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            {PERIODS.map((m) => (
              <button key={m} className={`filter-chip ${periods.includes(m) ? 'active' : ''}`} onClick={() => togglePeriod(m)}>
                {m} months
              </button>
            ))}
          </div>
          <button className="btn btn-primary btn-sm" disabled={saving} onClick={saveSettings}>
            {saving ? 'Saving…' : 'Save settings'}
          </button>
        </Panel>

        <Panel title="Payment plans" actions={<button className="btn btn-ghost btn-sm" onClick={() => setShowPlanForm((v) => !v)}><Plus /> New</button>}>
          {showPlanForm && (
            <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
              <input className="input" placeholder="Total amount" value={planAmount} onChange={(e) => setPlanAmount(e.target.value)} />
              <input className="input" placeholder="Installments" value={planInstallments} onChange={(e) => setPlanInstallments(e.target.value)} style={{ width: 120 }} />
              <button className="btn btn-primary btn-sm" onClick={createPlan}>Create</button>
            </div>
          )}
          {(settings.data?.paymentPlans || []).length === 0 ? (
            <p className="muted">No payment plans yet.</p>
          ) : (
            <div className="list-rows">
              {settings.data.paymentPlans.map((p: any) => (
                <div className="list-row" key={p.id}>
                  <span className="grow"><b>{naira(p.totalAmount)}</b><small>{p.installments} installment(s) · {p.schedule}</small></span>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>

      <Panel title="Incoming requests" style={{ marginTop: 16 }}>
        {!requests.data?.length ? (
          <EmptyState icon={GraduationCap} title="No requests yet" body="Requests from apprentices appear here." />
        ) : (
          <div className="list-rows">
            {requests.data.map((r: any) => (
              <div className="list-row" key={r.id}>
                <span className="grow">
                  <b>{r.apprentice?.fullName}</b>
                  <small>{r.requestedPeriodMonths} months · {r.message || 'No message'}</small>
                </span>
                {r.status === 'PENDING' ? (
                  <span style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                    <select className="input" style={{ width: 180 }} value={selectedPlan[r.id] || ''} onChange={(e) => setSelectedPlan({ ...selectedPlan, [r.id]: e.target.value })}>
                      <option value="">No payment plan</option>
                      {(settings.data?.paymentPlans || []).map((p: any) => (
                        <option key={p.id} value={p.id}>{naira(p.totalAmount)} · {p.installments}x</option>
                      ))}
                    </select>
                    <button className="btn btn-primary btn-sm" onClick={() => decide(r.id, 'ACCEPTED')}><Check /> Accept</button>
                    <button className="btn btn-outline btn-sm" onClick={() => decide(r.id, 'REJECTED')}><X /> Decline</button>
                  </span>
                ) : (
                  <span className="muted">{r.status}</span>
                )}
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  )
}
