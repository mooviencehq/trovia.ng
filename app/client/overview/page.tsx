'use client'

import Link from 'next/link'
import { ArrowRight, BriefcaseBusiness, CalendarDays, ClipboardList, Plus, Search, Users, Wallet } from 'lucide-react'
import { useAppSelector } from '@/lib/redux/store'
import { useApi, itemsOf } from '@/lib/hooks'
import { ago, budget, greeting, naira, nairaShort, today } from '@/lib/format'
import { EmptyState, MetricGrid, PageHeader, Panel, PersonCell, StatusPill } from '@/components/app-ui'
import { MonthlyChart } from '@/components/money'

export default function ClientOverview() {
  const user = useAppSelector((s) => s.auth.user)
  const stats = useApi<any>('/users/me/dashboard-stats')
  const spending = useApi<any>('/payments/spending')
  const jobs = useApi<any>('/jobs/mine', { limit: 5 })
  const apps = useApi<any>('/applications/received', { status: 'SUBMITTED', limit: 5 })
  const s = stats.data

  return (
    <div>
      <PageHeader
        eyebrow={<><CalendarDays /> {today()}</>}
        title={`${greeting()}${user?.fullName ? `, ${user.fullName.split(' ')[0]}` : ''}`}
        description="Here’s what’s happening with your jobs."
        actions={<>
          <Link className="btn btn-outline" href="/client/find-pro"><Search /> Find a pro</Link>
          <Link className="btn btn-primary" href="/client/post-job"><Plus /> Post a job</Link>
        </>}
      />

      <MetricGrid loading={!s} metrics={[
        { label: 'Open jobs', value: s?.openJobs ?? 0, hint: `${s?.draftJobs ?? 0} drafts`, icon: ClipboardList, href: '/client/jobs/active' },
        { label: 'New applicants', value: s?.applicationsToReview ?? 0, hint: `${s?.totalApplicants ?? 0} applicants in total`, icon: Users, tone: s?.applicationsToReview ? 'alert' : 'default', href: '/client/applications' },
        { label: 'In progress', value: s?.inProgressJobs ?? 0, hint: `${naira(spending.data?.inEscrow)} in escrow`, icon: BriefcaseBusiness, href: '/client/jobs/in-progress' },
        { label: 'Wallet', value: naira(s?.availableBalance), hint: `${nairaShort(spending.data?.lifetime)} spent all time`, icon: Wallet, href: '/client/payments' },
      ]} />

      <div className="grid-2" style={{ marginTop: 16 }}>
        <Panel title="New applicants" description="Pros waiting for your reply" actions={<Link className="btn btn-ghost btn-sm" href="/client/applications">Review all <ArrowRight /></Link>}>
          {itemsOf(apps.data).length === 0 ? (
            <EmptyState icon={Users} title={apps.loading ? 'Loading…' : 'You’re all caught up'} body="New applications will show up here." />
          ) : (
            <div className="list-rows">
              {itemsOf(apps.data).map((a: any) => (
                <Link key={a.id} href={`/client/applications?jobId=${a.jobId}`} className="list-row" style={{ color: 'inherit', textDecoration: 'none' }}>
                  <PersonCell name={a.worker?.fullName} src={a.worker?.avatarUrl} sub={`${a.job?.title} · ${ago(a.createdAt)}`} />
                  <span className="grow" />
                  <span className="amount">{a.proposedAmount ? naira(a.proposedAmount) : budget(a.job)}</span>
                </Link>
              ))}
            </div>
          )}
        </Panel>
        <Panel title="Spending" description="Last 6 months">
          {spending.data?.series?.some((x: any) => x.amount > 0) ? <MonthlyChart series={spending.data.series} label="Spent" /> : (
            <EmptyState icon={Wallet} title="No spending yet" body="Fund escrow when you hire and it shows here." />
          )}
        </Panel>
      </div>

      <Panel title="Your latest jobs" actions={<Link className="btn btn-ghost btn-sm" href="/client/my-jobs">All jobs <ArrowRight /></Link>}>
        {itemsOf(jobs.data).length === 0 ? (
          <EmptyState icon={ClipboardList} title={jobs.loading ? 'Loading…' : 'No jobs yet'} body="Post your first job — it takes about two minutes." action={!jobs.loading && <Link className="btn btn-primary btn-sm" href="/client/post-job"><Plus /> Post a job</Link>} />
        ) : (
          <div className="list-rows">
            {itemsOf(jobs.data).map((j: any) => (
              <Link key={j.id} href="/client/my-jobs" className="list-row" style={{ color: 'inherit', textDecoration: 'none' }}>
                <span className="grow"><b>{j.title}</b><small>{j.applicationCount || 0} applicants · {budget(j)} · {ago(j.publishedAt || j.createdAt)}</small></span>
                <StatusPill value={j.status} />
              </Link>
            ))}
          </div>
        )}
      </Panel>
    </div>
  )
}
