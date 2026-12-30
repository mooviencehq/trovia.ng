'use client'

import { ReactNode, useState } from 'react'
import Link from 'next/link'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import {
  Activity, AlertTriangle, ArrowRight, Ban, BadgeCheck, BriefcaseBusiness, CalendarDays, Check, CheckCircle2, ClipboardList,
  Clock, Edit2, Eye, Flag, Gauge, Globe, Landmark, Megaphone, MessageCircle, Pause, Play, Plus, RefreshCw, Scale, Send, ShieldCheck,
  Star, Trash2, TrendingUp, UserCog, Users, Wallet, X,
} from 'lucide-react'
import api from '@/lib/api'
import { itemsOf, useApi } from '@/lib/hooks'
import { ago, budget, date, dateTime, greeting, labelize, naira, nairaShort, num, pct, place, today } from '@/lib/format'
import { DetailList, EmptyState, ErrorState, Loading, MetricGrid, PageHeader, Panel, PersonCell, StatusPill, Stars, act, ask, toast } from './app-ui'
import { Column, Filter, ResourcePage, RowAction } from './resource-page'
import { JobCell, TxAmount, UserCell, txLabel } from './domain'
import { SettingsGroup, formatSetting } from './admin-settings'

const opts = (values: string[]) => values.map((v) => ({ value: v, label: labelize(v) }))
const chartTip = { borderRadius: 12, border: '1px solid #e2ebea', fontFamily: 'inherit' }
const axis = { tickLine: false, axisLine: false, tick: { fill: '#8d8796', fontSize: 12 } } as const

/* ================================================================ overview */

export function AdminOverview() {
  const { data, error, loading, reload } = useApi<any>('/admin/overview', undefined, { poll: 60_000 })
  const t = data?.totals
  return (
    <div>
      <PageHeader
        eyebrow={<><CalendarDays /> {today()}</>}
        title={`${greeting()}`}
        description="Live view of people, jobs and money across Trovia."
        actions={<>
          <Link className="btn btn-outline" href="/admin/finance/revenue"><TrendingUp /> Revenue</Link>
          <Link className="btn btn-primary" href="/admin/jobs/pending"><ClipboardList /> Review jobs</Link>
        </>}
      />
      {error && <ErrorState message={error} onRetry={reload} />}

      <MetricGrid loading={!t} metrics={[
        { label: 'People', value: num(t?.totalUsers), hint: `${num(t?.newUsers30)} joined in 30 days`, icon: Users, href: '/admin/users' },
        { label: 'Open jobs', value: num(t?.openJobs), hint: `${num(t?.inProgressJobs)} in progress · ${num(t?.completedJobs)} done`, icon: BriefcaseBusiness, href: '/admin/jobs/active' },
        { label: 'Platform revenue', value: naira(t?.revenue), hint: `${nairaShort(t?.revenue30)} in 30 days`, icon: Wallet, href: '/admin/finance/revenue' },
        { label: 'Escrow volume', value: nairaShort(t?.gmv), hint: `${num(t?.activeSubscriptions)} paid subscriptions`, icon: Landmark, href: '/admin/transactions' },
      ]} />

      <div style={{ marginTop: 16 }}>
        <MetricGrid loading={!t} metrics={[
          { label: 'Jobs awaiting approval', value: num(t?.pendingJobs), icon: Clock, tone: t?.pendingJobs ? 'alert' : 'default', href: '/admin/jobs/pending' },
          { label: 'Verifications to review', value: num(t?.pendingVerifications), icon: ShieldCheck, tone: t?.pendingVerifications ? 'alert' : 'default', href: '/admin/trust/verification' },
          { label: 'Open reports', value: num(t?.openReports), icon: Flag, tone: t?.openReports ? 'alert' : 'default', href: '/admin/reports' },
          { label: 'Open disputes', value: num(t?.openDisputes), icon: Scale, tone: t?.openDisputes ? 'alert' : 'default', href: '/admin/disputes' },
        ]} />
      </div>

      <div className="grid-2" style={{ marginTop: 16 }}>
        <Panel title="Sign-ups and new jobs" description="Last 14 days">
          {loading && !data ? <Loading rows={3} /> : (
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data?.series || []} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gSign" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#009788" stopOpacity={0.28} /><stop offset="100%" stopColor="#009788" stopOpacity={0} /></linearGradient>
                    <linearGradient id="gJobs" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#f29d38" stopOpacity={0.24} /><stop offset="100%" stopColor="#f29d38" stopOpacity={0} /></linearGradient>
                  </defs>
                  <CartesianGrid stroke="#eef3f3" vertical={false} />
                  <XAxis dataKey="label" {...axis} interval="preserveStartEnd" minTickGap={18} />
                  <YAxis {...axis} allowDecimals={false} width={40} />
                  <Tooltip contentStyle={chartTip} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                  <Area type="monotone" dataKey="signups" name="Sign-ups" stroke="#009788" strokeWidth={2} fill="url(#gSign)" />
                  <Area type="monotone" dataKey="jobs" name="Jobs posted" stroke="#f29d38" strokeWidth={2} fill="url(#gJobs)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Panel>
        <Panel title="Escrow funded" description="Last 14 days">
          {loading && !data ? <Loading rows={3} /> : (
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.series || []} margin={{ top: 8, right: 4, left: -8, bottom: 0 }}>
                  <CartesianGrid stroke="#eef3f3" vertical={false} />
                  <XAxis dataKey="label" {...axis} interval="preserveStartEnd" minTickGap={18} />
                  <YAxis {...axis} tickFormatter={(v) => nairaShort(v)} width={56} />
                  <Tooltip formatter={(v: any) => [naira(v), 'Escrow']} contentStyle={chartTip} cursor={{ fill: 'rgba(0,128,128,.06)' }} />
                  <Bar dataKey="volume" fill="#26a69a" radius={[6, 6, 0, 0]} maxBarSize={28} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Panel>
      </div>

      <div className="grid-2" style={{ marginTop: 16 }}>
        <Panel title="Newest members" actions={<Link className="btn btn-ghost btn-sm" href="/admin/users">All users <ArrowRight /></Link>}>
          {!data ? <Loading rows={4} /> : !data.recentUsers?.length ? <EmptyState icon={Users} title="No one has joined yet" /> : (
            <div className="list-rows">
              {data.recentUsers.map((u: any) => (
                <div key={u.id} className="list-row">
                  <PersonCell name={u.fullName} src={u.avatarUrl} sub={`${labelize(u.accountType)}${u.state?.name ? ` · ${u.state.name}` : ''}`} />
                  <span className="grow" />
                  <small className="muted">{ago(u.createdAt)}</small>
                </div>
              ))}
            </div>
          )}
        </Panel>
        <Panel title="Latest payments" actions={<Link className="btn btn-ghost btn-sm" href="/admin/transactions">All transactions <ArrowRight /></Link>}>
          {!data ? <Loading rows={4} /> : !data.recentTransactions?.length ? <EmptyState icon={Wallet} title="No payments yet" /> : (
            <div className="list-rows">
              {data.recentTransactions.map((tx: any) => (
                <div key={tx.id} className="list-row">
                  <span className="grow"><b>{txLabel(tx.type)}</b><small>{tx.user?.fullName || '—'} · {ago(tx.createdAt)}</small></span>
                  <span style={{ display: 'grid', justifyItems: 'end', gap: 4 }}>
                    <span className="amount">{naira(tx.amount)}</span>
                    <StatusPill value={tx.status} />
                  </span>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </div>
  )
}

/* ================================================================ users */

async function showAccount(u: any) {
  const d: any = await api.get(`/admin/users/${u.id}`)
  const user = d.user
  await ask({
    title: user.fullName || 'Account',
    confirmLabel: 'Close',
    body: (
      <DetailList rows={[
        ['Email', user.email],
        ['Phone', user.phone],
        ['Account', labelize(user.accountType)],
        ['Status', <StatusPill key="s" value={user.status} />],
        ['Email verified', user.emailVerified ? 'Yes' : 'No'],
        ['Location', [user.community?.name, user.ward?.name, user.lga?.name, user.state?.name].filter(Boolean).join(', ') || '—'],
        ['Location verified', user.locationVerified ? `Yes, ${date(user.locationVerifiedAt)}` : 'No'],
        ['Trust score', user.trustScore ?? '—'],
        ['Badges', (user.badges || []).map((b: any) => `${labelize(b.type)} (${labelize(b.status)})`).join(', ') || 'None'],
        ['Skills', (user.workerProfile?.skills || []).map((s: any) => s.skill?.name).filter(Boolean).join(', ') || '—'],
        ['Jobs posted', num(d.stats?.jobsPosted)],
        ['Applications', `${num(d.stats?.applications)} (${num(d.stats?.hired)} hired)`],
        ['Reviews received', num(d.stats?.reviewsReceived)],
        ['Disputes', num(d.stats?.disputes)],
        ['Wallet', d.wallet ? `${naira(d.wallet.availableBalance)} available of ${naira(d.wallet.balance)}${d.wallet.hasBank ? ' · bank linked' : ''}` : 'No wallet yet'],
        ['Plan', d.subscription ? `${labelize(d.subscription.plan)} until ${date(d.subscription.endsAt)}` : 'Free'],
        ['Joined', dateTime(user.createdAt)],
      ]} />
    ),
  })
}

const userColumns: Column<any>[] = [
  { label: 'Name', primary: true, render: (u) => <UserCell user={u} /> },
  { label: 'Account', render: (u) => labelize(u.accountType) },
  { label: 'Location', render: (u) => <>{place(u)}{u.locationVerified && <BadgeCheck className="inline-icon ok" aria-label="Verified location" />}</> },
  { label: 'Trust', render: (u) => u.trustScore ?? '—', desktopOnly: true },
  { label: 'Status', render: (u) => <StatusPill value={u.status} /> },
  { label: 'Joined', render: (u) => date(u.createdAt), desktopOnly: true },
]

const userActions: RowAction<any>[] = [
  { label: 'Full account', icon: Eye, variant: 'outline', quiet: true, run: (u) => showAccount(u) },
  {
    label: 'Edit', icon: Edit2, variant: 'outline', success: 'User updated',
    confirm: (u) => ({ title: `Edit ${u.fullName}`, fields: [
      { name: 'fullName', label: 'Full name', required: true, defaultValue: u.fullName },
      { name: 'email', label: 'Email', type: 'email', defaultValue: u.email },
      { name: 'phone', label: 'Phone', defaultValue: u.phone },
      { name: 'accountType', label: 'Account type', type: 'select', required: true, options: opts(['WORKER', 'CLIENT', 'BOTH', 'ADMIN']), defaultValue: u.accountType },
      { name: 'status', label: 'Status', type: 'select', required: true, options: opts(['ACTIVE', 'SUSPENDED', 'DEACTIVATED']), defaultValue: u.status },
      { name: 'trustScore', label: 'Trust score (0–100)', type: 'number', min: 0, max: 100, defaultValue: u.trustScore ?? 50 },
    ], confirmLabel: 'Save' }),
    run: (u, v) => api.patch(`/admin/users/${u.id}`, { fullName: v.fullName, email: v.email || undefined, phone: v.phone || undefined, accountType: v.accountType, status: v.status, trustScore: v.trustScore !== undefined && v.trustScore !== '' ? Math.round(v.trustScore) : undefined }),
  },
  { label: 'Delete', icon: Trash2, variant: 'danger', success: 'User deleted',
    confirm: (u) => ({ title: `Delete ${u.fullName}?`, danger: true, body: 'This removes the account and their data. This cannot be undone.', confirmLabel: 'Delete' }),
    run: (u) => api.delete(`/admin/users/${u.id}`),
  },
  {
    label: 'Set trust score', icon: Gauge, variant: 'outline', success: 'Trust score updated',
    confirm: (u) => ({ title: `Trust score for ${u.fullName}`, fields: [{ name: 'trustScore', label: 'Score (0–100)', type: 'number', min: 0, max: 100, required: true, defaultValue: u.trustScore ?? 50 }] }),
    run: (u, v) => api.patch(`/admin/users/${u.id}/trust-score`, { trustScore: Math.round(v.trustScore) }),
  },
  {
    label: 'Credit wallet', icon: Wallet, variant: 'outline', success: 'Wallet credited',
    confirm: (u) => ({ title: `Credit ${u.fullName}'s wallet`, fields: [
      { name: 'amount', label: 'Amount (₦)', type: 'number', required: true, min: 1 },
      { name: 'note', label: 'Reference / note', type: 'text', placeholder: 'Transfer reference or reason' },
    ], confirmLabel: 'Credit' }),
    run: (u, v) => api.post(`/admin/users/${u.id}/wallet/credit`, { amount: Math.round(v.amount), note: v.note || undefined }),
  },
  {
    label: 'Suspend', icon: Ban, variant: 'danger', success: 'Account suspended',
    hidden: (u) => u.status === 'SUSPENDED' || u.accountType === 'ADMIN',
    confirm: (u) => ({ title: `Suspend ${u.fullName}?`, danger: true, body: 'They will be signed out and cannot sign in until reactivated. They get a notification with your reason.', confirmLabel: 'Suspend', fields: [{ name: 'reason', label: 'Reason', type: 'textarea', required: true }] }),
    run: (u, v) => api.patch(`/admin/users/${u.id}/status`, { status: 'SUSPENDED', reason: v.reason }),
  },
  {
    label: 'Reactivate', icon: Play, success: 'Account reactivated',
    hidden: (u) => u.status === 'ACTIVE',
    confirm: (u) => ({ title: `Reactivate ${u.fullName}?`, confirmLabel: 'Reactivate' }),
    run: (u) => api.patch(`/admin/users/${u.id}/status`, { status: 'ACTIVE' }),
  },
]

export function AdminUsers({ title, description, params, filters }: { title: string; description?: string; params?: Record<string, unknown>; filters?: Filter[] }) {
  const remind = () => ask({
    title: 'Send account update reminders?',
    icon: Send,
    body: 'Emails every active user whose account is incomplete and lists what is still missing. Users who got this email before get it again.',
    confirmLabel: 'Send reminders',
    onSubmit: async () => {
      const r: any = await api.post('/admin/users/profile-reminders')
      toast.success(`Sent ${num(r.sent)} reminder ${r.sent === 1 ? 'email' : 'emails'} to incomplete accounts`)
    },
  })
  return (
    <ResourcePage
      title={title}
      description={description}
      endpoint="/admin/users"
      params={params}
      filters={filters}
      columns={userColumns}
      actions={userActions}
      above={
        <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
          <button className="btn btn-outline" onClick={remind}><Send /> Send account update reminders</button>
        </div>
      }
      emptyIcon={Users}
      emptyTitle="No accounts match"
      detail={(u) => [
        ['Email', u.email], ['Phone', u.phone], ['Account', labelize(u.accountType)], ['Status', <StatusPill key="s" value={u.status} />],
        ['Location', place(u)], ['Location verified', u.locationVerified ? 'Yes' : 'No'], ['Trust score', u.trustScore ?? '—'],
        ...(u.workerProfile ? [['Worker rating', <Stars key="r" value={u.workerProfile.averageRating} />] as [ReactNode, ReactNode]] : []),
        ['Joined', dateTime(u.createdAt)],
      ]}
    />
  )
}

export const USER_FILTERS: Filter[] = [
  { label: 'Everyone', params: {} },
  { label: 'Active', params: { status: 'ACTIVE' } },
  { label: 'Suspended', params: { status: 'SUSPENDED' } },
  { label: 'Verified', params: { verified: 'true' } },
  { label: 'Admins', params: { accountType: 'ADMIN' } },
]

export function AdminTrustScores() {
  return (
    <AdminUsers
      title="Trust scores"
      description="Every member’s trust score. Adjust a score after reviewing reports, disputes or verification."
      params={{ role: undefined }}
      filters={[{ label: 'Highest first', params: { sort: 'trust' } }, { label: 'Lowest first', params: { sort: 'trust_low' } }]}
    />
  )
}

/* ================================================================ verification */

export function AdminVerification({ title = 'Verification management', description = 'ID, address, skill and business documents waiting for review.' }: { title?: string; description?: string }) {
  return (
    <ResourcePage
      title={title}
      description={description}
      endpoint="/admin/verification"
      search={false}
      filters={[
        { label: 'Pending', params: { status: 'PENDING' } },
        { label: 'Verified', params: { status: 'VERIFIED' } },
        { label: 'Rejected', params: { status: 'REJECTED' } },
      ]}
      emptyIcon={ShieldCheck}
      emptyTitle="Nothing waiting for review"
      columns={[
        { label: 'Member', primary: true, render: (b) => <UserCell user={b.user} /> },
        { label: 'Type', render: (b) => labelize(b.type) },
        { label: 'Document', render: (b) => b.documentUrl ? <a className="link-btn" href={b.documentUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>Open file</a> : '—' },
        { label: 'Status', render: (b) => <StatusPill value={b.status} /> },
        { label: 'Submitted', render: (b) => ago(b.createdAt), desktopOnly: true },
      ]}
      detail={(b) => [['Member', b.user?.fullName], ['Email', b.user?.email], ['Type', labelize(b.type)], ['Document', b.documentUrl ? <a className="link-btn" href={b.documentUrl} target="_blank" rel="noreferrer">Open file</a> : 'No file'], ['Note', b.note], ['Status', <StatusPill key="s" value={b.status} />], ['Submitted', dateTime(b.createdAt)]]}
      actions={[
        { label: 'Approve', icon: Check, success: 'Verified', hidden: (b) => b.status === 'VERIFIED', confirm: (b) => ({ title: `Approve ${labelize(b.type)} for ${b.user?.fullName}?`, confirmLabel: 'Approve' }), run: (b) => api.patch(`/trust/verification/${b.id}`, { status: 'VERIFIED' }) },
        { label: 'Reject', icon: X, variant: 'danger', success: 'Rejected', hidden: (b) => b.status === 'REJECTED', confirm: { title: 'Reject this document?', danger: true, confirmLabel: 'Reject', fields: [{ name: 'note', label: 'Tell them what to fix', type: 'textarea', required: true }] }, run: (b, v) => api.patch(`/trust/verification/${b.id}`, { status: 'REJECTED', note: v.note }) },
      ]}
    />
  )
}

/* ================================================================ jobs */

const VISIBILITY = ['STANDARD', 'FEATURED', 'URGENT', 'SPONSORED']

const jobActions: RowAction<any>[] = [
  { label: 'Approve', icon: Check, success: 'Job approved and published', hidden: (j) => j.status !== 'PENDING_REVIEW', confirm: (j) => ({ title: `Approve “${j.title}”?`, body: 'It goes live and matching workers are alerted.', confirmLabel: 'Approve' }), run: (j) => api.patch(`/admin/jobs/${j.id}/status`, { status: 'OPEN' }) },
  { label: 'Reject', icon: X, variant: 'danger', success: 'Job rejected', hidden: (j) => j.status !== 'PENDING_REVIEW', confirm: { title: 'Reject this job?', danger: true, confirmLabel: 'Reject', fields: [{ name: 'reason', label: 'Reason sent to the client', type: 'textarea', required: true }] }, run: (j, v) => api.patch(`/admin/jobs/${j.id}/status`, { status: 'CANCELLED', reason: v.reason }) },
  { label: 'Restore', icon: Play, success: 'Job restored', hidden: (j) => j.status !== 'REPORTED', confirm: { title: 'Clear the report and put this job back live?', confirmLabel: 'Restore' }, run: (j) => api.patch(`/admin/jobs/${j.id}/status`, { status: 'OPEN', reason: 'Report reviewed' }) },
  { label: 'Take down', icon: Flag, variant: 'danger', success: 'Job taken down', hidden: (j) => !['OPEN', 'PENDING_REVIEW'].includes(j.status), confirm: { title: 'Take this job down?', danger: true, body: 'It is hidden from workers and marked Reported until you restore or close it.', confirmLabel: 'Take down', fields: [{ name: 'reason', label: 'Reason', type: 'textarea', required: true }] }, run: (j, v) => api.patch(`/admin/jobs/${j.id}/status`, { status: 'REPORTED', reason: v.reason }) },
  {
    label: 'Promote', icon: Star, variant: 'outline', success: 'Promotion updated', hidden: (j) => !['OPEN', 'PENDING_REVIEW'].includes(j.status),
    confirm: (j) => ({ title: 'Set promotion', body: 'Admin promotions are free. Choose Standard to remove a promotion.', fields: [
      { name: 'visibility', label: 'Visibility', type: 'select', required: true, options: opts(VISIBILITY), defaultValue: j.visibility || 'FEATURED' },
      { name: 'days', label: 'Days', type: 'number', min: 1, max: 90, defaultValue: 7 },
    ] }),
    run: (j, v) => api.patch(`/admin/jobs/${j.id}/promotion`, { visibility: v.visibility, days: v.days || 7 }),
  },
  { label: 'Close', icon: Ban, variant: 'danger', success: 'Job closed', hidden: (j) => ['COMPLETED', 'CANCELLED', 'ARCHIVED', 'IN_PROGRESS'].includes(j.status), confirm: { title: 'Close this job?', danger: true, confirmLabel: 'Close job', fields: [{ name: 'reason', label: 'Reason sent to the client', type: 'textarea' }] }, run: (j, v) => api.patch(`/admin/jobs/${j.id}/status`, { status: 'CANCELLED', reason: v.reason }) },
  { label: 'Archive', icon: Trash2, variant: 'outline', success: 'Archived', hidden: (j) => !['COMPLETED', 'CANCELLED'].includes(j.status), confirm: { title: 'Archive this job?', confirmLabel: 'Archive' }, run: (j) => api.patch(`/admin/jobs/${j.id}/status`, { status: 'ARCHIVED' }) },
]

export function AdminJobs({ title, description, params, filters }: { title: string; description?: string; params?: Record<string, unknown>; filters?: Filter[] }) {
  return (
    <ResourcePage
      title={title}
      description={description}
      endpoint="/admin/jobs"
      params={params}
      filters={filters}
      emptyIcon={ClipboardList}
      emptyTitle="No jobs here"
      columns={[
        { label: 'Job', primary: true, render: (j) => <JobCell job={j} /> },
        { label: 'Client', render: (j) => j.client?.fullName || '—' },
        { label: 'Budget', render: (j) => budget(j) },
        { label: 'Location', render: (j) => place(j), desktopOnly: true },
        { label: 'Status', render: (j) => <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}><StatusPill value={j.status} />{j.visibility && j.visibility !== 'STANDARD' && <StatusPill value="info" label={labelize(j.visibility)} />}</span> },
        { label: 'Posted', render: (j) => ago(j.publishedAt || j.createdAt), desktopOnly: true },
      ]}
      detail={(j) => [
        ['Reference', j.reference], ['Client', j.client ? `${j.client.fullName} (${j.client.email || j.client.phone || ''})` : '—'], ['Category', j.category?.name],
        ['Budget', budget(j)], ['Location', place(j)], ['Status', <StatusPill key="s" value={j.status} />], ['Visibility', `${labelize(j.visibility)}${j.promotionExpiresAt ? ` until ${date(j.promotionExpiresAt)}` : ''}`],
        ['Source', j.externalSource ? <>{labelize(j.externalSource)}{j.externalUrl && <> · <a className="link-btn" href={j.externalUrl} target="_blank" rel="noreferrer">original listing</a></>}</> : 'Posted on Trovia'],
        ['Description', <span key="d" style={{ whiteSpace: 'pre-wrap' }}>{j.description}</span>], ['Posted', dateTime(j.publishedAt || j.createdAt)],
      ]}
      actions={jobActions}
    />
  )
}

export const JOB_FILTERS: Filter[] = [
  { label: 'All', params: {} },
  { label: 'Open', params: { status: 'OPEN' } },
  { label: 'Pending', params: { status: 'PENDING_REVIEW' } },
  { label: 'In progress', params: { status: 'IN_PROGRESS' } },
  { label: 'Completed', params: { status: 'COMPLETED' } },
  { label: 'Cancelled', params: { status: 'CANCELLED' } },
  { label: 'Drafts', params: { status: 'DRAFT' } },
]

export function AdminApplications() {
  return (
    <ResourcePage
      title="Job applications"
      description="Every application across the platform."
      endpoint="/admin/applications"
      filters={[
        { label: 'All', params: {} },
        ...['SUBMITTED', 'SHORTLISTED', 'INTERVIEW', 'ACCEPTED', 'REJECTED', 'WITHDRAWN'].map((s) => ({ label: labelize(s), params: { status: s } })),
      ]}
      emptyIcon={ClipboardList}
      columns={[
        { label: 'Worker', primary: true, render: (a) => <UserCell user={a.worker} /> },
        { label: 'Job', render: (a) => <JobCell job={a.job} sub={a.job?.client?.fullName} /> },
        { label: 'Offer', render: (a) => a.proposedAmount ? naira(a.proposedAmount) : budget(a.job) },
        { label: 'Status', render: (a) => <StatusPill value={a.status} /> },
        { label: 'Applied', render: (a) => ago(a.createdAt), desktopOnly: true },
      ]}
      detail={(a) => [['Worker', a.worker?.fullName], ['Job', a.job?.title], ['Client', a.job?.client?.fullName], ['Offer', a.proposedAmount ? naira(a.proposedAmount) : '—'], ['Cover letter', <span key="c" style={{ whiteSpace: 'pre-wrap' }}>{a.coverLetter || '—'}</span>], ['Status', <StatusPill key="s" value={a.status} />], ['Applied', dateTime(a.createdAt)]]}
    />
  )
}

/* ================================================================ locations */

type Level = 'states' | 'lgas' | 'wards' | 'communities'
const LEVEL_LABEL: Record<Level, string> = { states: 'States', lgas: 'LGAs', wards: 'Wards', communities: 'Communities' }

function useList(path: string | null) {
  const r = useApi<any[]>(path)
  return { ...r, items: itemsOf<any>(r.data) }
}

/** States → LGAs → wards → communities, with add and remove at the chosen level. */
export function AdminLocations({ level }: { level: Level }) {
  const [stateId, setStateId] = useState('')
  const [lgaId, setLgaId] = useState('')
  const [wardId, setWardId] = useState('')
  const states = useList('/locations/states')
  const lgas = useList(level !== 'states' && stateId ? `/locations/states/${stateId}/lgas` : null)
  const wards = useList((level === 'wards' || level === 'communities') && lgaId ? `/locations/lgas/${lgaId}/wards` : null)

  const parent = { states: 'root', lgas: stateId, wards: lgaId, communities: wardId }[level]
  const endpoint = { states: '/locations/states', lgas: stateId ? `/locations/states/${stateId}/lgas` : null, wards: lgaId ? `/locations/lgas/${lgaId}/wards` : null, communities: wardId ? `/locations/wards/${wardId}/communities` : null }[level]
  const [key, setKey] = useState(0)

  const add = async () => {
    const fields: any[] = [{ name: 'name', label: 'Name', required: true }, { name: 'code', label: 'Code', required: level === 'states', hint: level === 'states' ? 'Two or three letters, e.g. LA' : 'Optional' }]
    if (level === 'communities') fields.push({ name: 'latitude', label: 'Latitude', type: 'number', step: 0.000001 }, { name: 'longitude', label: 'Longitude', type: 'number', step: 0.000001, hint: 'Needed for GPS location checks' })
    const parentKey = { states: null, lgas: 'stateId', wards: 'lgaId', communities: 'wardId' }[level]
    const ok = await ask({
      title: `Add ${LEVEL_LABEL[level].replace(/s$/, '').replace('LGA', 'LGA')}`,
      fields,
      confirmLabel: 'Add',
      onSubmit: (v) => api.post(`/locations/${level}`, { ...v, ...(parentKey ? { [parentKey]: parent } : {}) }),
    })
    if (ok) { toast.success('Added'); setKey(key + 1) }
  }

  const select = (label: string, value: string, set: (v: string) => void, list: any[], loading: boolean, disabled = false) => (
    <label className="field" style={{ flex: '1 1 200px' }}>
      <span className="field-label">{label}</span>
      <select className="input" value={value} disabled={disabled || loading} onChange={(e) => set(e.target.value)}>
        <option value="">{loading ? 'Loading…' : `Choose ${label.toLowerCase()}`}</option>
        {list.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
      </select>
    </label>
  )

  const pickers = level !== 'states' && (
    <Panel>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        {select('State', stateId, (v) => { setStateId(v); setLgaId(''); setWardId('') }, states.items, states.loading)}
        {(level === 'wards' || level === 'communities') && select('LGA', lgaId, (v) => { setLgaId(v); setWardId('') }, lgas.items, lgas.loading, !stateId)}
        {level === 'communities' && select('Ward', wardId, setWardId, wards.items, wards.loading, !lgaId)}
      </div>
    </Panel>
  )

  return (
    <div>
      <PageHeader
        title={LEVEL_LABEL[level]}
        description={level === 'communities' ? 'Communities (polling units) are the smallest area. Workers and jobs are matched by community and its coordinates.' : `Nigeria’s ${LEVEL_LABEL[level].toLowerCase()} used for sign-up, job posting and matching.`}
        actions={<button className="btn btn-primary" disabled={!parent} onClick={add}><Plus /> Add</button>}
      />
      {pickers}
      {!endpoint ? (
        <Panel><EmptyState icon={Globe} title={`Choose a ${level === 'lgas' ? 'state' : level === 'wards' ? 'state and LGA' : 'state, LGA and ward'}`} body="The list loads once you pick where to look." /></Panel>
      ) : (
        <ResourcePage
          key={`${endpoint}-${key}`}
          header={false}
          title={LEVEL_LABEL[level]}
          endpoint={endpoint}
          paged={false}
          pageSize={50}
          clientSearch={(x) => `${x.name} ${x.code || ''}`}
          columns={[
            { label: 'Name', primary: true, render: (x) => <b>{x.name}</b> },
            { label: 'Code', render: (x) => x.code || '—' },
            ...(level === 'communities' ? [{ label: 'Coordinates', render: (x: any) => x.latitude != null ? `${Number(x.latitude).toFixed(4)}, ${Number(x.longitude).toFixed(4)}` : <span className="muted">Missing</span> }] : []),
          ]}
          actions={[{
            label: 'Remove', icon: Trash2, variant: 'danger', success: 'Removed',
            confirm: (x) => ({ title: `Remove ${x.name}?`, danger: true, body: 'This only works when nothing (people, jobs or smaller areas) uses it.', confirmLabel: 'Remove' }),
            run: (x) => api.delete(`/locations/${level}/${x.id}`),
          }]}
        />
      )}
    </div>
  )
}

export function AdminLocationLogs() {
  return (
    <ResourcePage
      title="Location verification logs"
      description="The latest GPS location check for each member."
      endpoint="/admin/location-logs"
      filters={[{ label: 'All', params: {} }, { label: 'Verified', params: { verified: 'true' } }, { label: 'Not verified', params: { verified: 'false' } }]}
      columns={[
        { label: 'Member', primary: true, render: (u) => <UserCell user={u} /> },
        { label: 'Community', render: (u) => [u.community?.name, u.lga?.name, u.state?.name].filter(Boolean).join(', ') || '—' },
        { label: 'Result', render: (u) => <StatusPill value={u.locationVerified ? 'VERIFIED' : 'FAILED'} label={u.locationVerified ? 'Verified' : 'Not verified'} /> },
        { label: 'Checked', render: (u) => dateTime(u.lastLocationCheckAt) },
      ]}
      emptyIcon={Globe}
      emptyTitle="No location checks yet"
    />
  )
}

/* ================================================================ categories */

const CATEGORY_TYPES = ['ARTISAN', 'DOMESTIC', 'PROFESSIONAL', 'MANUAL', 'CREATIVE']
const slugify = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export function AdminCategories({ mode = 'all' }: { mode?: 'all' | 'sub' | 'featured' }) {
  const all = useApi<any[]>('/categories')
  const parents = (all.data || []).filter((c) => !c.parentId)
  const nameOf = (id?: string) => (all.data || []).find((c) => c.id === id)?.name
  const [key, setKey] = useState(0)

  const fields = (c?: any) => [
    { name: 'name', label: 'Name', required: true, defaultValue: c?.name },
    ...(c ? [] : [{ name: 'type', label: 'Type', type: 'select' as const, required: true, options: opts(CATEGORY_TYPES), defaultValue: 'ARTISAN' }]),
    ...(c || mode !== 'sub' ? [] : [{ name: 'parentId', label: 'Parent category', type: 'select' as const, required: true, options: parents.map((p) => ({ value: p.id, label: p.name })) }]),
    { name: 'description', label: 'Description', type: 'textarea' as const, defaultValue: c?.description },
    { name: 'icon', label: 'Icon name', placeholder: 'e.g. wrench', hint: 'A Lucide icon name, optional', defaultValue: c?.icon },
    { name: 'isFeatured', label: 'Feature on the home page and search', type: 'checkbox' as const, defaultValue: c ? c.isFeatured : mode === 'featured' },
  ]

  const create = async () => {
    const ok = await ask({
      title: mode === 'sub' ? 'Add subcategory' : 'Add category',
      fields: fields(),
      confirmLabel: 'Add',
      onSubmit: (v) => api.post('/categories', { ...v, slug: slugify(v.name), parentId: v.parentId || undefined, description: v.description || undefined, icon: v.icon || undefined }),
    })
    if (ok) { toast.success('Category added'); setKey(key + 1); all.reload() }
  }

  return (
    <ResourcePage
      key={key}
      title={mode === 'sub' ? 'Subcategories' : mode === 'featured' ? 'Featured categories' : 'Job categories'}
      description={mode === 'featured' ? 'Featured categories appear first in search and on the home page.' : mode === 'sub' ? 'Narrower categories that sit under a main category.' : 'The categories clients choose when they post a job.'}
      endpoint="/categories"
      params={mode === 'featured' ? { featured: 'true' } : undefined}
      paged={false}
      pageSize={30}
      clientSearch={(c) => `${c.name} ${c.type}`}
      primaryAction={mode === 'featured' ? undefined : { label: mode === 'sub' ? 'Add subcategory' : 'Add category', onClick: create }}
      filters={mode === 'all' ? [{ label: 'All', params: {} }, ...CATEGORY_TYPES.map((t) => ({ label: labelize(t), params: { type: t } }))] : undefined}
      emptyTitle={mode === 'featured' ? 'No featured categories' : mode === 'sub' ? 'No subcategories yet' : 'No categories yet'}
      emptyBody={mode === 'featured' ? 'Open a category and choose Feature.' : undefined}
      columns={[
        { label: 'Category', primary: true, render: (c) => <span className="cell-title"><b>{c.name}</b><small>{c.parentId ? `Under ${nameOf(c.parentId) || '—'}` : c.slug}</small></span> },
        { label: 'Type', render: (c) => labelize(c.type) },
        { label: 'Featured', render: (c) => c.isFeatured ? <StatusPill value="active" label="Featured" /> : <span className="muted">No</span> },
      ]}
      filterRows={mode === 'sub' ? (c: any) => !!c.parentId : undefined}
      actions={[
        { label: 'Feature', icon: Star, hidden: (c) => c.isFeatured, success: 'Featured', run: (c) => api.patch(`/categories/${c.id}`, { isFeatured: true }) },
        { label: 'Unfeature', icon: Star, variant: 'outline', hidden: (c) => !c.isFeatured, success: 'No longer featured', run: (c) => api.patch(`/categories/${c.id}`, { isFeatured: false }) },
        { label: 'Edit', variant: 'outline', success: 'Saved', confirm: (c) => ({ title: `Edit ${c.name}`, fields: fields(c), confirmLabel: 'Save' }), run: (c, v) => api.patch(`/categories/${c.id}`, { name: v.name, description: v.description || undefined, icon: v.icon || undefined, isFeatured: !!v.isFeatured }) },
        { label: 'Delete', icon: Trash2, variant: 'danger', success: 'Deleted', confirm: (c) => ({ title: `Delete ${c.name}?`, danger: true, body: 'Only possible when no jobs or skills use it.', confirmLabel: 'Delete' }), run: (c) => api.delete(`/categories/${c.id}`) },
      ]}
    />
  )
}

export function AdminSkills() {
  const cats = useApi<any[]>('/categories')
  const [key, setKey] = useState(0)
  const add = async () => {
    const ok = await ask({
      title: 'Add skill',
      fields: [
        { name: 'name', label: 'Skill', required: true, placeholder: 'e.g. Solar panel installation' },
        { name: 'categoryId', label: 'Category', type: 'select', options: (cats.data || []).map((c) => ({ value: c.id, label: c.name })) },
      ],
      confirmLabel: 'Add',
      onSubmit: (v) => api.post('/categories/skills', { name: v.name, categoryId: v.categoryId || undefined }),
    })
    if (ok) { toast.success('Skill added'); setKey(key + 1) }
  }
  return (
    <ResourcePage
      key={key}
      title="Skills management"
      description="Skills workers list on their profile and clients require on jobs."
      endpoint="/categories/skills"
      paged={false}
      pageSize={40}
      clientSearch={(s) => `${s.name} ${s.category?.name || ''}`}
      primaryAction={{ label: 'Add skill', onClick: add }}
      columns={[
        { label: 'Skill', primary: true, render: (s) => <b>{s.name}</b> },
        { label: 'Category', render: (s) => s.category?.name || '—' },
      ]}
      actions={[{ label: 'Delete', icon: Trash2, variant: 'danger', success: 'Skill deleted', confirm: (s) => ({ title: `Delete ${s.name}?`, danger: true, body: 'Workers who list it lose it from their profile.', confirmLabel: 'Delete' }), run: (s) => api.delete(`/categories/skills/${s.id}`) }]}
    />
  )
}

/* ================================================================ matching */

export function AdminMatchingActivity() {
  return (
    <ResourcePage
      title="Matching activity"
      description="Supply, demand and how applications turn into hires."
      endpoint="/matching/activity"
      search={false}
      metrics={(d) => [
        { label: 'Open jobs', value: num(d.stats?.openJobs), icon: ClipboardList },
        { label: 'Available workers', value: num(d.stats?.availableWorkers), hint: `${(d.stats?.workersPerJob ?? 0).toFixed(1)} per open job`, icon: Users },
        { label: 'Applications (7 days)', value: num(d.stats?.applications7d), icon: Send },
        { label: 'Hire rate (7 days)', value: pct(d.stats?.acceptRate, 1), hint: `${num(d.stats?.accepted7d)} hired`, icon: CheckCircle2 },
      ]}
      columns={[
        { label: 'Worker', primary: true, render: (a) => <UserCell user={a.worker} sub={a.worker?.lga?.name} /> },
        { label: 'Job', render: (a) => <JobCell job={a.job} sub={[a.job?.category?.name, a.job?.lga?.name].filter(Boolean).join(' · ')} /> },
        { label: 'Same area', render: (a) => a.worker?.lga?.id && a.worker?.lga?.id === a.job?.lga?.id ? <StatusPill value="active" label="Same LGA" /> : <span className="muted">No</span>, desktopOnly: true },
        { label: 'Status', render: (a) => <StatusPill value={a.status} /> },
        { label: 'When', render: (a) => ago(a.createdAt), desktopOnly: true },
      ]}
      emptyIcon={Activity}
      emptyTitle="No applications yet"
    />
  )
}

export function AdminRecommendations() {
  const { data, loading, error, reload } = useApi<any[]>('/matching/suggested-workers', { limit: 24 })
  return (
    <div>
      <PageHeader title="AI recommendations" description="The workers the matching engine puts forward most: available, highly rated and active. Tune the weights in Matching configuration." actions={<Link className="btn btn-outline" href="/admin/matching/config">Configure <ArrowRight /></Link>} />
      <SettingsGroup header={false} title="How matches are scored" keys={['matching.weights', 'matching.minimumScore']} />
      <Panel title="Top recommended workers">
        {error ? <ErrorState message={error} onRetry={reload} /> : loading && !data ? <Loading /> : !data?.length ? <EmptyState icon={Users} title="No available workers yet" /> : (
          <div className="list-rows">
            {data.map((w: any) => (
              <div key={w.id} className="list-row">
                <PersonCell name={w.fullName} src={w.avatarUrl} sub={[w.workerProfile?.headline, place(w)].filter(Boolean).join(' · ')} />
                <span className="grow" />
                <span style={{ display: 'grid', justifyItems: 'end' }}>
                  <Stars value={w.workerProfile?.averageRating} />
                  <small className="muted">{num(w.workerProfile?.completedJobs ?? 0)} jobs done</small>
                </span>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  )
}

export function AdminSavedSearches() {
  return (
    <ResourcePage
      title="Saved searches & alerts"
      description="Searches workers saved. Members with alerts on are notified when a matching job is posted."
      endpoint="/admin/saved-searches"
      columns={[
        { label: 'Search', primary: true, render: (s) => <span className="cell-title"><b>{s.name || s.query || 'Untitled'}</b><small>{s.query}</small></span> },
        { label: 'Member', render: (s) => s.user?.fullName || '—' },
        { label: 'Alerts', render: (s) => <StatusPill value={s.alertsEnabled ? 'active' : 'inactive'} label={s.alertsEnabled ? 'On' : 'Off'} /> },
        { label: 'Saved', render: (s) => date(s.createdAt), desktopOnly: true },
      ]}
      detail={(s) => [['Name', s.name], ['Keywords', s.query], ['Filters', Object.entries(s.filters || {}).map(([k, v]) => `${labelize(k)}: ${v}`).join(', ') || 'None'], ['Member', s.user?.fullName], ['Alerts', s.alertsEnabled ? 'On' : 'Off'], ['Saved', dateTime(s.createdAt)]]}
      emptyTitle="No saved searches yet"
      actions={[{ label: 'Delete', icon: Trash2, variant: 'danger', success: 'Saved search deleted', confirm: (s) => ({ title: 'Delete this saved search?', danger: true, confirmLabel: 'Delete' }), run: (s) => api.delete(`/admin/saved-searches/${s.id}`) }]}
    />
  )
}

/* ================================================================ communication */

export function AdminThreads() {
  return (
    <ResourcePage
      title="Messages monitoring"
      description="Conversation activity between clients and workers. Message content stays private; open a report to investigate a specific conversation."
      endpoint="/admin/threads"
      metrics={(d) => [
        { label: 'Conversations', value: num(d.totals?.threads), icon: MessageCircle },
        { label: 'Messages sent', value: num(d.totals?.messages), icon: Send },
        { label: 'Last 24 hours', value: num(d.totals?.last24h), icon: Clock },
      ]}
      columns={[
        { label: 'Client', primary: true, render: (t) => <UserCell user={t.client} /> },
        { label: 'Worker', render: (t) => t.worker?.fullName || '—' },
        { label: 'Job', render: (t) => t.job?.title || <span className="muted">General</span> },
        { label: 'Messages', render: (t) => num(t.messageCount) },
        { label: 'Last activity', render: (t) => t.lastMessageAt ? ago(t.lastMessageAt) : '—' },
      ]}
      emptyIcon={MessageCircle}
      emptyTitle="No conversations yet"
      actions={[{ label: 'Delete', icon: Trash2, variant: 'danger', success: 'Conversation deleted', confirm: (t) => ({ title: 'Delete this conversation?', danger: true, body: 'All messages in it are removed.', confirmLabel: 'Delete' }), run: (t) => api.delete(`/admin/threads/${t.id}`) }]}
    />
  )
}

export function AdminAnnouncements({ channel = 'in_app' }: { channel?: 'in_app' | 'push' }) {
  const [key, setKey] = useState(0)
  const send = async () => {
    const out = await ask({
      title: channel === 'push' ? 'Send a push notification' : 'New announcement',
      icon: Megaphone,
      body: 'Sends an in-app notification and an email to everyone in the audience.',
      fields: [
        { name: 'audience', label: 'Send to', type: 'select', required: true, options: [{ value: 'ALL', label: 'Everyone' }, { value: 'WORKERS', label: 'Artisans / workers' }, { value: 'CLIENTS', label: 'Clients' }, { value: 'APPRENTICES', label: 'Apprentices' }, { value: 'ADMINS', label: 'Admins' }], defaultValue: 'ALL' },
        { name: 'title', label: 'Title', required: true },
        { name: 'body', label: 'Message', type: 'textarea', required: true },
      ],
      confirmLabel: 'Send',
      onSubmit: async (v) => {
        const r: any = await api.post('/admin/announcements', { ...v, channel })
        toast.success(`Sent to ${num(r.sent)} ${r.sent === 1 ? 'person' : 'people'} in the app and ${num(r.emailed)} by email`)
      },
    })
    if (out) setKey(key + 1)
  }
  return (
    <ResourcePage
      key={key}
      title={channel === 'push' ? 'Push notifications' : 'Announcements'}
      description="Send a message to clients, artisans, apprentices or everyone. It goes to their in-app notifications and their email."
      endpoint="/admin/announcements"
      search={false}
      primaryAction={{ label: channel === 'push' ? 'Send push' : 'New announcement', onClick: send, icon: Megaphone }}
      columns={[
        { label: 'Announcement', primary: true, render: (a) => <span className="cell-title"><b>{a.metadata?.title}</b><small>{a.metadata?.body}</small></span> },
        { label: 'Audience', render: (a) => labelize(a.metadata?.audience) },
        { label: 'Channel', render: (a) => a.metadata?.channel === 'push' ? 'Push' : 'In-app', desktopOnly: true },
        { label: 'Reached', render: (a) => num(a.metadata?.sent) },
        { label: 'Sent', render: (a) => <>{ago(a.createdAt)}<small className="muted" style={{ display: 'block' }}>{a.actor?.fullName}</small></> },
      ]}
      detail={(a) => [['Title', a.metadata?.title], ['Message', <span key="b" style={{ whiteSpace: 'pre-wrap' }}>{a.metadata?.body}</span>], ['Audience', labelize(a.metadata?.audience)], ['Reached', num(a.metadata?.sent)], ['Sent by', a.actor?.fullName], ['Sent', dateTime(a.createdAt)]]}
      emptyIcon={Megaphone}
      emptyTitle="Nothing sent yet"
    />
  )
}

/* ================================================================ reports, disputes, reviews */

export function AdminReports({ title = 'Reports', description = 'What members have flagged: jobs, profiles, reviews and messages.', targetType, filters }: { title?: string; description?: string; targetType?: string; filters?: Filter[] }) {
  return (
    <ResourcePage
      title={title}
      description={description}
      endpoint="/admin/reports"
      params={targetType ? { targetType } : undefined}
      filters={filters || [
        { label: 'Open', params: { status: 'OPEN' } },
        { label: 'Reviewed', params: { status: 'REVIEWED' } },
        { label: 'Actioned', params: { status: 'ACTIONED' } },
        { label: 'Dismissed', params: { status: 'DISMISSED' } },
        { label: 'All', params: {} },
      ]}
      emptyIcon={Flag}
      emptyTitle="No reports"
      columns={[
        { label: 'Reason', primary: true, render: (r) => <span className="cell-title"><b>{r.reason}</b><small>{labelize(r.targetType)}</small></span> },
        { label: 'Reported by', render: (r) => r.reporter?.fullName || '—' },
        { label: 'Status', render: (r) => <StatusPill value={r.status} /> },
        { label: 'When', render: (r) => ago(r.createdAt) },
      ]}
      detail={(r) => [['Reason', r.reason], ['Details', <span key="d" style={{ whiteSpace: 'pre-wrap' }}>{r.details || '—'}</span>], ['About', `${labelize(r.targetType)} ${r.targetId}`], ['Reported by', r.reporter ? `${r.reporter.fullName} (${r.reporter.email || r.reporter.phone || ''})` : '—'], ['Status', <StatusPill key="s" value={r.status} />], ['When', dateTime(r.createdAt)]]}
      actions={[
        ...(['JOB', 'Job', 'job'].includes(String(targetType)) || !targetType ? [{
          label: 'Take job down', icon: Flag, variant: 'danger' as const, success: 'Job taken down and report actioned',
          hidden: (r: any) => String(r.targetType).toUpperCase() !== 'JOB' || r.status !== 'OPEN',
          confirm: { title: 'Take the reported job down?', danger: true, confirmLabel: 'Take down', fields: [{ name: 'note', label: 'Reason sent to the client', type: 'textarea' as const, required: true }] },
          run: async (r: any, v: any) => { await api.patch(`/admin/jobs/${r.targetId}/status`, { status: 'REPORTED', reason: v.note }); await api.patch(`/admin/reports/${r.id}`, { status: 'ACTIONED', note: v.note }) },
        }] : []),
        {
          label: 'Suspend user', icon: Ban, variant: 'danger', success: 'User suspended and report actioned',
          hidden: (r) => String(r.targetType).toUpperCase() !== 'USER' || r.status !== 'OPEN',
          confirm: { title: 'Suspend the reported member?', danger: true, confirmLabel: 'Suspend', fields: [{ name: 'note', label: 'Reason', type: 'textarea', required: true }] },
          run: async (r, v) => { await api.patch(`/admin/users/${r.targetId}/status`, { status: 'SUSPENDED', reason: v.note }); await api.patch(`/admin/reports/${r.id}`, { status: 'ACTIONED', note: v.note }) },
        },
        { label: 'Mark actioned', icon: Check, success: 'Marked actioned', hidden: (r) => r.status === 'ACTIONED', confirm: { title: 'Mark as actioned', fields: [{ name: 'note', label: 'What did you do?', type: 'textarea' }], confirmLabel: 'Save' }, run: (r, v) => api.patch(`/admin/reports/${r.id}`, { status: 'ACTIONED', note: v.note }) },
        { label: 'Mark reviewed', variant: 'outline', success: 'Marked reviewed', hidden: (r) => r.status !== 'OPEN', run: (r) => api.patch(`/admin/reports/${r.id}`, { status: 'REVIEWED' }) },
        { label: 'Dismiss', icon: X, variant: 'outline', success: 'Dismissed', hidden: (r) => r.status === 'DISMISSED', confirm: { title: 'Dismiss this report?', fields: [{ name: 'note', label: 'Note (optional)', type: 'textarea' }], confirmLabel: 'Dismiss' }, run: (r, v) => api.patch(`/admin/reports/${r.id}`, { status: 'DISMISSED', note: v.note }) },
      ]}
    />
  )
}

export function AdminModeration() {
  return (
    <div>
      <AdminReports title="Moderation queue" description="Open reports waiting for a decision, and the rules that screen new jobs." filters={[{ label: 'Open', params: { status: 'OPEN' } }]} />
      <div style={{ marginTop: 16 }}>
        <SettingsGroup header={false} title="Automatic screening" description="Applied to every new or edited job." keys={['moderation.requireJobApproval', 'moderation.blockedWords']} />
      </div>
    </div>
  )
}

export function AdminDisputes() {
  return (
    <ResourcePage
      title="Dispute resolution"
      description="Disagreements between clients and workers about a job or payment."
      endpoint="/admin/disputes"
      filters={[
        { label: 'Open', params: { status: 'OPEN' } },
        { label: 'Under review', params: { status: 'UNDER_REVIEW' } },
        { label: 'Resolved', params: { status: 'RESOLVED' } },
        { label: 'Closed', params: { status: 'CLOSED' } },
        { label: 'All', params: {} },
      ]}
      emptyIcon={Scale}
      emptyTitle="No disputes"
      columns={[
        { label: 'Dispute', primary: true, render: (d) => <span className="cell-title"><b>{d.reason}</b><small>{d.reference} · {d.job?.title || 'No job'}</small></span> },
        { label: 'Opened by', render: (d) => d.openedBy?.fullName || '—' },
        { label: 'Against', render: (d) => d.against?.fullName || '—' },
        { label: 'Status', render: (d) => <StatusPill value={d.status} /> },
        { label: 'Opened', render: (d) => ago(d.createdAt), desktopOnly: true },
      ]}
      detail={(d) => [['Reference', d.reference], ['Job', d.job?.title], ['Opened by', d.openedBy?.fullName], ['Against', d.against?.fullName], ['Reason', d.reason], ['Description', <span key="x" style={{ whiteSpace: 'pre-wrap' }}>{d.description || '—'}</span>], ['Status', <StatusPill key="s" value={d.status} />], ['Resolution', d.resolution], ['Opened', dateTime(d.createdAt)], ['Resolved', d.resolvedAt ? dateTime(d.resolvedAt) : '—']]}
      actions={[
        { label: 'Start review', icon: Eye, variant: 'outline', success: 'Under review', hidden: (d) => d.status !== 'OPEN', run: (d) => api.patch(`/admin/disputes/${d.id}`, { status: 'UNDER_REVIEW', resolution: 'An admin is reviewing this dispute.' }) },
        { label: 'Resolve', icon: Check, success: 'Dispute resolved; both sides notified', hidden: (d) => ['RESOLVED', 'CLOSED'].includes(d.status), confirm: { title: 'Resolve dispute', body: 'Both people get your decision. Use Wallet and Jobs actions to move money (refund or release escrow) if needed.', fields: [{ name: 'resolution', label: 'Decision', type: 'textarea', required: true }], confirmLabel: 'Resolve' }, run: (d, v) => api.patch(`/admin/disputes/${d.id}`, { status: 'RESOLVED', resolution: v.resolution }) },
        { label: 'Close', icon: X, variant: 'outline', success: 'Dispute closed', hidden: (d) => d.status === 'CLOSED', confirm: { title: 'Close without a ruling?', fields: [{ name: 'resolution', label: 'Note', type: 'textarea' }], confirmLabel: 'Close' }, run: (d, v) => api.patch(`/admin/disputes/${d.id}`, { status: 'CLOSED', resolution: v.resolution || undefined }) },
      ]}
    />
  )
}

export function AdminReviews() {
  return (
    <ResourcePage
      title="Reviews & ratings"
      description="Every review left after a completed job. Remove reviews that break the rules; ratings are recalculated."
      endpoint="/reviews/admin/all"
      filters={[{ label: 'All', params: {} }, ...[1, 2, 3, 4, 5].map((n) => ({ label: `${n} ★`, params: { rating: n } }))]}
      emptyIcon={Star}
      emptyTitle="No reviews yet"
      columns={[
        { label: 'Review', primary: true, render: (r) => <span className="cell-title"><Stars value={r.rating} /><small>{r.comment || 'No comment'}</small></span> },
        { label: 'From', render: (r) => r.reviewer?.fullName || '—' },
        { label: 'About', render: (r) => r.reviewee?.fullName || '—' },
        { label: 'Job', render: (r) => r.job?.title || '—', desktopOnly: true },
        { label: 'When', render: (r) => ago(r.createdAt), desktopOnly: true },
      ]}
      actions={[{ label: 'Remove review', icon: Trash2, variant: 'danger', success: 'Review removed', confirm: { title: 'Remove this review?', danger: true, body: 'The member’s rating is recalculated without it.', confirmLabel: 'Remove' }, run: (r) => api.delete(`/reviews/admin/${r.id}`) }]}
    />
  )
}

/* ================================================================ finance */

export function AdminTransactions({ title = 'Transactions', description = 'Every payment on the platform.', type, filters }: { title?: string; description?: string; type?: string; filters?: Filter[] }) {
  return (
    <ResourcePage
      title={title}
      description={description}
      endpoint="/admin/transactions"
      params={type ? { type } : undefined}
      above={type && FOCUS[type] ? <FinanceSummary focus={FOCUS[type]} /> : undefined}
      filters={filters || [
        { label: 'All', params: {} },
        { label: 'Successful', params: { status: 'SUCCESS' } },
        { label: 'Pending', params: { status: 'PENDING' } },
        { label: 'Failed', params: { status: 'FAILED' } },
        { label: 'Refunded', params: { status: 'REFUNDED' } },
      ]}
      emptyIcon={Wallet}
      emptyTitle="No transactions"
      columns={[
        { label: 'Transaction', primary: true, render: (t) => <span className="cell-title"><b>{txLabel(t.type)}</b><small>{t.reference}</small></span> },
        { label: 'Member', render: (t) => t.user?.fullName || '—' },
        { label: 'Job', render: (t) => t.job?.title || '—', desktopOnly: true },
        { label: 'Amount', align: 'right', render: (t) => <TxAmount tx={t} perspective="platform" /> },
        { label: 'Status', render: (t) => <StatusPill value={t.status} /> },
        { label: 'Date', render: (t) => dateTime(t.createdAt), desktopOnly: true },
      ]}
      detail={(t) => [['Type', txLabel(t.type)], ['Reference', t.reference], ['Amount', naira(t.amount)], ['Member', t.user ? `${t.user.fullName} (${t.user.email || t.user.phone || ''})` : '—'], ['Job', t.job?.title], ['Description', t.description], ['Provider reference', t.providerRef], ['Status', <StatusPill key="s" value={t.status} />], ['Date', dateTime(t.createdAt)]]}
      actions={[
        {
          label: 'Approve deposit', icon: Check, variant: 'primary', success: 'Deposit approved and wallet credited',
          hidden: (t: any) => !(t.type === 'DEPOSIT' && t.status === 'PENDING' && t.provider === 'manual'),
          confirm: (t: any) => ({ title: `Approve ${naira(t.amount)} top-up for ${t.user?.fullName}?`, body: 'This credits their wallet.', confirmLabel: 'Approve' }),
          run: (t: any) => api.post(`/admin/transactions/${t.id}/approve-deposit`, {}),
        },
      ]}
    />
  )
}

const FOCUS: Record<string, 'commission' | 'withdrawals' | 'deposits' | 'promotions' | 'subscriptions'> = { COMMISSION: 'commission', WITHDRAWAL: 'withdrawals', DEPOSIT: 'deposits', FEATURED_LISTING: 'promotions', SUBSCRIPTION: 'subscriptions' }

function useFinance() {
  return useApi<any>('/admin/finance')
}

export function FinanceSummary({ focus }: { focus: 'commission' | 'withdrawals' | 'deposits' | 'promotions' | 'subscriptions' }) {
  const { data: f } = useFinance()
  const m: Record<string, any[]> = {
    commission: [
      { label: 'Commission earned', value: naira(f?.revenue?.commission), icon: TrendingUp },
      { label: 'Fee rate', value: f ? `${formatSetting('fees.commissionRate', f.rates.commissionRate)} / ${formatSetting('fees.reducedCommissionRate', f.rates.reducedCommissionRate)}` : '—', hint: 'Free plan / paid plans', icon: Gauge, href: '/admin/finance/payment-settings' },
      { label: 'Escrow held now', value: naira(f?.flows?.escrowHeld), icon: Landmark },
    ],
    withdrawals: [
      { label: 'Paid out', value: naira(f?.flows?.withdrawals), hint: `${num(f?.flows?.withdrawalCount)} payouts`, icon: Landmark },
      { label: 'Pending', value: naira(f?.flows?.pendingWithdrawals), icon: Clock },
      { label: 'Failed', value: num(f?.flows?.failedWithdrawals), icon: AlertTriangle, tone: f?.flows?.failedWithdrawals ? 'alert' : 'default' },
    ],
    deposits: [
      { label: 'Wallet top-ups', value: naira(f?.flows?.deposits), hint: `${num(f?.flows?.depositCount)} payments`, icon: Wallet },
      { label: 'Pending', value: naira(f?.flows?.pendingDeposits), icon: Clock },
      { label: 'Money in wallets', value: naira(f?.flows?.walletBalances), icon: Landmark },
    ],
    promotions: [
      { label: 'Promotion revenue', value: naira(f?.revenue?.promotions), icon: Star },
      { label: 'Total revenue', value: naira(f?.revenue?.total), icon: TrendingUp },
    ],
    subscriptions: [
      { label: 'Subscription revenue', value: naira(f?.revenue?.subscriptions), icon: TrendingUp },
      { label: 'Total revenue', value: naira(f?.revenue?.total), icon: Wallet },
    ],
  }
  return <div style={{ marginBottom: 20 }}><MetricGrid loading={!f} metrics={m[focus]} /></div>
}

export function AdminRevenue() {
  const { data: f, error, reload } = useFinance()
  return (
    <div>
      <PageHeader title="Revenue reports" description="What Trovia earns, and how money moves through wallets and escrow." />
      {error && <ErrorState message={error} onRetry={reload} />}
      <MetricGrid loading={!f} metrics={[
        { label: 'Total revenue', value: naira(f?.revenue?.total), icon: TrendingUp },
        { label: 'Commission', value: naira(f?.revenue?.commission), icon: Gauge, href: '/admin/finance/commissions' },
        { label: 'Subscriptions', value: naira(f?.revenue?.subscriptions), icon: Users, href: '/admin/finance/subscriptions' },
        { label: 'Promotions', value: naira(f?.revenue?.promotions), icon: Star, href: '/admin/finance/featured-listings' },
      ]} />
      <div style={{ height: 16 }} />
      <Panel title="Revenue by month" description="Last 12 months">
        {!f ? <Loading rows={3} /> : (
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={f.series} margin={{ top: 8, right: 4, left: -8, bottom: 0 }}>
                <CartesianGrid stroke="#eef3f3" vertical={false} />
                <XAxis dataKey="label" {...axis} />
                <YAxis {...axis} tickFormatter={(v) => nairaShort(v)} width={56} />
                <Tooltip formatter={(v: any, n: any) => [naira(v), n]} contentStyle={chartTip} cursor={{ fill: 'rgba(0,128,128,.06)' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="commission" name="Commission" stackId="r" fill="#009788" maxBarSize={36} />
                <Bar dataKey="subscriptions" name="Subscriptions" stackId="r" fill="#4db6ac" maxBarSize={36} />
                <Bar dataKey="promotions" name="Promotions" stackId="r" fill="#f29d38" radius={[6, 6, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Panel>
      <Panel title="Money flows" description="All time">
        {!f ? <Loading rows={4} /> : (
          <DetailList rows={[
            ['Escrow funded by clients', naira(f.flows.escrowDeposited)],
            ['Released to workers', naira(f.flows.escrowReleased)],
            ['Refunded to clients', naira(f.flows.refunds)],
            ['Held in escrow now', <b key="h">{naira(f.flows.escrowHeld)}</b>],
            ['Wallet top-ups', `${naira(f.flows.deposits)} (${num(f.flows.depositCount)})`],
            ['Withdrawals paid', `${naira(f.flows.withdrawals)} (${num(f.flows.withdrawalCount)})`],
            ['Withdrawals pending', naira(f.flows.pendingWithdrawals)],
            ['Money in member wallets', naira(f.flows.walletBalances)],
          ]} />
        )}
      </Panel>
    </div>
  )
}

export function AdminSubscriptions({ plan, title, description }: { plan?: 'PROFESSIONAL' | 'BUSINESS'; title?: string; description?: string }) {
  const settings = useApi<Record<string, any>>('/admin/settings')
  const price = plan ? settings.data?.['plans.prices']?.value?.[plan] : undefined
  return (
    <ResourcePage
      title={title || (plan ? `${labelize(plan)} plan` : 'Subscribers')}
      description={description || (plan ? `Members on the ${labelize(plan)} plan${price ? ` (${naira(price)}/month)` : ''}.` : 'Every paid subscription.')}
      endpoint="/admin/subscriptions"
      params={plan ? { plan } : undefined}
      filters={[{ label: 'Active', params: { status: 'ACTIVE' } }, { label: 'Expired', params: { status: 'EXPIRED' } }, { label: 'Cancelled', params: { status: 'CANCELLED' } }, { label: 'All', params: {} }]}
      metrics={(d) => {
        const rows: any[] = d.activeByPlan || []
        const pick = (p: string) => rows.find((r) => r.plan === p)
        const list = plan ? [plan] : ['PROFESSIONAL', 'BUSINESS']
        return [
          ...list.map((p) => ({ label: `${labelize(p)} subscribers`, value: num(pick(p)?.count ?? 0), hint: `${naira(pick(p)?.mrr ?? 0)} per month`, icon: Users, href: plan ? undefined : `/admin/subscriptions/${p.toLowerCase()}` })),
          { label: 'Monthly recurring', value: naira(rows.filter((r) => list.includes(r.plan)).reduce((n, r) => n + r.mrr, 0)), icon: TrendingUp },
        ]
      }}
      columns={[
        { label: 'Member', primary: true, render: (s) => <UserCell user={s.user} /> },
        { label: 'Plan', render: (s) => labelize(s.plan) },
        { label: 'Amount', render: (s) => naira(s.amount) },
        { label: 'Status', render: (s) => <StatusPill value={s.status} /> },
        { label: 'Renews / ends', render: (s) => date(s.endsAt) },
      ]}
      emptyIcon={Users}
      emptyTitle="No subscriptions here"
    />
  )
}

export function AdminFreePlan() {
  return (
    <div>
      <ResourcePage
        title="Free plan"
        description="Members without an active paid plan. They pay the standard fee and have a monthly application limit."
        endpoint="/admin/subscriptions/free"
        columns={userColumns.slice(0, 3).concat([{ label: 'Joined', render: (u) => date(u.createdAt) }])}
        actions={[userActions[0]]}
      />
      <div style={{ marginTop: 16 }}>
        <SettingsGroup header={false} title="Free plan rules" keys={['plans.freeApplicationLimit', 'fees.commissionRate']} />
      </div>
    </div>
  )
}

/* ================================================================ integrations */

const SOURCES: Record<string, string> = { JOBERMAN: 'Jobberman', HOT_NIGERIAN_JOBS: 'Hot Nigerian Jobs', OTHER: 'Other source', MANUAL: 'Manual' }

export function AdminFeeds({ source, title, description }: { source?: 'JOBERMAN' | 'HOT_NIGERIAN_JOBS'; title?: string; description?: string }) {
  const [key, setKey] = useState(0)
  const [syncing, setSyncing] = useState(false)
  const add = async () => {
    const ok = await ask({
      title: 'Add a job feed',
      body: 'Paste an RSS, Atom or JSON feed URL. New listings are imported as external jobs (they link to the original posting) on every sync.',
      fields: [
        ...(source ? [] : [{ name: 'source', label: 'Source', type: 'select' as const, required: true, options: Object.entries(SOURCES).filter(([k]) => k !== 'MANUAL').map(([value, label]) => ({ value, label })) }]),
        { name: 'name', label: 'Name', required: true, placeholder: 'e.g. Jobberman – Lagos artisans' },
        { name: 'baseUrl', label: 'Feed URL', type: 'url', required: true, placeholder: 'https://…' },
        { name: 'apiKey', label: 'API key (if the feed needs one)', type: 'password' },
      ],
      confirmLabel: 'Add feed',
      onSubmit: (v) => api.post('/external-jobs/feeds', { source: source || v.source, name: v.name, baseUrl: v.baseUrl, apiKey: v.apiKey || undefined }),
    })
    if (ok) { toast.success('Feed added'); setKey(key + 1) }
  }
  const syncAll = async () => {
    if (!source) return
    setSyncing(true)
    const ok = await act(async () => {
      const r: any = await api.post('/external-jobs/sync', { source })
      const imported = (r.results || []).reduce((n: number, x: any) => n + (x.imported || 0), 0)
      const failed = (r.results || []).filter((x: any) => x.error).length
      if (!r.synced) toast.info('No active feeds to sync')
      else toast.success(`Synced ${r.synced} feed${r.synced === 1 ? '' : 's'}: ${imported} new job${imported === 1 ? '' : 's'}${failed ? `, ${failed} failed` : ''}`)
    })
    setSyncing(false)
    if (ok) setKey(key + 1)
  }
  return (
    <div>
      <ResourcePage
        key={key}
        title={title || 'External feed management'}
        description={description || 'Job feeds imported from other boards. Active feeds sync automatically.'}
        endpoint="/external-jobs/feeds"
        paged={false}
        search={!source}
        filterRows={source ? (f: any) => f.source === source : undefined}
        clientSearch={(f) => `${f.name} ${f.baseUrl} ${SOURCES[f.source]}`}
        primaryAction={{ label: 'Add feed', onClick: add }}
        above={source && (
          <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
            <button className="btn btn-outline" onClick={syncAll} disabled={syncing}><RefreshCw className={syncing ? 'spin' : ''} /> {syncing ? 'Syncing…' : 'Sync all now'}</button>
            <Link className="btn btn-ghost" href="/admin/jobs/external-feeds">Imported jobs <ArrowRight /></Link>
          </div>
        )}
        emptyIcon={Globe}
        emptyTitle="No feeds yet"
        emptyBody="Add a feed URL to start importing listings."
        columns={[
          { label: 'Feed', primary: true, render: (f) => <span className="cell-title"><b>{f.name}</b><small>{f.baseUrl || 'No URL'}</small></span> },
          { label: 'Source', render: (f) => SOURCES[f.source] || labelize(f.source) },
          { label: 'Status', render: (f) => <StatusPill value={f.isActive ? 'active' : 'inactive'} label={f.isActive ? 'Active' : 'Paused'} /> },
          { label: 'Last sync', render: (f) => f.lastSyncedAt ? ago(f.lastSyncedAt) : 'Never' },
        ]}
        detail={(f) => [['Name', f.name], ['Source', SOURCES[f.source]], ['Feed URL', f.baseUrl], ['API key', f.hasApiKey ? 'Saved' : 'None'], ['Status', f.isActive ? 'Active' : 'Paused'], ['Last sync', f.lastSyncedAt ? dateTime(f.lastSyncedAt) : 'Never'], ['Added', dateTime(f.createdAt)]]}
        actions={[
          { label: 'Sync now', icon: RefreshCw, quiet: true, run: async (f) => { const r: any = await api.post(`/external-jobs/feeds/${f.id}/sync`); toast.success(r.message || 'Synced') } },
          { label: 'Pause', icon: Pause, variant: 'outline', success: 'Feed paused', hidden: (f) => !f.isActive, run: (f) => api.patch(`/external-jobs/feeds/${f.id}`, { isActive: false }) },
          { label: 'Resume', icon: Play, variant: 'outline', success: 'Feed active', hidden: (f) => f.isActive, run: (f) => api.patch(`/external-jobs/feeds/${f.id}`, { isActive: true }) },
          { label: 'Edit', variant: 'outline', success: 'Feed saved', confirm: (f) => ({ title: `Edit ${f.name}`, fields: [{ name: 'name', label: 'Name', required: true, defaultValue: f.name }, { name: 'baseUrl', label: 'Feed URL', type: 'url', required: true, defaultValue: f.baseUrl }, { name: 'apiKey', label: 'New API key', type: 'password', hint: f.hasApiKey ? 'Leave blank to keep the saved key' : 'Optional' }], confirmLabel: 'Save' }), run: (f, v) => api.patch(`/external-jobs/feeds/${f.id}`, { name: v.name, baseUrl: v.baseUrl, ...(v.apiKey ? { apiKey: v.apiKey } : {}) }) },
          { label: 'Delete', icon: Trash2, variant: 'danger', success: 'Feed deleted', confirm: (f) => ({ title: `Delete ${f.name}?`, danger: true, body: 'Jobs it already imported stay listed.', confirmLabel: 'Delete' }), run: (f) => api.delete(`/external-jobs/feeds/${f.id}`) },
        ]}
      />
      {source && <div style={{ marginTop: 16 }}><SettingsGroup header={false} title="Automatic sync" keys={['integrations.autoSyncHours']} /></div>}
    </div>
  )
}

/* ================================================================ logs & admins */

export function AdminAuditLogs({ title = 'Audit logs', description = 'Every admin action, who took it and when.', entity, filters }: { title?: string; description?: string; entity?: string; filters?: Filter[] }) {
  return (
    <ResourcePage
      title={title}
      description={description}
      endpoint="/admin/audit-logs"
      params={entity ? { entity } : undefined}
      filters={filters}
      emptyIcon={ClipboardList}
      emptyTitle="Nothing logged yet"
      columns={[
        { label: 'Action', primary: true, render: (a) => <span className="cell-title"><b>{labelize(a.action)}</b><small>{a.entity}{a.entityId ? ` · ${String(a.entityId).slice(0, 8)}` : ''}</small></span> },
        { label: 'By', render: (a) => a.actor?.fullName || 'System' },
        { label: 'Details', desktopOnly: true, render: (a) => <small className="muted">{summarize(a.metadata)}</small> },
        { label: 'When', render: (a) => dateTime(a.createdAt) },
      ]}
      detail={(a) => [['Action', labelize(a.action)], ['Record', `${a.entity}${a.entityId ? ` ${a.entityId}` : ''}`], ['By', a.actor ? `${a.actor.fullName} (${a.actor.email})` : 'System'], ['IP address', a.ipAddress], ['Details', <pre key="m" style={{ whiteSpace: 'pre-wrap', margin: 0, fontSize: 12 }}>{JSON.stringify(a.metadata ?? {}, null, 2)}</pre>], ['When', dateTime(a.createdAt)]]}
    />
  )
}

function summarize(meta: any) {
  if (!meta || typeof meta !== 'object') return ''
  if (meta.error) return `Error: ${meta.error}`
  return Object.entries(meta).filter(([, v]) => v !== null && v !== undefined && typeof v !== 'object').slice(0, 3).map(([k, v]) => `${labelize(k)}: ${v}`).join(' · ')
}

export const ENTITY_FILTERS: Filter[] = [
  { label: 'All', params: {} },
  { label: 'Users', params: { entity: 'User' } },
  { label: 'Jobs', params: { entity: 'Job' } },
  { label: 'Settings', params: { entity: 'Setting' } },
  { label: 'Reports', params: { entity: 'Report' } },
  { label: 'Disputes', params: { entity: 'Dispute' } },
  { label: 'Feeds', params: { entity: 'ExternalFeed' } },
]

export function AdminRoles() {
  const [key, setKey] = useState(0)
  const add = async () => {
    const ok = await ask({
      title: 'Add an admin',
      icon: UserCog,
      body: 'Admins have full access to this dashboard. Share the password privately and ask them to change it after signing in.',
      fields: [
        { name: 'fullName', label: 'Full name', required: true },
        { name: 'email', label: 'Email', type: 'email', required: true },
        { name: 'password', label: 'Temporary password', type: 'password', required: true, hint: 'At least 8 characters, with a letter and a number' },
      ],
      confirmLabel: 'Create admin',
      onSubmit: (v) => api.post('/admin/admins', v),
    })
    if (ok) { toast.success('Admin created'); setKey(key + 1) }
  }
  return (
    <ResourcePage
      key={key}
      title="Admin roles & permissions"
      description="People with admin access. Every admin can manage users, jobs, money and settings, and every action is recorded in the audit log."
      endpoint="/admin/admins"
      paged={false}
      primaryAction={{ label: 'Add admin', onClick: add }}
      columns={[
        { label: 'Admin', primary: true, render: (u) => <UserCell user={u} /> },
        { label: 'Status', render: (u) => <StatusPill value={u.status} /> },
        { label: 'Added', render: (u) => date(u.createdAt) },
      ]}
      actions={userActions.slice(2)}
    />
  )
}
