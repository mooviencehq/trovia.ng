'use client'

import { useState } from 'react'
import { Briefcase, Camera, CheckCircle2, FileText, MessageCircle, Search, Star, Undo2 } from 'lucide-react'
import { JobBrowser } from './find-work'
import api from '@/lib/api'
import { ago, budget, date, naira, place } from '@/lib/format'
import { ResourcePage } from './resource-page'
import { StatusPill, ask, toast } from './app-ui'
import { JobCell, UserCell, startChat } from './domain'
import { JobProgressModal } from './job-progress'

const APP_STATUS: Record<string, { title: string; description: string; status?: string }> = {
  all: { title: 'My applications', description: 'Every job you’ve applied to and where it stands.' },
  ongoing: { title: 'Ongoing applications', description: 'Applications still in progress.' },
  completed: { title: 'Completed applications', description: 'Applications that reached a final decision.' },
}

export function WorkerApplications({ view }: { view: string }) {
  if (view === 'saved') return <JobBrowser mode="saved" />
  const cfg = APP_STATUS[view] || APP_STATUS.all
  const filterRows = view === 'ongoing'
    ? (a: any) => ['SUBMITTED', 'SHORTLISTED', 'INTERVIEW'].includes(a.status)
    : view === 'completed'
    ? (a: any) => ['ACCEPTED', 'REJECTED', 'WITHDRAWN'].includes(a.status)
    : undefined
  return (
    <ResourcePage
      title={cfg.title}
      description={cfg.description}
      endpoint="/applications/mine"
      params={{ status: cfg.status }}
      search={false}
      filterRows={filterRows}
      primaryAction={{ label: 'Find more work', href: '/dashboard/find-work', icon: Search }}
      emptyIcon={FileText}
      emptyTitle="No applications here"
      emptyBody="Apply to jobs from Find work and track them here."
      columns={[
        { label: 'Job', primary: true, render: (a: any) => <JobCell job={a.job} sub={place(a.job)} /> },
        { label: 'Client', render: (a: any) => <UserCell user={a.job?.client} sub={a.job?.category?.name} /> },
        { label: 'Your price', render: (a: any) => a.proposedAmount ? naira(a.proposedAmount) : budget(a.job) },
        { label: 'Status', render: (a: any) => <StatusPill value={a.status} /> },
        { label: 'Applied', render: (a: any) => ago(a.createdAt) },
      ]}
      detail={(a: any) => [
        ['Job', a.job?.title],
        ['Budget', budget(a.job)],
        ['Your price', a.proposedAmount ? naira(a.proposedAmount) : '—'],
        ['Location', place(a.job)],
        ['Status', <StatusPill key="s" value={a.status} />],
        ['Applied', date(a.createdAt)],
        ['Your message', a.coverLetter || '—'],
      ]}
      actions={[
        { label: 'Message client', icon: MessageCircle, variant: 'outline', hidden: (a: any) => !a.job?.clientId || ['REJECTED', 'WITHDRAWN'].includes(a.status), quiet: true,
          run: async (a: any) => { await startChat({ workerId: a.workerId, clientId: a.job.clientId, jobId: a.jobId, base: '/dashboard' }) } },
        { label: 'Withdraw', icon: Undo2, variant: 'danger', hidden: (a: any) => !['SUBMITTED', 'SHORTLISTED', 'INTERVIEW'].includes(a.status),
          confirm: { title: 'Withdraw this application?', body: 'The client will no longer see you as an applicant. You can apply again while the job is open.', confirmLabel: 'Withdraw', danger: true },
          run: (a: any) => api.delete(`/applications/${a.id}`), success: 'Application withdrawn' },
      ]}
    />
  )
}

const WORK: Record<string, { title: string; description: string; status?: string }> = {
  all: { title: 'Work progress', description: 'Every job you’ve been hired for and how it’s going.' },
  active: { title: 'Active work', description: 'Jobs you’ve been hired for that are underway.', status: 'IN_PROGRESS' },
  'in-progress': { title: 'In progress', description: 'Jobs you’re working on now. The client releases payment when they confirm it’s done.', status: 'IN_PROGRESS' },
  completed: { title: 'Completed', description: 'Finished jobs. Payment has been released to your wallet.', status: 'COMPLETED' },
  history: { title: 'Work history', description: 'Everything you’ve done on Trovia.' },
}

export function WorkerWork({ view }: { view: keyof typeof WORK }) {
  const cfg = WORK[view]
  const [progressFor, setProgressFor] = useState<any>(null)
  const review = async (a: any) => {
    const out = await ask({
      title: `Review ${a.job?.client?.fullName || 'the client'}`,
      icon: Star,
      confirmLabel: 'Post review',
      fields: [
        { name: 'rating', label: 'Rating', type: 'select', required: true, defaultValue: '5', options: ['5', '4', '3', '2', '1'].map((v) => ({ value: v, label: `${v} star${v === '1' ? '' : 's'}` })) },
        { name: 'comment', label: 'How was working with them?', type: 'textarea' },
      ],
      onSubmit: (v) => api.post('/reviews', { jobId: a.jobId, rating: Number(v.rating), comment: v.comment || undefined }),
    })
    if (out) toast.success('Thanks — your review is live')
  }
  return (
    <ResourcePage
      title={cfg.title}
      description={cfg.description}
      endpoint="/jobs/hired"
      params={{ status: cfg.status }}
      paged={false}
      clientSearch={(a: any) => `${a.job?.title} ${a.job?.client?.fullName}`}
      filters={view === 'all' || view === 'history' ? [
        { label: 'All', params: {} },
        { label: 'In progress', params: { status: 'IN_PROGRESS' } },
        { label: 'Completed', params: { status: 'COMPLETED' } },
        { label: 'Cancelled', params: { status: 'CANCELLED' } },
      ] : undefined}
      emptyIcon={Briefcase}
      emptyTitle="Nothing here yet"
      emptyBody="When a client accepts your application, the job shows up here."
      primaryAction={{ label: 'Find work', href: '/dashboard/find-work', icon: Search }}
      columns={[
        { label: 'Job', primary: true, render: (a: any) => <JobCell job={a.job} /> },
        { label: 'Client', render: (a: any) => <UserCell user={a.job?.client} sub={place(a.job)} /> },
        { label: 'Agreed', render: (a: any) => a.proposedAmount ? naira(a.proposedAmount) : budget(a.job) },
        { label: 'Status', render: (a: any) => <StatusPill value={a.job?.status} /> },
        { label: 'Updated', render: (a: any) => ago(a.job?.completedAt || a.job?.updatedAt) },
      ]}
      detail={(a: any) => [
        ['Job', a.job?.title],
        ['Reference', a.job?.reference],
        ['Client', a.job?.client?.fullName],
        ['Location', place(a.job)],
        ['Agreed price', a.proposedAmount ? naira(a.proposedAmount) : budget(a.job)],
        ['Status', <StatusPill key="s" value={a.job?.status} />],
        ['Hired', date(a.updatedAt)],
        ['Completed', date(a.job?.completedAt)],
      ]}
      actions={[
        { label: 'Post progress', icon: Camera, hidden: (a: any) => !['OPEN', 'IN_PROGRESS'].includes(a.job?.status), quiet: true,
          run: async (a: any) => { setProgressFor(a.job) } },
        { label: 'View progress', icon: Camera, variant: 'outline', quiet: true,
          run: async (a: any) => { setProgressFor(a.job) } },
        { label: 'Message client', icon: MessageCircle, variant: 'outline', quiet: true,
          run: async (a: any) => { await startChat({ workerId: a.workerId, clientId: a.job.clientId, jobId: a.jobId, base: '/dashboard' }) } },
        { label: 'Review client', icon: Star, hidden: (a: any) => a.job?.status !== 'COMPLETED', quiet: true, run: (a: any) => review(a) },
        { label: 'View earnings', icon: CheckCircle2, variant: 'outline', hidden: (a: any) => a.job?.status !== 'COMPLETED', href: () => '/dashboard/earnings/transactions' },
      ]}
      above={progressFor ? <JobProgressModal job={progressFor} onClose={() => setProgressFor(null)} canPost={['OPEN', 'IN_PROGRESS'].includes(progressFor.status)} /> : null}
    />
  )
}

