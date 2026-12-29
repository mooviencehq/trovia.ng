'use client'

import { useState } from 'react'
import { GraduationCap, Loader2, Search, Users } from 'lucide-react'
import api, { errorMessage } from '@/lib/api'
import { itemsOf, useApi, useDebounced } from '@/lib/hooks'
import { EmptyState, ErrorState, Loading, PageHeader, toast } from '@/components/app-ui'
import { WorkerCard, useCategories } from '@/components/domain'
import { Modal } from '@/components/modal'

const PERIODS = [3, 6, 12, 24]

/** Professionals who accept apprentices. Apprentices browse them and send a request from here. */
export default function ApprenticeProfessionals() {
  const categories = useCategories()
  const states = useApi<any[]>('/locations/states')
  const requests = useApi<any[]>('/apprenticeships/requests/mine')
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [stateId, setStateId] = useState('')
  const [page, setPage] = useState(1)
  const q = useDebounced(search, 350)
  const { data, loading, error, reload } = useApi<any>('/users/workers', {
    acceptingApprentices: 'true',
    search: q,
    categoryId: categoryId || undefined,
    stateId: stateId || undefined,
    sort: 'rating',
    page,
    limit: 12,
  })

  const [target, setTarget] = useState<any | null>(null)
  const [period, setPeriod] = useState('')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)

  const requestFor = (workerId: string) =>
    (requests.data || []).find((r) => r.artisanId === workerId && (r.status === 'PENDING' || r.status === 'ACCEPTED'))

  const openRequest = (worker: any) => {
    const offered: number[] = worker.workerProfile?.apprenticePeriods || []
    setTarget(worker)
    setPeriod(String(offered[0] ?? PERIODS[0]))
    setMessage('')
  }

  const submit = async () => {
    if (!target || !period) return
    setSending(true)
    try {
      await api.post('/apprenticeships/requests', {
        artisanId: target.id,
        requestedPeriodMonths: Number(period),
        message: message.trim() || undefined,
      })
      toast.success('Apprenticeship request sent')
      setTarget(null)
      requests.reload()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setSending(false)
    }
  }

  const offered: number[] = target?.workerProfile?.apprenticePeriods?.length ? target.workerProfile.apprenticePeriods : PERIODS

  return (
    <div>
      <PageHeader
        title="Browse professionals"
        description="Professionals who are open to taking apprentices. Pick one and send a request."
      />
      <div className="toolbar">
        <label className="search-field">
          <Search />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} placeholder="Name, trade or skill" />
        </label>
        <select className="input" value={categoryId} onChange={(e) => { setCategoryId(e.target.value); setPage(1) }}>
          <option value="">All trades</option>
          {categories.filter((c) => !c.parentId).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="input" value={stateId} onChange={(e) => { setStateId(e.target.value); setPage(1) }}>
          <option value="">All states</option>
          {(states.data || []).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      {error ? (
        <article className="panel"><ErrorState message={error} onRetry={reload} /></article>
      ) : loading && !data ? (
        <Loading rows={6} />
      ) : itemsOf(data).length === 0 ? (
        <article className="panel">
          <EmptyState icon={Users} title="No professionals found" body="No one is open to apprentices here yet. Try another trade or state." />
        </article>
      ) : (
        <div className="card-grid">
          {itemsOf(data).map((w: any) => {
            const existing = requestFor(w.id)
            const periods: number[] = w.workerProfile?.apprenticePeriods || []
            return (
              <WorkerCard
                key={w.id}
                worker={w}
                reasons={periods.length ? [`Offers ${periods.map((m) => `${m} months`).join(', ')}`] : undefined}
                actions={existing ? (
                  <span className="chip chip-accent">
                    {existing.status === 'ACCEPTED' ? 'Apprenticeship active' : 'Request pending'}
                  </span>
                ) : (
                  <button className="btn btn-primary btn-sm" onClick={() => openRequest(w)}>
                    <GraduationCap /> Request apprenticeship
                  </button>
                )}
              />
            )
          })}
        </div>
      )}

      {(data?.meta?.totalPages ?? 1) > 1 && (
        <div className="form-actions" style={{ justifyContent: 'center', marginTop: 16 }}>
          <button className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span className="muted" style={{ alignSelf: 'center', fontSize: 13 }}>Page {page} of {data.meta.totalPages}</span>
          <button className="btn btn-outline btn-sm" disabled={page >= data.meta.totalPages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}

      <Modal open={Boolean(target)} onClose={() => { if (!sending) setTarget(null) }} title="Request apprenticeship">
        <p className="muted" style={{ marginTop: 0 }}>
          Send a request to <b>{target?.fullName}</b>. They will accept or decline it.
        </p>
        <label className="modal-label" htmlFor="apprentice-period">How long do you want to train?</label>
        <select id="apprentice-period" className="input" value={period} onChange={(e) => setPeriod(e.target.value)}>
          {offered.map((m) => <option key={m} value={m}>{m} months</option>)}
        </select>
        <label className="modal-label" htmlFor="apprentice-message">Message (optional)</label>
        <textarea
          id="apprentice-message"
          className="input textarea"
          placeholder="Tell them why you want to learn this trade."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <div className="modal-actions">
          <button className="btn btn-outline" onClick={() => setTarget(null)} disabled={sending}>Cancel</button>
          <button className="btn btn-primary" onClick={submit} disabled={sending || !period}>
            {sending ? <><Loader2 className="spin" /> Sending…</> : 'Send request'}
          </button>
        </div>
      </Modal>
    </div>
  )
}
