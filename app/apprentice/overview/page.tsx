'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import api from '@/lib/api'
import { useApi } from '@/lib/hooks'
import { PageHeader, Panel, EmptyState } from '@/components/app-ui'
import { GraduationCap, FileText, MessageCircle, Send } from 'lucide-react'

export default function ApprenticeOverview() {
  const contracts = useApi<any[]>('/apprenticeships/mine')
  const c = (contracts.data || [])[0]
  const progress = useApi<any[]>(c ? `/apprenticeships/${c.id}/progress` : null)
  const [note, setNote] = useState('')
  const [sending, setSending] = useState(false)
  const [rating, setRating] = useState('5')
  const [comment, setComment] = useState('')
  const [reviewing, setReviewing] = useState(false)
  const [reviewMsg, setReviewMsg] = useState('')

  useEffect(() => { if (c) progress.reload() }, [c?.id])

  const addNote = async () => {
    if (!note.trim() || !c) return
    setSending(true)
    await api.post(`/apprenticeships/${c.id}/progress`, { note })
    setNote('')
    progress.reload()
    setSending(false)
  }

  return (
    <div>
      <PageHeader title="My apprenticeship" description="Track your apprenticeship, progress and invoices." />
      {!contracts.loading && !c ? (
        <Panel title="Find a mentor">
          <EmptyState icon={GraduationCap} title="No apprenticeship yet" body="Browse professionals who are accepting apprentices and send a request." action={<Link className="btn btn-primary btn-sm" href="/apprentice/professionals">Browse professionals</Link>} />
        </Panel>
      ) : c ? (
        <>
          <div className="grid-2" style={{ marginTop: 16 }}>
            <Panel title="Your apprenticeship">
              <p><b>Artisan:</b> {c.artisan?.fullName}</p>
              <p><b>Period:</b> {c.periodMonths} months</p>
              <p><b>Status:</b> {c.status}</p>
              <p><b>Start:</b> {new Date(c.startDate).toLocaleDateString()}</p>
              <p><b>End:</b> {new Date(c.endDate).toLocaleDateString()}</p>
              {c.status === 'COMPLETED' && (
                <>
                  <Link className="btn btn-primary btn-sm" href={`/apprentice/certificate?id=${c.id}`}>View certificate</Link>
                  <div style={{ marginTop: 12 }}>
                    <p className="field-hint">Leave a review for your artisan:</p>
                    <select className="input" value={rating} onChange={(e) => setRating(e.target.value)} style={{ width: 80, marginBottom: 6 }}>
                      {['5','4','3','2','1'].map((v) => <option key={v} value={v}>{v} stars</option>)}
                    </select>
                    <textarea className="input textarea" placeholder="How did it go?" value={comment} onChange={(e) => setComment(e.target.value)} />
                    <button className="btn btn-outline btn-sm" style={{ marginTop: 6 }} disabled={reviewing} onClick={async () => {
                      setReviewing(true)
                      try { await api.post('/reviews', { apprenticeshipId: c.id, rating: Number(rating), comment })
                        setReviewMsg('Thanks — your review is live') } catch (e: any) { setReviewMsg(e?.message || 'Could not submit') }
                      setReviewing(false)
                    }}>{reviewing ? 'Submitting…' : 'Submit review'}</button>
                    {reviewMsg && <p className="muted" style={{ marginTop: 4 }}>{reviewMsg}</p>}
                  </div>
                </>
              )}
              <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                <Link className="btn btn-outline btn-sm" href="/apprentice/invoices"><FileText /> Invoices</Link>
                <Link className="btn btn-outline btn-sm" href="/apprentice/messages"><MessageCircle /> Messages</Link>
              </div>
            </Panel>
            <Panel title="Progress log">
              <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                <input className="input" placeholder="Add a progress note" value={note} onChange={(e) => setNote(e.target.value)} />
                <button className="btn btn-primary btn-sm" disabled={sending || !note.trim()} onClick={addNote}><Send /></button>
              </div>
              {!progress.data?.length ? (
                <p className="muted">No progress notes yet.</p>
              ) : (
                <div className="list-rows">
                  {progress.data.map((p: any) => (
                    <div className="list-row" key={p.id}>
                      <span className="grow"><b>{p.author?.fullName}</b><small>{new Date(p.createdAt).toLocaleDateString()} · {p.note}</small></span>
                    </div>
                  ))}
                </div>
              )}
            </Panel>
          </div>
        </>
      ) : (
        <p className="muted">Loading…</p>
      )}
    </div>
  )
}
