'use client'

import { ReactNode, useState } from 'react'
import Link from 'next/link'
import { Bookmark, BookmarkCheck, Clock, MapPin, Send, Sparkles, Star, Tag, Users } from 'lucide-react'
import api from '@/lib/api'
import { ago, budget, labelize, naira, place } from '@/lib/format'
import { useApi } from '@/lib/hooks'
import { useAppDispatch } from '@/lib/redux/store'
import { userUpdated } from '@/lib/redux/auth.slice'
import { toSessionUser } from '@/lib/auth/session'
import { Avatar, PersonCell, StatusPill, ask, toast } from './app-ui'

/* ------------------------------------------------------------- lookups */

export type Category = { id: string; name: string; slug: string; type: string; isFeatured: boolean; parentId?: string | null; icon?: string; description?: string }
export type Skill = { id: string; name: string; categoryId?: string; category?: Category }

export function useCategories() {
  const { data } = useApi<Category[]>('/categories')
  return data || []
}

export function useSkills(categoryId?: string) {
  const { data } = useApi<Skill[]>('/categories/skills', categoryId ? { categoryId } : undefined)
  return data || []
}

/** The signed-in user with relations, kept in step with the redux session. */
export function useMe() {
  const dispatch = useAppDispatch()
  const me = useApi<any>('/auth/me')
  const reload = async () => {
    try {
      const fresh = await api.get('/auth/me')
      me.setData(fresh)
      dispatch(userUpdated(toSessionUser(fresh)))
    } catch { /* keep the old copy */ }
  }
  return { ...me, reload }
}

/* --------------------------------------------------------------- cells */

export function JobCell({ job, sub }: { job: any; sub?: ReactNode }) {
  if (!job) return <span className="muted">—</span>
  return (
    <span className="cell-title">
      <b>{job.title}</b>
      <small>{sub ?? [job.reference, job.category?.name].filter(Boolean).join(' · ')}</small>
    </span>
  )
}

export function UserCell({ user, sub }: { user: any; sub?: ReactNode }) {
  if (!user) return <span className="muted">—</span>
  return <PersonCell name={user.fullName} src={user.avatarUrl} sub={sub ?? user.email ?? user.phone} />
}

const TX_IN = new Set(['DEPOSIT', 'ESCROW_RELEASE', 'REFUND'])
/** Money in shows green for the person who received it. */
export function TxAmount({ tx, perspective = 'user' }: { tx: any; perspective?: 'user' | 'platform' }) {
  const incoming = perspective === 'platform' ? ['COMMISSION', 'SUBSCRIPTION', 'FEATURED_LISTING'].includes(tx.type) : TX_IN.has(tx.type)
  return <span className={`amount ${incoming ? 'in' : ''}`}>{incoming ? '+' : '−'}{naira(tx.amount)}</span>
}

export function txLabel(type: string) {
  return (
    {
      DEPOSIT: 'Wallet top-up',
      WITHDRAWAL: 'Withdrawal',
      ESCROW_DEPOSIT: 'Escrow funded',
      ESCROW_RELEASE: 'Escrow released',
      COMMISSION: 'Platform fee',
      SUBSCRIPTION: 'Subscription',
      FEATURED_LISTING: 'Job promotion',
      REFUND: 'Refund',
    } as Record<string, string>
  )[type] || labelize(type)
}

/* ----------------------------------------------------------- job cards */

/** Applies to a job after asking for a short pitch and a price. */
export async function applyToJob(job: any) {
  const out = await ask({
    title: `Apply: ${job.title}`,
    body: <p>Budget {budget(job)}. Tell the client why you are a good fit.</p>,
    confirmLabel: 'Send application',
    icon: Send,
    fields: [
      { name: 'coverLetter', label: 'Your message', type: 'textarea', required: true, placeholder: 'Introduce yourself, your experience and when you can start…' },
      { name: 'proposedAmount', label: 'Your price (₦)', type: 'number', min: 0, defaultValue: job.maxBudget || job.minBudget || '' },
    ],
    onSubmit: (v) => api.post('/applications', { jobId: job.id, coverLetter: v.coverLetter, proposedAmount: v.proposedAmount || undefined }),
  })
  if (out) toast.success('Application sent. We’ll let you know when the client replies.')
  return !!out
}

export function JobCard({
  job,
  saved,
  onSavedChange,
  score,
  reasons,
  applied,
  onApplied,
  footer,
}: {
  job: any
  saved?: boolean
  onSavedChange?: (saved: boolean) => void
  score?: number
  reasons?: string[]
  applied?: boolean
  onApplied?: () => void
  footer?: ReactNode
}) {
  const [busy, setBusy] = useState(false)
  const toggleSave = async () => {
    setBusy(true)
    try {
      if (saved) await api.delete(`/users/me/saved-jobs/${job.id}`)
      else await api.post(`/users/me/saved-jobs/${job.id}`)
      onSavedChange?.(!saved)
      toast.success(saved ? 'Removed from saved jobs' : 'Saved for later')
    } catch (err) {
      toast.error(err)
    } finally {
      setBusy(false)
    }
  }
  const external = !!job.externalUrl
  return (
    <article className="job-card">
      <div className="job-card-top">
        <div style={{ display: 'grid', gap: 6, minWidth: 0 }}>
          <div className="chip-row">
            {job.category?.name && <span className="chip"><Tag size={12} />{job.category.name}</span>}
            {(job.isUrgent || job.visibility === 'URGENT') && <span className="chip" style={{ color: 'var(--danger)' }}>Urgent</span>}
            {(job.isFeatured || job.visibility === 'FEATURED') && <span className="chip chip-accent"><Star size={12} />Featured</span>}
            {external && <span className="chip">{labelize(job.externalSource)}</span>}
            {score !== undefined && <span className="match-score"><Sparkles size={12} />{score} match</span>}
          </div>
          <h3>{job.title}</h3>
        </div>
        {onSavedChange && (
          <button className="icon-toggle" aria-pressed={!!saved} aria-label={saved ? 'Unsave job' : 'Save job'} onClick={toggleSave} disabled={busy}>
            {saved ? <BookmarkCheck /> : <Bookmark />}
          </button>
        )}
      </div>
      <p>{job.description}</p>
      <div className="job-meta">
        <span><MapPin />{place(job)}</span>
        <span><Clock />{ago(job.publishedAt || job.createdAt)}</span>
        {job.applicationCount !== undefined && <span><Users />{job.applicationCount} applied</span>}
      </div>
      {reasons && reasons.length > 0 && <div className="chip-row">{reasons.map((r) => <span key={r} className="chip chip-accent">{r}</span>)}</div>}
      <div className="job-card-foot">
        <span className="job-price">{budget(job)}</span>
        {footer ?? (external ? (
          <a className="btn btn-outline btn-sm" href={job.externalUrl} target="_blank" rel="noreferrer">View on {labelize(job.externalSource)}</a>
        ) : applied ? (
          <StatusPill value="SUBMITTED" label="Applied" />
        ) : (
          <button className="btn btn-primary btn-sm" onClick={async () => { if (await applyToJob(job)) onApplied?.() }}>Apply now</button>
        ))}
      </div>
    </article>
  )
}

export function WorkerCard({ worker, score, reasons, actions }: { worker: any; score?: number; reasons?: string[]; actions?: ReactNode }) {
  const p = worker.workerProfile || {}
  return (
    <article className="job-card">
      <div className="job-card-top">
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', minWidth: 0 }}>
          <Avatar name={worker.fullName} src={worker.avatarUrl} size={48} />
          <div style={{ minWidth: 0 }}>
            <h3 style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{worker.fullName}</h3>
            <small className="muted">{p.headline || 'Skilled professional'}</small>
          </div>
        </div>
        {score !== undefined && <span className="match-score"><Sparkles size={12} />{score}</span>}
      </div>
      {p.bio && <p>{p.bio}</p>}
      <div className="job-meta">
        <span><MapPin />{place(worker)}</span>
        <span><Star />{Number(p.averageRating || 0).toFixed(1)} ({p.reviewCount || 0})</span>
        <span>{p.completedJobs || 0} jobs done</span>
        {p.isAvailable ? <StatusPill value="ACTIVE" label="Available" /> : <StatusPill value="neutral" label="Busy" />}
      </div>
      {reasons && reasons.length > 0 && <div className="chip-row">{reasons.map((r) => <span key={r} className="chip chip-accent">{r}</span>)}</div>}
      {(p.skills?.length ?? 0) > 0 && (
        <div className="chip-row">{p.skills.slice(0, 5).map((s: any) => <span key={s.id} className="chip">{s.skill?.name}</span>)}</div>
      )}
      <div className="job-card-foot">
        <span className="job-price">{p.hourlyRate ? `${naira(p.hourlyRate)}/hr` : 'Rate on request'}</span>
        {actions}
      </div>
    </article>
  )
}

/** Starts (or reopens) a chat and goes to the messages page for this area. */
export async function startChat(opts: { workerId: string; clientId?: string; jobId?: string; base: string; message?: string }) {
  try {
    const thread: any = await api.post('/messages/threads', {
      workerId: opts.workerId,
      clientId: opts.clientId,
      jobId: opts.jobId,
      initialMessage: opts.message,
    })
    window.location.href = `${opts.base}/messages?thread=${thread.id}`
  } catch (err) {
    toast.error(err)
  }
}
