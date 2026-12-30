'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import {
  Archive, Ban, Bookmark, BookmarkCheck, Camera, CheckCircle2, ClipboardList, Edit3, Loader2, MessageCircle, Rocket,
  Save, Search, Send, ShieldCheck, Sparkles, Star, ThumbsDown, Trash2, Undo2, UserCheck, Users, Wallet,
} from 'lucide-react'
import api from '@/lib/api'
import { itemsOf, useApi, useDebounced } from '@/lib/hooks'
import { ago, budget, date, labelize, naira, place } from '@/lib/format'
import { ResourcePage, RowAction } from './resource-page'
import { DetailList, EmptyState, ErrorState, Loading, PageHeader, Panel, PersonCell, Stars, StatusPill, act, ask, toast } from './app-ui'
import { JobCell, UserCell, WorkerCard, startChat, useCategories, useMe } from './domain'
import { JobProgressModal } from './job-progress'
import { useAuthHydrated } from '@/lib/redux/store'
import { getAccessToken } from '@/lib/auth/session'
import { ProfileForm, VerificationCenter } from './account'
import { Modal } from './modal'

const cb = (next: string) => `${window.location.origin}/payments/callback?next=${encodeURIComponent(next)}`

/** Escrow position for one job, loaded on demand inside a details view. */
function EscrowLine({ jobId }: { jobId: string }) {
  const { data } = useApi<any>(`/payments/escrow/${jobId}`)
  if (!data) return <span className="muted">…</span>
  return <span>{naira(data.held)} held{data.released ? ` · ${naira(data.released)} paid out` : ''}{data.refunded ? ` · ${naira(data.refunded)} refunded` : ''}</span>
}

export async function fundEscrow(job: any, next = '/client/my-jobs') {
  const wallet: any = await api.get('/payments/wallet').catch(() => null)
  const plans: any = await api.get('/payments/plans').catch(() => ({}))
  const cardEnabled = plans?.cardPaymentsEnabled !== false
  const suggested = job.hired?.[0]?.proposedAmount || job.maxBudget || job.minBudget || ''
  return ask({
    title: 'Fund escrow',
    icon: ShieldCheck,
    body: <p>The money is held safely by Trovia and only paid to your pro when you confirm the job is done. If it isn’t, you can get it back.</p>,
    confirmLabel: 'Fund escrow',
    fields: [
      { name: 'amount', label: 'Amount (₦)', type: 'number', required: true, min: 1, defaultValue: suggested },
      { name: 'source', label: 'Pay with', type: 'select', required: true, defaultValue: (wallet?.availableBalance || 0) >= Number(suggested || 0) && suggested ? 'wallet' : (cardEnabled ? 'card' : 'wallet'), options: cardEnabled ? [
        { value: 'card', label: 'Card, transfer or USSD (Paystack)' },
        { value: 'wallet', label: `Wallet (${naira(wallet?.availableBalance || 0)} available)` },
      ] : [
        { value: 'wallet', label: `Wallet (${naira(wallet?.availableBalance || 0)} available)` },
      ] },
    ],
    onSubmit: async (v) => {
      const res: any = await api.post('/payments/escrow/deposit', { jobId: job.id, amount: Math.round(v.amount), source: v.source, callbackUrl: cb(next) })
      if (res?.authorizationUrl) {
        window.location.href = res.authorizationUrl
        await new Promise(() => {})
      }
    },
  })
}

/** Agree the price split with the hired pro: materials + workmanship (+ optional Trovia agent). */
export async function agreeJobPrice(job: any) {
  const plans: any = await api.get('/payments/plans').catch(() => ({}))
  const agentFee = Number(plans?.agentFee) || 0
  const labour = job.workmanshipCost || job.hired?.[0]?.proposedAmount || job.maxBudget || job.minBudget || ''
  return ask({
    title: `Agree price for “${job.title}”`,
    icon: Wallet,
    body: <p>Enter the agreed costs. The materials cost is paid to your pro when you fund the job. The workmanship cost stays in escrow until you inspect and approve the work.</p>,
    confirmLabel: 'Save price split',
    fields: [
      { name: 'materialsCost', label: 'Materials (₦)', type: 'number', required: true, min: 0, defaultValue: job.materialsCost ?? '' },
      { name: 'workmanshipCost', label: 'Workmanship (₦)', type: 'number', required: true, min: 0, defaultValue: labour },
      { name: 'agentMonitoring', label: agentFee ? `Add a Trovia agent to monitor this job (+${naira(agentFee)})` : 'Add a Trovia agent to monitor this job', type: 'checkbox', defaultValue: !!job.agentMonitoring },
    ],
    onSubmit: async (v) => {
      await api.post(`/jobs/${job.id}/agreement`, {
        materialsCost: Math.round(Number(v.materialsCost) || 0),
        workmanshipCost: Math.round(Number(v.workmanshipCost) || 0),
        agentMonitoring: !!v.agentMonitoring,
      })
    },
  })
}

/** Fund a job using the agreed materials + workmanship split. */
export async function fundJobSplit(job: any, next = '/client/my-jobs') {
  const wallet: any = await api.get('/payments/wallet').catch(() => null)
  const plans: any = await api.get('/payments/plans').catch(() => ({}))
  const cardEnabled = plans?.cardPaymentsEnabled !== false
  const materials = Number(job.materialsCost) || 0
  const workmanship = Number(job.workmanshipCost) || 0
  const agentFee = job.agentMonitoring ? Number(job.agentFee || plans?.agentFee) || 0 : 0
  const total = materials + workmanship + agentFee
  const balance = wallet?.availableBalance || 0
  const rows: [string, string][] = [
    ['Materials (paid to your pro now)', naira(materials)],
    ['Workmanship (held in escrow)', naira(workmanship)],
  ]
  if (agentFee) rows.push(['Trovia agent monitoring', naira(agentFee)])
  rows.push(['Total to pay', naira(total)])
  return ask({
    title: `Fund “${job.title}”`,
    icon: ShieldCheck,
    body: (
      <div className="stack" style={{ gap: 8 }}>
        <p>Materials go to your pro now. Workmanship stays safely in escrow until you inspect the work and approve it.</p>
        <DetailList rows={rows} />
      </div>
    ),
    confirmLabel: `Pay ${naira(total)}`,
    fields: [{
      name: 'source', label: 'Pay with', type: 'select', required: true,
      defaultValue: balance >= total && total > 0 ? 'wallet' : (cardEnabled ? 'card' : 'wallet'),
      options: cardEnabled ? [
        { value: 'card', label: 'Card, bank transfer or USSD' },
        { value: 'wallet', label: `Wallet (${naira(balance)} available)` },
      ] : [
        { value: 'wallet', label: `Wallet (${naira(balance)} available)` },
      ],
    }],
    onSubmit: async (v) => {
      const res: any = await api.post('/payments/escrow/fund-job', { jobId: job.id, source: v.source, callbackUrl: cb(next) })
      if (res?.authorizationUrl) {
        window.location.href = res.authorizationUrl
        await new Promise(() => {})
      }
    },
  })
}

export async function promoteJob(job: any) {
  const plans: any = await api.get('/payments/plans').catch(() => ({}))
  const cardEnabled = plans?.cardPaymentsEnabled !== false
  const prices = plans.promotionPrices || {}
  return ask({
    title: `Promote “${job.title}”`,
    icon: Rocket,
    body: <p>Promoted jobs appear first in search and are pushed to more pros for {plans.promotionDays || 7} days.</p>,
    confirmLabel: 'Pay & promote',
    fields: [
      { name: 'visibility', label: 'Promotion', type: 'select', required: true, defaultValue: 'FEATURED', options: ['FEATURED', 'URGENT', 'SPONSORED'].map((v) => ({ value: v, label: `${labelize(v)} — ${naira(prices[v])}` })) },
      { name: 'source', label: 'Pay with', type: 'select', required: true, defaultValue: cardEnabled ? 'card' : 'wallet', options: cardEnabled ? [{ value: 'card', label: 'Card, transfer or USSD' }, { value: 'wallet', label: 'Wallet balance' }] : [{ value: 'wallet', label: 'Wallet balance' }] },
    ],
    onSubmit: async (v) => {
      const res: any = await api.post(`/payments/jobs/${job.id}/feature`, { visibility: v.visibility, source: v.source, callbackUrl: cb('/client/jobs/featured') })
      if (res?.authorizationUrl) {
        window.location.href = res.authorizationUrl
        await new Promise(() => {})
      }
    },
  })
}

async function reviewWorker(job: any, worker: any) {
  return ask({
    title: `Review ${worker?.fullName || 'your pro'}`,
    icon: Star,
    confirmLabel: 'Post review',
    fields: [
      { name: 'rating', label: 'Rating', type: 'select', required: true, defaultValue: '5', options: ['5', '4', '3', '2', '1'].map((v) => ({ value: v, label: `${v} star${v === '1' ? '' : 's'}` })) },
      { name: 'comment', label: 'How did it go?', type: 'textarea', placeholder: 'Quality, timeliness, communication…' },
    ],
    onSubmit: (v) => api.post('/reviews', { jobId: job.id, revieweeId: worker?.id, rating: Number(v.rating), comment: v.comment || undefined }),
  })
}

/* ------------------------------------------------------------------- jobs */

const JOB_VIEWS: Record<string, { title: string; description: string; params: Record<string, unknown> }> = {
  all: { title: 'My jobs', description: 'Every job you’ve posted, from draft to done.', params: {} },
  active: { title: 'Open jobs', description: 'Live jobs accepting applications.', params: { status: 'OPEN' } },
  drafts: { title: 'Drafts', description: 'Jobs you started but haven’t published.', params: { status: 'DRAFT' } },
  'in-progress': { title: 'In progress', description: 'Jobs with a hired pro. Mark them complete to release payment.', params: { status: 'IN_PROGRESS' } },
  completed: { title: 'Completed', description: 'Finished jobs. Leave a review for your pro.', params: { status: 'COMPLETED' } },
  cancelled: { title: 'Cancelled', description: 'Jobs you closed before completion.', params: { status: 'CANCELLED' } },
  featured: { title: 'Promoted jobs', description: 'Jobs with a paid Featured, Urgent or Sponsored boost.', params: { featured: 'true' } },
}

export function ClientJobs({ view }: { view: keyof typeof JOB_VIEWS }) {
  const cfg = JOB_VIEWS[view]
  const [candidatesFor, setCandidatesFor] = useState<any>(null)
  const [progressFor, setProgressFor] = useState<any>(null)
  const actions: RowAction<any>[] = [
    { label: 'Applicants', icon: Users, variant: 'outline', hidden: (j) => !['OPEN', 'IN_PROGRESS', 'PENDING_REVIEW'].includes(j.status), href: (j) => `/client/applications?jobId=${j.id}` },
    { label: 'Suggested pros', icon: Sparkles, variant: 'outline', hidden: (j) => j.status !== 'OPEN', quiet: true, run: async (j) => setCandidatesFor(j) },
    { label: 'Edit', icon: Edit3, variant: 'outline', hidden: (j) => !['DRAFT', 'OPEN', 'PENDING_REVIEW'].includes(j.status), href: (j) => `/client/post-job?edit=${j.id}` },
    { label: 'Publish', icon: Send, hidden: (j) => j.status !== 'DRAFT' && j.status !== 'CANCELLED', run: (j) => api.post(`/jobs/${j.id}/publish`), success: 'Published' },
    { label: 'Agree price split', icon: Wallet, variant: 'outline', hidden: (j) => j.status !== 'IN_PROGRESS' || !j.hired?.length, quiet: true,
      run: async (j) => { if (await agreeJobPrice(j)) toast.success('Price split saved') } },
    { label: 'Fund materials & workmanship', icon: ShieldCheck, hidden: (j) => j.status !== 'IN_PROGRESS' || !j.agreedAt, quiet: true,
      run: async (j) => { if (await fundJobSplit(j)) toast.success('Job funded') } },
    { label: 'Fund escrow', icon: ShieldCheck, hidden: (j) => j.status !== 'IN_PROGRESS' || j.agreedAt, quiet: true,
      run: async (j) => { if (await fundEscrow(j)) toast.success('Escrow funded') } },
    { label: 'View progress', icon: Camera, variant: 'outline', hidden: (j) => !j.hired?.length, quiet: true,
      run: async (j) => { setProgressFor(j) } },
    { label: 'Mark complete', icon: CheckCircle2, hidden: (j) => j.status !== 'IN_PROGRESS',
      confirm: { title: 'Approve the work and complete this job?', body: 'Workmanship held in escrow is released to your pro now. Only confirm when you’re happy with the work.', confirmLabel: 'Complete & pay', icon: CheckCircle2 },
      run: (j) => api.post(`/jobs/${j.id}/complete`), success: 'Job completed and your pro has been paid' },
    { label: 'Message pro', icon: MessageCircle, variant: 'outline', hidden: (j) => !j.hired?.length, quiet: true,
      run: async (j) => { await startChat({ workerId: j.hired[0].workerId, jobId: j.id, base: '/client' }) } },
    { label: 'Review pro', icon: Star, hidden: (j) => j.status !== 'COMPLETED' || !j.hired?.length, quiet: true,
      run: async (j) => { if (await reviewWorker(j, j.hired[0].worker)) toast.success('Thanks — your review is live') } },
    { label: 'Promote', icon: Rocket, variant: 'outline', hidden: (j) => j.status !== 'OPEN', quiet: true, run: async (j) => { if (await promoteJob(j)) toast.success('Your job is promoted') } },
    { label: 'Refund escrow', icon: Undo2, variant: 'outline', hidden: (j) => j.status !== 'IN_PROGRESS',
      confirm: { title: 'Refund the escrow?', body: 'Everything still held for this job goes back to your wallet. Your pro will be told.', confirmLabel: 'Refund', danger: true },
      run: (j) => api.post('/payments/escrow/refund', { jobId: j.id }), success: 'Refunded to your wallet' },
    { label: 'Cancel job', icon: Ban, variant: 'danger', hidden: (j) => !['OPEN', 'PENDING_REVIEW', 'IN_PROGRESS', 'DRAFT'].includes(j.status),
      confirm: { title: 'Cancel this job?', body: 'It stops taking applications and applicants are told. You can publish it again later.', confirmLabel: 'Cancel job', danger: true },
      run: (j) => api.patch(`/jobs/${j.id}/status`, { status: 'CANCELLED' }), success: 'Job cancelled' },
    { label: 'Archive', icon: Archive, variant: 'outline', hidden: (j) => !['COMPLETED', 'CANCELLED'].includes(j.status), run: (j) => api.patch(`/jobs/${j.id}/status`, { status: 'ARCHIVED' }), success: 'Archived' },
    { label: 'Delete', icon: Trash2, variant: 'danger', hidden: (j) => j.status !== 'DRAFT' || j.applicationCount > 0,
      confirm: { title: 'Delete this draft?', body: 'This can’t be undone.', confirmLabel: 'Delete', danger: true },
      run: (j) => api.delete(`/jobs/${j.id}`), success: 'Draft deleted' },
  ]
  return (
    <>
      <ResourcePage
        title={cfg.title}
        description={cfg.description}
        endpoint="/jobs/mine"
        params={cfg.params}
        filters={view === 'all' ? [
          { label: 'All', params: {} },
          { label: 'Open', params: { status: 'OPEN' } },
          { label: 'In progress', params: { status: 'IN_PROGRESS' } },
          { label: 'Pending approval', params: { status: 'PENDING_REVIEW' } },
          { label: 'Drafts', params: { status: 'DRAFT' } },
          { label: 'Completed', params: { status: 'COMPLETED' } },
          { label: 'Cancelled', params: { status: 'CANCELLED' } },
        ] : undefined}
        primaryAction={{ label: 'Post a job', href: '/client/post-job' }}
        emptyIcon={ClipboardList}
        emptyTitle={view === 'drafts' ? 'No drafts' : 'No jobs here yet'}
        emptyBody={<>Post a job and local pros will start applying. <Link className="link-btn" href="/client/post-job">Post a job</Link></>}
        columns={[
          { label: 'Job', primary: true, render: (j: any) => <JobCell job={j} /> },
          { label: 'Status', render: (j: any) => <span className="chip-row"><StatusPill value={j.status} />{(j.isFeatured || j.isUrgent || j.isSponsored) && <StatusPill value="featured" label={labelize(j.visibility)} />}</span> },
          { label: 'Applicants', render: (j: any) => j.applicationCount ?? 0 },
          { label: 'Hired', render: (j: any) => j.hired?.length ? <PersonCell name={j.hired[0].worker?.fullName} src={j.hired[0].worker?.avatarUrl} sub={j.hired.length > 1 ? `+${j.hired.length - 1} more` : undefined} /> : <span className="muted">—</span> },
          { label: 'Price split', desktopOnly: true, render: (j: any) => j.agreedAt ? <span><b>{naira(j.materialsCost || 0)}</b> materials · <b>{naira(j.workmanshipCost || 0)}</b> work{j.agentMonitoring ? <small className="muted"> · agent</small> : null}</span> : <span className="muted">Not agreed</span> },
          { label: 'Budget', render: (j: any) => budget(j) },
          { label: 'Posted', desktopOnly: true, render: (j: any) => ago(j.publishedAt || j.createdAt) },
        ]}
        detail={(j: any) => [
          ['Reference', <span key="r" className="mono">{j.reference}</span>],
          ['Status', <StatusPill key="s" value={j.status} />],
          ['Category', j.category?.name],
          ['Location', place(j)],
          ['Budget', budget(j)],
          ['Applicants', j.applicationCount ?? 0],
          ['Hired', j.hired?.map((h: any) => h.worker?.fullName).join(', ') || '—'],
          ['Escrow', j.status === 'IN_PROGRESS' || j.status === 'COMPLETED' ? <EscrowLine key="e" jobId={j.id} /> : '—'],
          ['Promotion', j.promotionExpiresAt && (j.isFeatured || j.isUrgent || j.isSponsored) ? `${labelize(j.visibility)} until ${date(j.promotionExpiresAt)}` : 'None'],
          ['Posted', date(j.publishedAt || j.createdAt)],
        ]}
        actions={actions}
      />
      <CandidatesModal job={candidatesFor} onClose={() => setCandidatesFor(null)} />
      <JobProgressModal job={progressFor} onClose={() => setProgressFor(null)} canPost={false} />
    </>
  )
}

function CandidatesModal({ job, onClose }: { job: any; onClose: () => void }) {
  const { data, loading, error } = useApi<any[]>(job ? `/matching/jobs/${job.id}/candidates` : null, { limit: 12 })
  return (
    <Modal open={!!job} onClose={onClose} title={job ? `Suggested pros for “${job.title}”` : ''} width={760}>
      {loading ? <Loading /> : error ? <ErrorState message={error} /> : !data?.length ? (
        <EmptyState icon={Sparkles} title="No strong matches yet" body="Add skills to your job or widen the area. New pros join every day." />
      ) : (
        <div className="card-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
          {data.map((m) => (
            <WorkerCard key={m.worker.id} worker={m.worker} score={m.score} reasons={m.reasons}
              actions={<button className="btn btn-primary btn-sm" onClick={() => startChat({ workerId: m.worker.id, jobId: job.id, base: '/client', message: `Hi ${m.worker.fullName.split(' ')[0]}, I think you’d be great for my job “${job.title}”. Would you like to apply?` })}><Send /> Invite</button>} />
          ))}
        </div>
      )}
    </Modal>
  )
}

/* ----------------------------------------------------------- applications */

const APP_VIEWS: Record<string, { title: string; description: string; status?: string }> = {
  all: { title: 'Applications', description: 'Everyone who applied to your jobs. Shortlist, interview and hire from here.' },
  recent: { title: 'Recent applicants', description: 'The newest applications across your jobs.' },
  shortlisted: { title: 'Shortlisted', description: 'Pros you’re seriously considering.', status: 'SHORTLISTED' },
  hired: { title: 'Hired pros', description: 'Pros you’ve hired. Fund escrow, message them and pay on completion.', status: 'ACCEPTED' },
  history: { title: 'Hiring history', description: 'Everyone you’ve hired on Trovia.', status: 'ACCEPTED' },
}

export function ClientApplications({ view }: { view: keyof typeof APP_VIEWS }) {
  const params = useSearchParams()
  const jobId = params.get('jobId') || undefined
  const cfg = APP_VIEWS[view]
  const setStatus = (status: string): RowAction<any>['run'] => (a) => api.patch(`/applications/${a.id}/status`, { status })
  return (
    <ResourcePage
      title={cfg.title}
      description={jobId ? 'Applicants for one job.' : cfg.description}
      endpoint="/applications/received"
      params={{ status: cfg.status, jobId }}
      filters={view === 'all' ? [
        { label: 'All', params: {} },
        { label: 'New', params: { status: 'SUBMITTED' } },
        { label: 'Shortlisted', params: { status: 'SHORTLISTED' } },
        { label: 'Interview', params: { status: 'INTERVIEW' } },
        { label: 'Hired', params: { status: 'ACCEPTED' } },
        { label: 'Rejected', params: { status: 'REJECTED' } },
      ] : undefined}
      primaryAction={jobId ? { label: 'All applications', href: '/client/applications', icon: Users } : { label: 'Find a pro', href: '/client/find-pro', icon: Search }}
      emptyIcon={Users}
      emptyTitle="No applicants here"
      emptyBody="When pros apply to your jobs they appear here. Promoting a job brings more applicants."
      columns={[
        { label: 'Pro', primary: true, render: (a: any) => <UserCell user={a.worker} sub={<><Star size={11} style={{ verticalAlign: '-1px' }} /> {Number(a.worker?.workerProfile?.averageRating || 0).toFixed(1)} · {a.worker?.workerProfile?.completedJobs || 0} jobs · {a.worker?.lga?.name || 'Location not set'}</>} /> },
        { label: 'Job', render: (a: any) => <JobCell job={a.job} sub={budget(a.job)} /> },
        { label: 'Their price', render: (a: any) => a.proposedAmount ? naira(a.proposedAmount) : '—' },
        { label: 'Status', render: (a: any) => <StatusPill value={a.status} /> },
        { label: 'Applied', desktopOnly: true, render: (a: any) => ago(a.createdAt) },
      ]}
      detail={(a: any) => [
        ['Pro', a.worker?.fullName],
        ['Headline', a.worker?.workerProfile?.headline || '—'],
        ['Rating', <Stars key="r" value={a.worker?.workerProfile?.averageRating} />],
        ['Experience', a.worker?.workerProfile?.yearsExperience ? `${a.worker.workerProfile.yearsExperience} years` : '—'],
        ['Job', a.job?.title],
        ['Their price', a.proposedAmount ? naira(a.proposedAmount) : '—'],
        ['Status', <StatusPill key="s" value={a.status} />],
        ['Message', <span key="m" style={{ whiteSpace: 'pre-wrap', fontWeight: 500 }}>{a.coverLetter || '—'}</span>],
      ]}
      actions={[
        { label: 'Hire', icon: UserCheck, hidden: (a) => !['SUBMITTED', 'SHORTLISTED', 'INTERVIEW'].includes(a.status) || a.job?.status !== 'OPEN',
          confirm: (a) => ({ title: `Hire ${a.worker?.fullName}?`, body: <p>The job moves to in progress and {a.worker?.fullName?.split(' ')[0]} is notified. Next, fund escrow so they can start with confidence.</p>, confirmLabel: 'Hire', icon: UserCheck }),
          run: (a) => api.patch(`/applications/${a.id}/status`, { status: 'ACCEPTED' }), success: 'Hired! Fund escrow from My jobs to get started.' },
        { label: 'Shortlist', icon: Bookmark, variant: 'outline', hidden: (a) => a.status !== 'SUBMITTED', run: setStatus('SHORTLISTED'), success: 'Shortlisted' },
        { label: 'Interview', icon: MessageCircle, variant: 'outline', hidden: (a) => !['SUBMITTED', 'SHORTLISTED'].includes(a.status), run: setStatus('INTERVIEW'), success: 'Moved to interview' },
        { label: 'Message', icon: MessageCircle, variant: 'outline', quiet: true, run: async (a) => { await startChat({ workerId: a.workerId, jobId: a.jobId, base: '/client' }) } },
        { label: 'Fund escrow', icon: Wallet, hidden: (a) => a.status !== 'ACCEPTED' || a.job?.status !== 'IN_PROGRESS', quiet: true,
          run: async (a) => { if (await fundEscrow({ ...a.job, hired: [{ proposedAmount: a.proposedAmount }] }, '/client/recruitment/hired')) toast.success('Escrow funded') } },
        { label: 'Decline', icon: ThumbsDown, variant: 'danger', hidden: (a) => !['SUBMITTED', 'SHORTLISTED', 'INTERVIEW'].includes(a.status),
          confirm: { title: 'Decline this application?', body: 'The pro is told politely that you went another way.', confirmLabel: 'Decline', danger: true },
          run: (a) => api.patch(`/applications/${a.id}/status`, { status: 'REJECTED' }), success: 'Declined' },
      ]}
    />
  )
}

/* ---------------------------------------------------------------- find pro */

export function FindPro({ publicMode = false }: { publicMode?: boolean } = {}) {
  const searchParams = useSearchParams()
  const categories = useCategories()
  const states = useApi<any[]>('/locations/states')
  const hydrated = useAuthHydrated()
  const token = getAccessToken()
  const saved = useApi<any[]>(hydrated && token ? '/users/me/saved-workers' : null)
  const [filters, setFilters] = useState({ search: searchParams.get('search') || searchParams.get('q') || searchParams.get('service') || '', categoryId: '', stateId: '', available: '', verified: '', acceptingApprentices: '', sort: 'rating' })
  const [page, setPage] = useState(1)
  const search = useDebounced(filters.search, 350)
  const { data, loading, error, reload } = useApi<any>('/users/workers', { ...filters, search, page, limit: 18 })
  const savedIds = new Set((saved.data || []).map((s) => s.workerId))
  const set = (k: keyof typeof filters, v: string) => { setFilters({ ...filters, [k]: v }); setPage(1) }

  const toggleSave = async (id: string) => {
    if (!hydrated || !token) { window.location.href = '/login'; return }
    const on = savedIds.has(id)
    if (await act(() => (on ? api.delete(`/users/me/saved-workers/${id}`) : api.post(`/users/me/saved-workers/${id}`)), on ? 'Removed from saved' : 'Saved')) saved.reload()
  }

  return (
    <div>
      <PageHeader title="Find a pro" description="Search verified local professionals by trade, area and rating." actions={<Link className="btn btn-outline" href="/client/recruitment/saved"><BookmarkCheck /> Saved pros</Link>} />
      <div className="toolbar">
        <label className="search-field"><Search /><input value={filters.search} onChange={(e) => set('search', e.target.value)} placeholder="Name or skill" /></label>
        <select className="input" value={filters.categoryId} onChange={(e) => set('categoryId', e.target.value)}>
          <option value="">All trades</option>{categories.filter((c) => !c.parentId).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="input" value={filters.stateId} onChange={(e) => set('stateId', e.target.value)}>
          <option value="">All states</option>{(states.data || []).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select className="input" value={filters.sort} onChange={(e) => set('sort', e.target.value)}>
          <option value="rating">Top rated</option><option value="jobs">Most jobs</option><option value="newest">Newest</option><option value="rate_low">Lowest rate</option>
        </select>
        <button className="filter-chip" aria-pressed={filters.available === 'true'} onClick={() => set('available', filters.available ? '' : 'true')}>Available now</button>
        <button className="filter-chip" aria-pressed={filters.verified === 'true'} onClick={() => set('verified', filters.verified ? '' : 'true')}>Verified</button>
        <button className="filter-chip" aria-pressed={filters.acceptingApprentices === 'true'} onClick={() => set('acceptingApprentices', filters.acceptingApprentices ? '' : 'true')}>Accepting apprentices</button>
      </div>
      {error ? <article className="panel"><ErrorState message={error} onRetry={reload} /></article> : loading && !data ? <Loading rows={6} /> : itemsOf(data).length === 0 ? (
        <article className="panel"><EmptyState icon={Users} title="No pros match" body="Try another trade or a wider area." /></article>
      ) : (
        <div className="card-grid">
          {itemsOf(data).map((w: any) => (
            <WorkerCard key={w.id} worker={w} actions={
              hydrated && token ? (
                <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                  <button className="icon-toggle" aria-pressed={savedIds.has(w.id)} aria-label={savedIds.has(w.id) ? 'Unsave' : 'Save'} onClick={() => toggleSave(w.id)}>{savedIds.has(w.id) ? <BookmarkCheck /> : <Bookmark />}</button>
                  <Link href={`/client/post-job?workerId=${w.id}`} className="btn btn-outline btn-sm"><Send /> Request</Link>
                  <button className="btn btn-primary btn-sm" onClick={() => startChat({ workerId: w.id, base: '/client' })}><MessageCircle /> Message</button>
                </span>
              ) : (
                <Link href="/login" className="btn btn-outline btn-sm">Sign in to hire</Link>
              )
            } />
          ))}
        </div>
      )}
      {(data?.meta?.totalPages ?? 1) > 1 && (
        <div className="form-actions" style={{ justifyContent: 'center', marginTop: 16 }}>
          <button className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span className="muted" style={{ alignSelf: 'center', fontSize: 13 }}>Page {page} of {data.meta.totalPages}</span>
          <button className="btn btn-outline btn-sm" disabled={page >= data.meta.totalPages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </div>
  )
}

export function SavedPros() {
  return (
    <ResourcePage
      title="Saved pros"
      description="Pros you bookmarked to hire again or invite to jobs."
      endpoint="/users/me/saved-workers"
      paged={false}
      clientSearch={(s: any) => `${s.worker?.fullName} ${s.worker?.workerProfile?.headline}`}
      primaryAction={{ label: 'Find a pro', href: '/client/find-pro', icon: Search }}
      emptyIcon={Bookmark}
      emptyTitle="No saved pros"
      emptyBody="Save pros from Find a pro to keep them here."
      columns={[
        { label: 'Pro', primary: true, render: (s: any) => <UserCell user={s.worker} sub={s.worker?.workerProfile?.headline || place(s.worker)} /> },
        { label: 'Rating', render: (s: any) => <Stars value={s.worker?.workerProfile?.averageRating} /> },
        { label: 'Jobs done', render: (s: any) => s.worker?.workerProfile?.completedJobs ?? 0 },
        { label: 'Available', render: (s: any) => s.worker?.workerProfile?.isAvailable ? <StatusPill value="ACTIVE" label="Available" /> : <StatusPill value="neutral" label="Busy" /> },
        { label: 'Saved', desktopOnly: true, render: (s: any) => ago(s.createdAt) },
      ]}
      actions={[
        { label: 'Message', icon: MessageCircle, quiet: true, run: async (s: any) => { await startChat({ workerId: s.workerId, base: '/client' }) } },
        { label: 'Remove', icon: Trash2, variant: 'danger', run: (s: any) => api.delete(`/users/me/saved-workers/${s.workerId}`), success: 'Removed' },
      ]}
    />
  )
}

/* --------------------------------------------------------------- reviews */

export function ClientReviews() {
  const [tab, setTab] = useState<'received' | 'written'>('received')
  return (
    <ResourcePage
      title="Reviews"
      description="Reviews pros left for you, and the ones you wrote."
      endpoint={tab === 'received' ? '/reviews/me/received' : '/reviews/me/written'}
      paged={false}
      above={<div className="filter-chips">
        <button className="filter-chip" aria-pressed={tab === 'received'} onClick={() => setTab('received')}>About me</button>
        <button className="filter-chip" aria-pressed={tab === 'written'} onClick={() => setTab('written')}>Written by me</button>
      </div>}
      emptyIcon={Star}
      emptyTitle="No reviews yet"
      emptyBody="Reviews appear after a job is completed. Review your pro from Completed jobs."
      columns={[
        { label: tab === 'received' ? 'From' : 'For', primary: true, render: (r: any) => <UserCell user={tab === 'received' ? r.reviewer : r.reviewee} sub={r.job?.title} /> },
        { label: 'Rating', render: (r: any) => <Stars value={r.rating} /> },
        { label: 'Comment', render: (r: any) => <span className="muted">{r.comment || '—'}</span> },
        { label: 'Date', render: (r: any) => date(r.createdAt) },
      ]}
      actions={tab === 'written' ? [{ label: 'Delete review', icon: Trash2, variant: 'danger', confirm: { title: 'Delete this review?', confirmLabel: 'Delete', danger: true }, run: (r: any) => api.delete(`/reviews/${r.id}`), success: 'Review deleted' }] : []}
    />
  )
}

/* -------------------------------------------------------- company profile */

export function CompanyProfile() {
  const me = useMe()
  const cp = me.data?.clientProfile
  const [form, setForm] = useState({ companyName: '', companySize: '', industry: '', website: '', about: '' })
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    if (cp) setForm({ companyName: cp.companyName || '', companySize: cp.companySize || '', industry: cp.industry || '', website: cp.website || '', about: cp.about || '' })
  }, [cp?.id])
  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const body = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim() || undefined]))
    if (await act(() => api.patch('/users/me/client-profile', body), 'Company profile saved')) me.reload()
    setSaving(false)
  }
  if (me.loading && !me.data) return <Loading />
  return (
    <div>
      <PageHeader title="Profile" description="Pros see this when you post a job or message them. A complete profile gets better applicants." />
      <div className="grid-2-even">
        <Panel title="Your details"><ProfileForm /></Panel>
        <Panel title="Business (optional)" description="Fill this in if you hire for a business.">
          <form className="form-grid" onSubmit={save}>
            <label className="field"><span className="field-label">Business name</span><input className="input" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} /></label>
            <div className="form-grid-2">
              <label className="field"><span className="field-label">Industry</span><input className="input" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} placeholder="e.g. Hospitality" /></label>
              <label className="field"><span className="field-label">Size</span>
                <select className="input" value={form.companySize} onChange={(e) => setForm({ ...form, companySize: e.target.value })}>
                  <option value="">Select</option>{['Just me', '2–10', '11–50', '51–200', '200+'].map((s) => <option key={s}>{s}</option>)}
                </select></label>
            </div>
            <label className="field"><span className="field-label">Website</span><input className="input" type="url" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="https://" /></label>
            <label className="field"><span className="field-label">About</span><textarea className="input textarea" value={form.about} onChange={(e) => setForm({ ...form, about: e.target.value })} /></label>
            <div className="form-actions"><button className="btn btn-primary" disabled={saving}>{saving ? <Loader2 className="spin" /> : <Save />} Save</button></div>
          </form>
        </Panel>
      </div>
      {cp && <p className="field-hint" style={{ marginTop: 12 }}>{cp.jobsPosted || 0} jobs posted · {naira(cp.totalSpent || 0)} spent · rated <Stars value={cp.averageRating} /> by pros</p>}
    </div>
  )
}

export function ClientVerification() {
  return (
    <div>
      <PageHeader title="Verification" description="Verified clients get more and faster applications. Documents are only seen by our trust team." />
      <Panel><VerificationCenter types={['EMAIL', 'PHONE', 'ID', 'BUSINESS', 'ADDRESS']} /></Panel>
    </div>
  )
}

