'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Bell, BellOff, Briefcase, Compass, Globe, MapPin, Plus, Search, Sparkles, Trash2 } from 'lucide-react'
import api from '@/lib/api'
import { itemsOf, useApi, useDebounced } from '@/lib/hooks'
import { ago } from '@/lib/format'
import { EmptyState, ErrorState, Loading, PageHeader, StatusPill, act, ask, toast } from './app-ui'
import { JobCard, useCategories, useMe } from './domain'

type Mode = 'all' | 'nearby' | 'recommended' | 'saved' | 'recent' | 'external'

const COPY: Record<Mode, { title: string; description: string }> = {
  all: { title: 'Find work', description: 'Open jobs from clients across Nigeria. Filter by trade and location.' },
  nearby: { title: 'Jobs near you', description: 'Open jobs in your LGA and state — the fastest to get to.' },
  recommended: { title: 'Recommended for you', description: 'Ranked by your skills, location, availability and rating.' },
  saved: { title: 'Saved jobs', description: 'Jobs you bookmarked to come back to.' },
  recent: { title: 'Recently viewed', description: 'Jobs you looked at recently.' },
  external: { title: 'External jobs', description: 'Listings gathered from partner job boards. Apply on the original site.' },
}

/** One browsing surface for every find-work tab, so filters and saving behave the same everywhere. */
export function JobBrowser({ mode }: { mode: Mode }) {
  const me = useMe()
  const categories = useCategories()
  const states = useApi<any[]>('/locations/states')
  const [q, setQ] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [stateId, setStateId] = useState('')
  const [scope, setScope] = useState<'lga' | 'state'>('lga')
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)
  const search = useDebounced(q, 350)

  const saved = useApi<any[]>('/users/me/saved-jobs')
  const mine = useApi<any>('/applications/mine', { limit: 100 })
  const savedIds = useMemo(() => new Set((saved.data || []).map((s) => s.jobId)), [saved.data])
  const appliedIds = useMemo(() => new Set(itemsOf(mine.data).map((a: any) => a.jobId)), [mine.data])

  const source = useMemo((): { path: string | null; params?: Record<string, unknown> } => {
    if (mode === 'recommended') return { path: '/matching/recommendations', params: { limit: 30 } }
    if (mode === 'saved') return { path: '/users/me/saved-jobs' }
    if (mode === 'recent') return { path: '/users/me/recently-viewed' }
    if (mode === 'external') return { path: '/external-jobs', params: { stateId, page, limit: 20 } }
    if (mode === 'nearby') {
      if (!me.data) return { path: null }
      if (!me.data.stateId) return { path: null }
      return { path: '/jobs', params: { stateId: me.data.stateId, lgaId: scope === 'lga' ? me.data.lgaId : undefined, categoryId, search, page, limit: 20 } }
    }
    return { path: '/jobs', params: { search, categoryId, stateId, sort, page, limit: 20 } }
  }, [mode, me.data, scope, categoryId, search, stateId, sort, page])

  const { data, loading, error, reload } = useApi<any>(source.path, source.params)

  // Every source is reduced to { job, score?, reasons? }.
  const rows: { job: any; score?: number; reasons?: string[] }[] = useMemo(() => {
    const list = itemsOf<any>(data)
    if (mode === 'recommended') return list
    if (mode === 'saved' || mode === 'recent') {
      const needle = q.trim().toLowerCase()
      return list.filter((r) => r.job && (!needle || r.job.title.toLowerCase().includes(needle))).map((r) => ({ job: r.job }))
    }
    return list.map((job) => ({ job }))
  }, [data, mode, q])

  const totalPages = data?.meta?.totalPages ?? 1
  const parents = categories.filter((c) => !c.parentId)

  const onSaved = () => saved.reload()
  const header = COPY[mode]

  return (
    <div>
      <PageHeader title={header.title} description={header.description}
        actions={mode !== 'external' && <Link className="btn btn-outline" href="/dashboard/find-work/alerts"><Bell /> Job alerts</Link>} />

      {(mode === 'all' || mode === 'nearby' || mode === 'external') && (
        <div className="toolbar">
          {mode !== 'external' && (
            <label className="search-field"><Search /><input value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} placeholder="Search jobs, e.g. plumber" aria-label="Search jobs" /></label>
          )}
          {mode !== 'external' && (
            <select className="input" value={categoryId} onChange={(e) => { setCategoryId(e.target.value); setPage(1) }} aria-label="Category">
              <option value="">All trades</option>
              {parents.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          )}
          {(mode === 'all' || mode === 'external') && (
            <select className="input" value={stateId} onChange={(e) => { setStateId(e.target.value); setPage(1) }} aria-label="State">
              <option value="">All states</option>
              {(states.data || []).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          )}
          {mode === 'all' && (
            <select className="input" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
              <option value="newest">Newest</option><option value="budget_high">Highest budget</option><option value="budget_low">Lowest budget</option>
            </select>
          )}
          {mode === 'nearby' && me.data?.lgaId && (
            <div className="filter-chips" style={{ margin: 0 }}>
              <button className="filter-chip" aria-pressed={scope === 'lga'} onClick={() => { setScope('lga'); setPage(1) }}>{me.data.lga?.name || 'My LGA'}</button>
              <button className="filter-chip" aria-pressed={scope === 'state'} onClick={() => { setScope('state'); setPage(1) }}>All of {me.data.state?.name || 'my state'}</button>
            </div>
          )}
        </div>
      )}
      {(mode === 'saved' || mode === 'recent') && (
        <div className="toolbar"><label className="search-field"><Search /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by title" /></label></div>
      )}

      {mode === 'nearby' && me.data && !me.data.stateId ? (
        <article className="panel"><EmptyState icon={MapPin} title="Set your location first" body="Tell us where you work and we’ll show jobs you can reach." action={<Link className="btn btn-primary btn-sm" href="/dashboard/settings/location">Set location</Link>} /></article>
      ) : error ? (
        <article className="panel"><ErrorState message={error} onRetry={reload} /></article>
      ) : (loading && !data) || (mode === 'nearby' && !me.data) ? (
        <Loading rows={5} />
      ) : rows.length === 0 ? (
        <article className="panel">
          {mode === 'recommended' ? (
            me.data && (me.data.workerProfile?.skills?.length ?? 0) === 0 ? (
              <EmptyState icon={Sparkles} title="No matches yet" body="Add your skills and verify your location so we can recommend jobs that fit." action={<Link className="btn btn-primary btn-sm" href="/dashboard/profile/skills">Add skills</Link>} />
            ) : (
              <EmptyState icon={Sparkles} title="No matches yet" body="We couldn't find open jobs that match your skills and area right now. Check back soon or widen your area." action={<Link className="btn btn-primary btn-sm" href="/dashboard/find-work">Browse all jobs</Link>} />
            )
          ) : mode === 'saved' ? (
            <EmptyState icon={Briefcase} title="No saved jobs" body="Tap the bookmark on any job to keep it here." action={<Link className="btn btn-primary btn-sm" href="/dashboard/find-work">Browse jobs</Link>} />
          ) : mode === 'external' ? (
            <EmptyState icon={Globe} title="No external listings right now" body="Partner feeds sync regularly. Check back soon." />
          ) : (
            <EmptyState icon={Compass} title="No jobs match" body="Try another trade or a wider area." />
          )}
        </article>
      ) : (
        <div className="card-grid">
          {rows.map(({ job, score, reasons }) => (
            <JobCard
              key={job.id}
              job={job}
              score={score}
              reasons={reasons}
              saved={savedIds.has(job.id)}
              onSavedChange={mode === 'external' ? undefined : onSaved}
              applied={appliedIds.has(job.id)}
              onApplied={() => { mine.reload(); if (mode === 'recommended') reload() }}
            />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="form-actions" style={{ justifyContent: 'center', marginTop: 16 }}>
          <button className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span className="muted" style={{ alignSelf: 'center', fontSize: 13 }}>Page {page} of {totalPages}</span>
          <button className="btn btn-outline btn-sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </div>
  )
}

/** Saved searches: each one sends a JOB_ALERT when a matching job goes live. */
export function JobAlerts() {
  const { data, loading, error, reload } = useApi<any[]>('/users/me/saved-searches')
  const categories = useCategories()
  const states = useApi<any[]>('/locations/states')
  const catName = (id?: string) => categories.find((c) => c.id === id)?.name
  const stateName = (id?: string) => (states.data || []).find((s) => s.id === id)?.name

  const create = async () => {
    const out = await ask({
      title: 'New job alert',
      body: <p>We’ll notify you as soon as a job matching this goes live.</p>,
      confirmLabel: 'Create alert',
      icon: Bell,
      fields: [
        { name: 'name', label: 'Alert name', required: true, placeholder: 'e.g. Plumbing in Ikeja' },
        { name: 'query', label: 'Keywords (optional)', placeholder: 'e.g. borehole' },
        { name: 'categoryId', label: 'Trade', type: 'select', options: categories.filter((c) => !c.parentId).map((c) => ({ value: c.id, label: c.name })) },
        { name: 'stateId', label: 'State', type: 'select', options: (states.data || []).map((s) => ({ value: s.id, label: s.name })) },
      ],
      onSubmit: (v) => api.post('/users/me/saved-searches', {
        name: v.name,
        query: v.query || undefined,
        filters: { categoryId: v.categoryId || undefined, stateId: v.stateId || undefined },
        alertsEnabled: true,
      }),
    })
    if (out) { toast.success('Alert created'); reload() }
  }

  return (
    <div>
      <PageHeader title="Job alerts" description="Get notified the moment a job you want is posted." actions={<button className="btn btn-primary" onClick={create}><Plus /> New alert</button>} />
      <article className="panel" style={{ padding: '4px 20px' }}>
        {error ? <ErrorState message={error} onRetry={reload} /> : loading && !data ? <Loading /> : !data?.length ? (
          <EmptyState icon={BellOff} title="No alerts yet" body="Create an alert for your trade and area so you never miss a job." action={<button className="btn btn-primary btn-sm" onClick={create}><Plus /> New alert</button>} />
        ) : (
          <div className="list-rows">
            {data.map((s) => (
              <div className="list-row" key={s.id}>
                <span className="metric-icon"><Bell /></span>
                <span className="grow">
                  <b>{s.name}</b>
                  <small>{[s.query && `“${s.query}”`, catName(s.filters?.categoryId), stateName(s.filters?.stateId)].filter(Boolean).join(' · ') || 'All jobs'} · created {ago(s.createdAt)}</small>
                </span>
                <StatusPill value={s.alertsEnabled ? 'ACTIVE' : 'neutral'} label={s.alertsEnabled ? 'On' : 'Off'} />
                <button className="row-action" aria-label="Delete alert" onClick={() => act(() => api.delete(`/users/me/saved-searches/${s.id}`), 'Alert deleted').then(reload)}><Trash2 /></button>
              </div>
            ))}
          </div>
        )}
      </article>
    </div>
  )
}
