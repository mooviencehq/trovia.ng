'use client'

import Link from 'next/link'
import { ArrowRight, BriefcaseBusiness, CalendarDays, CheckCircle2, Circle, FileText, Search, Sparkles, Star, Wallet } from 'lucide-react'
import { useAppSelector } from '@/lib/redux/store'
import { useApi, itemsOf } from '@/lib/hooks'
import { ago, greeting, naira, nairaShort, today } from '@/lib/format'
import { EmptyState, MetricGrid, PageHeader, Panel, StatusPill } from '@/components/app-ui'
import { JobCard } from '@/components/domain'
import { MonthlyChart } from '@/components/money'

export default function WorkerOverview() {
  const user = useAppSelector((s) => s.auth.user)
  const stats = useApi<any>('/users/me/dashboard-stats')
  const earnings = useApi<any>('/payments/earnings')
  const recs = useApi<any[]>('/matching/recommendations', { limit: 4 })
  const apps = useApi<any>('/applications/mine', { limit: 5 })
  const s = stats.data

  return (
    <div>
      <PageHeader
        eyebrow={<><CalendarDays /> {today()}</>}
        title={`${greeting()}${user?.fullName ? `, ${user.fullName.split(' ')[0]}` : ''}`}
        description={s?.isAvailable === false ? 'You’re marked as unavailable, so you won’t get job alerts.' : 'Here’s your work at a glance.'}
        actions={<Link className="btn btn-primary" href="/dashboard/find-work"><Search /> Find work</Link>}
      />

      <MetricGrid loading={!s} metrics={[
        { label: 'Available balance', value: naira(s?.availableBalance), hint: 'Ready to withdraw', icon: Wallet, href: '/dashboard/earnings/withdraw' },
        { label: 'Earned this month', value: nairaShort(earnings.data?.thisMonth), hint: `${naira(earnings.data?.pendingInEscrow)} on the way`, icon: Sparkles, href: '/dashboard/earnings/summary' },
        { label: 'Active work', value: s?.activeWork ?? 0, hint: `${s?.completedByWorker ?? 0} jobs completed`, icon: BriefcaseBusiness, href: '/dashboard/work/active' },
        { label: 'Applications', value: s?.pendingApplications ?? 0, hint: `awaiting a reply · ${s?.applications ?? 0} total`, icon: FileText, href: '/dashboard/applications' },
      ]} />

      <div className="grid-2" style={{ marginTop: 16 }}>
        <Panel title="Earnings" description="Last 6 months" actions={<Link className="btn btn-ghost btn-sm" href="/dashboard/earnings/summary">Details <ArrowRight /></Link>}>
          {earnings.data?.series?.some((x: any) => x.amount > 0) ? <MonthlyChart series={earnings.data.series} label="Earned" /> : (
            <EmptyState icon={Wallet} title="No earnings yet" body="Complete your first job and your payouts show up here." />
          )}
        </Panel>
        <Panel title="Profile strength" description={s ? `${s.profileCompletion}% complete` : ' '}>
          <div className="progress" style={{ marginBottom: 12 }}><span style={{ width: `${s?.profileCompletion ?? 0}%` }} /></div>
          <div className="list-rows">
            {(s?.checklist || []).map((c: any) => (
              <Link key={c.key} href={c.href} className="list-row" style={{ color: 'inherit', textDecoration: 'none' }}>
                {c.done ? <CheckCircle2 size={18} color="var(--success)" /> : <Circle size={18} color="var(--ink-300)" />}
                <span className="grow"><b style={{ fontWeight: c.done ? 500 : 650, color: c.done ? 'var(--ink-500)' : undefined }}>{c.label}</b></span>
                {!c.done && <ArrowRight size={15} color="var(--ink-400)" />}
              </Link>
            ))}
          </div>
          {s && <p className="field-hint" style={{ marginTop: 10 }}><Star size={12} style={{ verticalAlign: '-2px' }} /> {Number(s.rating).toFixed(1)} from {s.reviewCount} review{s.reviewCount === 1 ? '' : 's'}</p>}
        </Panel>
      </div>

      <div style={{ marginTop: 16 }}>
        <div className="panel-heading" style={{ marginBottom: 12 }}>
          <div><h2>Recommended for you</h2><p>Open jobs that fit your skills and area</p></div>
          <Link className="btn btn-ghost btn-sm" href="/dashboard/find-work/recommended">See all <ArrowRight /></Link>
        </div>
        {(recs.data || []).length === 0 ? (
          <article className="panel"><EmptyState icon={Sparkles} title={recs.loading ? 'Finding matches…' : 'No matches yet'} body={s?.checklist?.some((c: any) => c.key === 'skills' && !c.done) ? 'Add skills and set your location to get recommendations.' : 'We couldn\'t find open jobs that match your skills and area right now. Check back soon.'} action={!recs.loading && (s?.checklist?.some((c: any) => c.key === 'skills' && !c.done) ? <Link className="btn btn-primary btn-sm" href="/dashboard/profile/skills">Add skills</Link> : <Link className="btn btn-primary btn-sm" href="/dashboard/find-work">Browse all jobs</Link>)} /></article>
        ) : (
          <div className="card-grid">{recs.data!.map((r) => <JobCard key={r.job.id} job={r.job} score={r.score} reasons={r.reasons} onApplied={() => { recs.reload(); apps.reload(); stats.reload() }} />)}</div>
        )}
      </div>

      <Panel className="" title="Recent applications" actions={<Link className="btn btn-ghost btn-sm" href="/dashboard/applications">View all <ArrowRight /></Link>}>
        {itemsOf(apps.data).length === 0 ? <p className="muted" style={{ margin: 0 }}>{apps.loading ? 'Loading…' : 'You haven’t applied to any jobs yet.'}</p> : (
          <div className="list-rows">
            {itemsOf(apps.data).map((a: any) => (
              <div className="list-row" key={a.id}>
                <span className="grow"><b>{a.job?.title}</b><small>{a.job?.client?.fullName} · {ago(a.createdAt)}</small></span>
                <StatusPill value={a.status} />
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  )
}
