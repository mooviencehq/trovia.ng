'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ExternalLink, ImagePlus, Lightbulb, Loader2, MapPin, Plus, Save, Search, Send, Star, Trash2, Wrench } from 'lucide-react'
import api from '@/lib/api'
import { uploadFile, useApi } from '@/lib/hooks'
import { ago, date, naira } from '@/lib/format'
import { ResourcePage } from './resource-page'
import { Avatar, EmptyState, ErrorState, Loading, MetricGrid, PageHeader, Panel, Stars, StatusPill, act, ask, toast } from './app-ui'
import { VerificationCenter } from './account'
import { UserCell, useCategories, useMe, useSkills } from './domain'

type Section = 'about' | 'experience' | 'availability'

/** Edits the worker profile. Each sub-page shows the fields it is about. */
export function WorkerProfileEditor({ section = 'about' }: { section?: Section }) {
  const me = useMe()
  const p = me.data?.workerProfile
  const [form, setForm] = useState({ headline: '', bio: '', yearsExperience: '', hourlyRate: '', availability: '', isAvailable: true })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!me.data) return
    setForm({
      headline: p?.headline || '', bio: p?.bio || '', yearsExperience: p?.yearsExperience != null ? String(p.yearsExperience) : '',
      hourlyRate: p?.hourlyRate != null ? String(p.hourlyRate) : '', availability: p?.availability || '', isAvailable: p?.isAvailable ?? true,
    })
  }, [me.data])

  if (me.loading && !me.data) return <Loading />
  if (me.error) return <ErrorState message={me.error} onRetry={me.reload} />

  const save = async (e?: React.FormEvent) => {
    e?.preventDefault()
    setSaving(true)
    const rateDigits = form.hourlyRate.replace(/[^0-9]/g, '')
    const ok = await act(() => api.patch('/users/me/worker-profile', {
      headline: form.headline.trim() || undefined,
      bio: form.bio.trim() || undefined,
      yearsExperience: form.yearsExperience ? Number(form.yearsExperience) : undefined,
      hourlyRate: rateDigits ? Number(rateDigits) : undefined,
      availability: form.availability.trim() || undefined,
      isAvailable: form.isAvailable,
    }), 'Profile saved')
    if (ok) await me.reload()
    setSaving(false)
  }

  const titles: Record<Section, [string, string]> = {
    about: ['My profile', 'This is what clients see when they look you up or review your application.'],
    experience: ['Experience', 'How long you’ve been doing this and what you charge.'],
    availability: ['Availability', 'Let clients know when you can take on work.'],
  }

  return (
    <div>
      <PageHeader title={titles[section][0]} description={titles[section][1]} />
      <div className="grid-2">
        <Panel>
          <form className="form-grid" onSubmit={save}>
            {section === 'about' && (
              <>
                <label className="field"><span className="field-label">Headline</span>
                  <input className="input" maxLength={120} value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} placeholder="e.g. Licensed electrician · solar & inverter specialist" /></label>
                <label className="field"><span className="field-label">About you</span>
                  <textarea className="input textarea" rows={6} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Your experience, the jobs you do best, the areas you cover and why clients choose you." /></label>
              </>
            )}
            {(section === 'about' || section === 'experience') && (
              <div className="form-grid-2">
                <label className="field"><span className="field-label">Years of experience</span>
                  <input className="input" type="number" min={0} max={60} value={form.yearsExperience} onChange={(e) => setForm({ ...form, yearsExperience: e.target.value })} /></label>
                <label className="field"><span className="field-label">Typical rate (₦ per hour)</span>
                  <input className="input" type="text" inputMode="numeric" placeholder="e.g. 5,000" value={form.hourlyRate} onChange={(e) => setForm({ ...form, hourlyRate: e.target.value.replace(/[^0-9,]/g, '') })} />
                  <span className="field-hint">Enter the amount in naira for one hour of work. Example: 5,000.</span></label>
              </div>
            )}
            {(section === 'about' || section === 'availability') && (
              <>
                <div className="toggle-row">
                  <span><b>Available for new work</b><small>Only available pros are shown in search and sent job alerts.</small></span>
                  <span className="switch"><input type="checkbox" checked={form.isAvailable} onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })} aria-label="Available for new work" /><span /></span>
                </div>
                <label className="field"><span className="field-label">When you work</span>
                  <input className="input" value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })} placeholder="e.g. Mon–Sat, 8am–6pm · emergencies on Sundays" /></label>
              </>
            )}
            <div className="form-actions"><button className="btn btn-primary" disabled={saving}>{saving ? <Loader2 className="spin" /> : <Save />} Save</button></div>
          </form>
        </Panel>
        <ProfilePreview user={me.data} />
      </div>
    </div>
  )
}

function ProfilePreview({ user }: { user: any }) {
  const p = user?.workerProfile || {}
  const verified = (user?.badges || []).filter((b: any) => b.status === 'VERIFIED')
  return (
    <Panel title="How clients see you">
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <Avatar name={user?.fullName} src={user?.avatarUrl} size={56} />
        <div>
          <b style={{ display: 'block' }}>{user?.fullName}</b>
          <small className="muted">{p.headline || 'Add a headline'}</small>
        </div>
      </div>
      <div className="job-meta" style={{ margin: '12px 0' }}>
        <span><MapPin />{[user?.lga?.name, user?.state?.name].filter(Boolean).join(', ') || 'No location'}</span>
        <span><Star />{Number(p.averageRating || 0).toFixed(1)} ({p.reviewCount || 0})</span>
        <span>{p.completedJobs || 0} jobs</span>
      </div>
      <div className="chip-row" style={{ marginBottom: 10 }}>
        {p.isAvailable ? <StatusPill value="ACTIVE" label="Available" /> : <StatusPill value="neutral" label="Not available" />}
        {user?.locationVerified && <StatusPill value="VERIFIED" label="Location verified" />}
        {verified.map((b: any) => <StatusPill key={b.id} value="VERIFIED" label={`${b.type.charAt(0)}${b.type.slice(1).toLowerCase()} verified`} />)}
      </div>
      {p.bio && <p className="muted" style={{ fontSize: 13, lineHeight: 1.55, margin: '0 0 10px' }}>{p.bio}</p>}
      <div className="chip-row">{(p.skills || []).map((s: any) => <span className="chip" key={s.id}>{s.skill?.name}</span>)}</div>
      <p className="field-hint" style={{ marginTop: 12 }}>{p.hourlyRate ? `${naira(p.hourlyRate)}/hr · ` : ''}{p.yearsExperience ? `${p.yearsExperience} years’ experience` : ''}</p>
    </Panel>
  )
}

export function SkillsEditor() {
  const me = useMe()
  const categories = useCategories()
  const [categoryId, setCategoryId] = useState('')
  const skills = useSkills(categoryId || undefined)
  const mine = me.data?.workerProfile?.skills || []
  const mineIds = useMemo(() => new Set(mine.map((s: any) => s.skillId)), [mine])
  const [level, setLevel] = useState('INTERMEDIATE')
  const [query, setQuery] = useState('')
  const [suggestion, setSuggestion] = useState('')
  const [suggesting, setSuggesting] = useState(false)
  const q = query.trim().toLowerCase()
  const available = skills.filter((s) => !mineIds.has(s.id))
  const visible = q ? available.filter((s) => s.name.toLowerCase().includes(q)) : available

  const suggest = async (e: React.FormEvent) => {
    e.preventDefault()
    const name = suggestion.trim()
    if (name.length < 2) return toast.error('Type the name of the skill first')
    setSuggesting(true)
    try {
      const res: any = await api.post('/users/me/skill-suggestions', { name })
      toast.success(res?.message || 'Thanks. Our team will review your suggestion.')
      setSuggestion('')
    } catch (err) {
      toast.error(err)
    } finally {
      setSuggesting(false)
    }
  }

  const add = async (skillId: string) => {
    if (await act(() => api.post('/users/me/skills', { skillId, level }), 'Skill added')) me.reload()
  }
  const remove = async (skillId: string) => {
    if (await act(() => api.delete(`/users/me/skills/${skillId}`), 'Skill removed')) me.reload()
  }

  return (
    <div>
      <PageHeader title="Skills" description="Jobs are matched to you by these skills. Add everything you’re confident doing." />
      <div className="grid-2-even">
        <Panel title="Your skills" description={`${mine.length} added`}>
          {me.loading && !me.data ? <Loading rows={3} /> : mine.length === 0 ? (
            <EmptyState icon={Wrench} title="No skills yet" body="Pick a trade on the right and add your skills." />
          ) : (
            <div className="list-rows">
              {mine.map((s: any) => (
                <div className="list-row" key={s.id}>
                  <span className="grow"><b>{s.skill?.name}</b><small>{s.skill?.category?.name}{s.level ? ` · ${s.level.charAt(0)}${s.level.slice(1).toLowerCase()}` : ''}</small></span>
                  <button className="row-action" aria-label={`Remove ${s.skill?.name}`} onClick={() => remove(s.skillId)}><Trash2 /></button>
                </div>
              ))}
            </div>
          )}
        </Panel>
        <Panel title="Add skills">
          <div className="form-grid">
            <div className="form-grid-2">
              <label className="field"><span className="field-label">Trade</span>
                <select className="input" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                  <option value="">All trades</option>
                  {categories.filter((c) => !c.parentId).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select></label>
              <label className="field"><span className="field-label">Your level</span>
                <select className="input" value={level} onChange={(e) => setLevel(e.target.value)}>
                  <option value="ENTRY">Entry</option><option value="INTERMEDIATE">Intermediate</option><option value="EXPERT">Expert</option>
                </select></label>
            </div>
            <div className="input-icon">
              <Search aria-hidden />
              <input className="input" type="search" placeholder="Search skills, e.g. typing, wiring, tutoring" value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
            <div className="chip-row">
              {visible.map((s) => (
                <button key={s.id} type="button" className="filter-chip" onClick={() => add(s.id)}><Plus size={12} /> {s.name}</button>
              ))}
              {available.length === 0 && <small className="muted">You’ve added every skill in this trade.</small>}
              {available.length > 0 && visible.length === 0 && <small className="muted">No skill matches “{query}”. You can suggest it below.</small>}
            </div>
          </div>
          <form onSubmit={suggest} style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--line)', display: 'grid', gap: 8 }}>
            <label className="field">
              <span className="field-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Lightbulb size={14} /> Can’t find your skill?</span>
              <span className="field-hint">Type the skill name. Our team will review it and add it to the list.</span>
              <span style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                <input className="input" value={suggestion} onChange={(e) => setSuggestion(e.target.value)} placeholder="e.g. Solar inverter repair" maxLength={80} />
                <button className="btn btn-outline btn-sm" disabled={suggesting || suggestion.trim().length < 2}>
                  {suggesting ? <Loader2 className="spin" /> : <Send />} Suggest
                </button>
              </span>
            </label>
          </form>
        </Panel>
      </div>
    </div>
  )
}

export function PortfolioEditor() {
  const me = useMe()
  const items = me.data?.workerProfile?.portfolio || []
  const add = async () => {
    let file: File | undefined
    const out = await ask({
      title: 'Add past work',
      icon: ImagePlus,
      confirmLabel: 'Add to portfolio',
      body: (
        <label className="upload-drop">
          <input type="file" accept="image/*" onChange={(e) => { file = e.target.files?.[0]; const el = document.getElementById('pf-file'); if (el) el.textContent = file?.name || '' }} />
          <ImagePlus /><b>Choose a photo</b><small id="pf-file">Before/after shots work well</small>
        </label>
      ),
      fields: [
        { name: 'title', label: 'Title', required: true, placeholder: 'e.g. Full rewiring, 3-bedroom flat in Ikeja' },
        { name: 'description', label: 'What you did', type: 'textarea' },
        { name: 'link', label: 'Link (optional)', type: 'url', placeholder: 'https://' },
      ],
      onSubmit: async (v) => {
        const imageUrl = file ? await uploadFile(file, 'trovia/portfolio') : undefined
        await api.post('/users/me/portfolio', { title: v.title, description: v.description || undefined, link: v.link || undefined, imageUrl })
      },
    })
    if (out) { toast.success('Added to your portfolio'); me.reload() }
  }
  const remove = async (id: string) => {
    const ok = await ask({ title: 'Remove this item?', confirmLabel: 'Remove', danger: true })
    if (ok && (await act(() => api.delete(`/users/me/portfolio/${id}`), 'Removed'))) me.reload()
  }
  return (
    <div>
      <PageHeader title="Portfolio" description="Photos of your work win more jobs than anything else you can add." actions={<button className="btn btn-primary" onClick={add}><Plus /> Add work</button>} />
      {me.loading && !me.data ? <Loading /> : items.length === 0 ? (
        <article className="panel"><EmptyState icon={ImagePlus} title="Show clients what you can do" body="Add photos of jobs you’ve finished." action={<button className="btn btn-primary btn-sm" onClick={add}><Plus /> Add work</button>} /></article>
      ) : (
        <div className="portfolio-grid">
          {items.map((it: any) => (
            <div className="portfolio-item" key={it.id}>
              <div className="thumb" style={it.imageUrl ? { backgroundImage: `url(${it.imageUrl})` } : undefined}>{!it.imageUrl && <ImagePlus />}</div>
              <div>
                <span style={{ minWidth: 0 }}><b style={{ display: 'block' }}>{it.title}</b>{it.description && <small className="muted">{it.description}</small>}</span>
                <span style={{ display: 'flex' }}>
                  {it.link && <a className="row-action" href={it.link} target="_blank" rel="noreferrer" aria-label="Open link"><ExternalLink /></a>}
                  <button className="row-action" aria-label="Remove" onClick={() => remove(it.id)}><Trash2 /></button>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function WorkerVerification() {
  return (
    <div>
      <PageHeader title="Verification" description="Verified pros get more invitations and rank higher in search. Documents are only seen by our trust team." />
      <Panel><VerificationCenter types={['EMAIL', 'PHONE', 'ID', 'ADDRESS', 'SKILL']} /></Panel>
      <p className="field-hint" style={{ marginTop: 12 }}>Location is verified separately with your phone’s GPS in <Link className="link-btn" href="/dashboard/settings/location">Location settings</Link>.</p>
    </div>
  )
}

/** Reviews someone received, with their average. Used by workers and clients. */
export function ReviewsReceived({ title = 'Reviews', description = 'What people said after working with you.' }: { title?: string; description?: string }) {
  const { data } = useApi<any[]>('/reviews/me/received')
  const list = data || []
  const avg = list.length ? list.reduce((n, r) => n + r.rating, 0) / list.length : 0
  return (
    <ResourcePage
      title={title}
      description={description}
      endpoint="/reviews/me/received"
      paged={false}
      clientSearch={(r: any) => `${r.reviewer?.fullName} ${r.comment} ${r.job?.title}`}
      above={data && (
        <div style={{ marginBottom: 16 }}>
          <MetricGrid metrics={[
            { label: 'Average rating', value: <>{avg.toFixed(1)} <Stars value={avg} /></>, hint: `${list.length} review${list.length === 1 ? '' : 's'}`, icon: Star },
            { label: '5-star reviews', value: list.filter((r) => r.rating === 5).length, hint: list.length ? `${Math.round((list.filter((r) => r.rating === 5).length / list.length) * 100)}% of all` : '—', icon: Star },
            { label: 'Latest', value: list[0] ? ago(list[0].createdAt) : '—', hint: list[0]?.reviewer?.fullName, icon: Star },
          ]} />
        </div>
      )}
      emptyIcon={Star}
      emptyTitle="No reviews yet"
      emptyBody="After a job is completed, the other person can review you."
      columns={[
        { label: 'From', primary: true, render: (r: any) => <UserCell user={r.reviewer} sub={r.job?.title} /> },
        { label: 'Rating', render: (r: any) => <Stars value={r.rating} /> },
        { label: 'Comment', render: (r: any) => <span className="muted" style={{ display: 'block', maxWidth: 380 }}>{r.comment || '—'}</span> },
        { label: 'Date', render: (r: any) => date(r.createdAt) },
      ]}
    />
  )
}

