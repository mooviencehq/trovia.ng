'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, ArrowRight, Check, FileText, Loader2, Paperclip, Rocket, Save, Star, Trash2, X, Zap } from 'lucide-react'
import api, { errorMessage } from '@/lib/api'
import { uploadFile, useApi } from '@/lib/hooks'
import { budget, labelize, naira } from '@/lib/format'
import { LocationSelector, LocationValue } from './location-selector'
import { DetailList, ErrorState, Loading, PageHeader, toast } from './app-ui'
import { useCategories, useSkills } from './domain'

const STEPS = ['Job details', 'Location', 'Budget', 'Requirements', 'Attachments', 'Promotion', 'Review & publish']

type Form = {
  title: string
  description: string
  categoryId: string
  subcategoryId: string
  skillIds: string[]
  location: LocationValue
  radiusKm: string
  minBudget: string
  maxBudget: string
  paymentType: string
  negotiable: boolean
  experienceLevel: string
  workersNeeded: string
  availability: string
  deadline: string
  duration: string
  attachments: string[]
  promotion: '' | 'FEATURED' | 'URGENT' | 'SPONSORED'
}

const EMPTY: Form = {
  title: '', description: '', categoryId: '', subcategoryId: '', skillIds: [], location: {}, radiusKm: '10',
  minBudget: '', maxBudget: '', paymentType: 'FIXED', negotiable: false, experienceLevel: '', workersNeeded: '1',
  availability: '', deadline: '', duration: '', attachments: [], promotion: '',
}

const PROMOS = [
  { value: '', label: 'Standard', body: 'Listed in search and matched to nearby pros.', Icon: FileText },
  { value: 'FEATURED', label: 'Featured', body: 'Pinned at the top of search with a Featured badge.', Icon: Star },
  { value: 'URGENT', label: 'Urgent', body: 'Highlighted as urgent and pushed to available pros.', Icon: Zap },
  { value: 'SPONSORED', label: 'Sponsored', body: 'Top placement plus homepage and email promotion.', Icon: Rocket },
] as const

export function PostJobPage() {
  const router = useRouter()
  const params = useSearchParams()
  const editId = params.get('edit')
  const requestedWorkerId = params.get('workerId')
  const [step, setStep] = useState(0)
  const [form, setForm] = useState<Form>(EMPTY)
  const [saving, setSaving] = useState<'draft' | 'publish' | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const categories = useCategories()
  const skills = useSkills(form.categoryId || undefined)
  const settings = useApi<any>('/payments/plans')
  const existing = useApi<any>(editId ? `/jobs/${editId}` : null)

  useEffect(() => {
    const j = existing.data
    if (!j) return
    setForm({
      title: j.title || '', description: j.description || '', categoryId: j.categoryId || '', subcategoryId: j.subcategoryId || '',
      skillIds: (j.skills || []).map((s: any) => s.skillId), location: { stateId: j.stateId, lgaId: j.lgaId, wardId: j.wardId, communityId: j.communityId },
      radiusKm: String(j.radiusKm ?? 10), minBudget: j.minBudget ? String(j.minBudget) : '', maxBudget: j.maxBudget ? String(j.maxBudget) : '',
      paymentType: j.paymentType || 'FIXED', negotiable: !!j.negotiable, experienceLevel: j.experienceLevel || '', workersNeeded: String(j.workersNeeded || 1),
      availability: j.availability || '', deadline: j.deadline ? String(j.deadline).slice(0, 10) : '', duration: j.duration || '',
      attachments: (j.attachments || []).map((a: any) => a.url), promotion: '',
    })
  }, [existing.data])

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }))
  const parents = categories.filter((c) => !c.parentId)
  const subs = categories.filter((c) => c.parentId && c.parentId === form.categoryId)
  const promoPrices = settings.data?.promotionPrices || settings.data?.promotions || {}

  const problems = useMemo(() => {
    const p: Record<number, string> = {}
    if (form.title.trim().length < 5) p[0] = 'Give the job a title of at least 5 characters.'
    else if (form.description.trim().length < 20) p[0] = 'Describe the job in at least 20 characters.'
    else if (!form.categoryId) p[0] = 'Choose a category.'
    if (!form.location.stateId || !form.location.lgaId) p[1] = 'Choose at least a state and LGA.'
    if (form.minBudget && form.maxBudget && Number(form.maxBudget) < Number(form.minBudget)) p[2] = 'The maximum budget can’t be below the minimum.'
    return p
  }, [form])

  const next = () => {
    if (problems[step]) return setError(problems[step])
    setError('')
    setStep((s) => Math.min(s + 1, STEPS.length - 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const payload = (publish: boolean) => ({
    title: form.title.trim(),
    description: form.description.trim(),
    categoryId: form.categoryId,
    subcategoryId: form.subcategoryId || undefined,
    skillIds: form.skillIds,
    stateId: form.location.stateId,
    lgaId: form.location.lgaId,
    wardId: form.location.wardId || undefined,
    communityId: form.location.communityId || undefined,
    radiusKm: Number(form.radiusKm) || 10,
    minBudget: form.minBudget ? Number(form.minBudget) : undefined,
    maxBudget: form.maxBudget ? Number(form.maxBudget) : undefined,
    paymentType: form.paymentType,
    negotiable: form.negotiable,
    experienceLevel: form.experienceLevel || undefined,
    workersNeeded: Number(form.workersNeeded) || 1,
    availability: form.availability || undefined,
    deadline: form.deadline || undefined,
    duration: form.duration || undefined,
    attachments: form.attachments,
    publish,
    requestedWorkerId: requestedWorkerId || undefined,
  })

  const save = async (publish: boolean) => {
    const firstProblem = Object.entries(problems)[0]
    if (firstProblem) {
      setStep(Number(firstProblem[0]))
      return setError(firstProblem[1])
    }
    setSaving(publish ? 'publish' : 'draft')
    setError('')
    try {
      const job: any = editId ? await api.patch(`/jobs/${editId}`, payload(publish)) : await api.post('/jobs', payload(publish))
      if (publish && form.promotion) {
        // Promotions are paid: card payments leave the app and come back to /payments/callback.
        const res: any = await api.post(`/payments/jobs/${job.id}/feature`, {
          visibility: form.promotion,
          source: 'card',
          callbackUrl: `${window.location.origin}/payments/callback?next=/client/my-jobs`,
        })
        if (res.authorizationUrl) {
          window.location.href = res.authorizationUrl
          return
        }
      }
      toast.success(
        !publish ? 'Draft saved' : job.status === 'PENDING_REVIEW' ? 'Submitted — your job will go live once approved' : 'Your job is live. We’re matching it with nearby pros.',
      )
      router.push(publish ? '/client/my-jobs' : '/client/jobs/drafts')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSaving(null)
    }
  }

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return
    setUploading(true)
    try {
      const urls: string[] = []
      for (const f of Array.from(files).slice(0, 8 - form.attachments.length)) urls.push(await uploadFile(f, 'trovia/jobs'))
      set('attachments', [...form.attachments, ...urls])
    } catch (err) {
      toast.error(err)
    } finally {
      setUploading(false)
    }
  }

  if (editId && existing.loading) return <Loading />
  if (editId && existing.error) return <ErrorState message={existing.error} onRetry={existing.reload} />

  const category = categories.find((c) => c.id === form.categoryId)
  return (
    <div>
      <PageHeader eyebrow="Post a job" title={editId ? 'Edit job' : 'Create a new job'} description="Tell local pros what you need. You can save a draft at any step." />

      <div className="wizard-steps" aria-label="Progress">
        {STEPS.map((s, i) => (
          <button key={s} type="button" className="wizard-step" data-state={i < step ? 'done' : i === step ? 'current' : 'todo'} onClick={() => i < step && setStep(i)} disabled={i > step}>
            <span>{i < step ? <Check /> : i + 1}</span><small>{s}</small>
          </button>
        ))}
      </div>

      <article className="panel" style={{ padding: 24 }}>
        <h2 style={{ fontSize: 17, margin: '0 0 16px' }}>{STEPS[step]}</h2>

        {step === 0 && (
          <div className="form-grid">
            <label className="field"><span className="field-label">Job title<i className="req">*</i></span>
              <input className="input" value={form.title} maxLength={120} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Install kitchen cabinets" /></label>
            <div className="form-grid-2">
              <label className="field"><span className="field-label">Category<i className="req">*</i></span>
                <select className="input" value={form.categoryId} onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value, subcategoryId: '', skillIds: [] }))}>
                  <option value="">Select a category</option>
                  {parents.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select></label>
              <label className="field"><span className="field-label">Subcategory</span>
                <select className="input" value={form.subcategoryId} onChange={(e) => set('subcategoryId', e.target.value)} disabled={!subs.length}>
                  <option value="">{subs.length ? 'Select a subcategory' : 'None for this category'}</option>
                  {subs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select></label>
            </div>
            {form.categoryId && skills.length > 0 && (
              <div className="field"><span className="field-label">Skills needed</span>
                <div className="chip-row">
                  {skills.map((s) => {
                    const on = form.skillIds.includes(s.id)
                    return <button type="button" key={s.id} className={`filter-chip`} aria-pressed={on} onClick={() => set('skillIds', on ? form.skillIds.filter((x) => x !== s.id) : [...form.skillIds, s.id])}>{s.name}</button>
                  })}
                </div>
                <span className="field-hint">Pros with these skills are matched to your job first.</span>
              </div>
            )}
            <label className="field"><span className="field-label">Description<i className="req">*</i></span>
              <textarea className="input textarea" rows={6} value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="What needs doing, the size of the job, materials, access, and anything a pro should know." />
              <span className="field-hint">{form.description.trim().length} characters</span></label>
          </div>
        )}

        {step === 1 && (
          <div className="form-grid">
            <LocationSelector value={form.location} onChange={(v) => set('location', v)} />
            <label className="field"><span className="field-label">Match pros within (km)</span>
              <input className="input" type="number" min={1} max={100} value={form.radiusKm} onChange={(e) => set('radiusKm', e.target.value)} /></label>
          </div>
        )}

        {step === 2 && (
          <div className="form-grid">
            <div className="form-grid-2">
              <label className="field"><span className="field-label">Minimum budget (₦)</span>
                <input className="input" type="number" min={0} value={form.minBudget} onChange={(e) => set('minBudget', e.target.value)} placeholder="e.g. 20000" /></label>
              <label className="field"><span className="field-label">Maximum budget (₦)</span>
                <input className="input" type="number" min={0} value={form.maxBudget} onChange={(e) => set('maxBudget', e.target.value)} placeholder="e.g. 50000" /></label>
            </div>
            <label className="field"><span className="field-label">Payment type</span>
              <select className="input" value={form.paymentType} onChange={(e) => set('paymentType', e.target.value)}>
                <option value="FIXED">Fixed price</option><option value="HOURLY">Hourly</option><option value="NEGOTIABLE">Negotiable</option>
              </select></label>
            <label className="check-row"><input type="checkbox" checked={form.negotiable} onChange={(e) => set('negotiable', e.target.checked)} /> Open to offers from pros</label>
            <p className="field-hint">You fund the agreed amount into escrow when you hire. The pro is paid when you mark the job complete.</p>
          </div>
        )}

        {step === 3 && (
          <div className="form-grid">
            <div className="form-grid-2">
              <label className="field"><span className="field-label">Experience level</span>
                <select className="input" value={form.experienceLevel} onChange={(e) => set('experienceLevel', e.target.value)}>
                  <option value="">Any</option><option value="ENTRY">Entry</option><option value="INTERMEDIATE">Intermediate</option><option value="EXPERT">Expert</option>
                </select></label>
              <label className="field"><span className="field-label">Pros needed</span>
                <input className="input" type="number" min={1} max={50} value={form.workersNeeded} onChange={(e) => set('workersNeeded', e.target.value)} /></label>
              <label className="field"><span className="field-label">Start by</span>
                <input className="input" type="date" value={form.deadline} min={new Date().toISOString().slice(0, 10)} onChange={(e) => set('deadline', e.target.value)} /></label>
              <label className="field"><span className="field-label">Expected duration</span>
                <input className="input" value={form.duration} onChange={(e) => set('duration', e.target.value)} placeholder="e.g. 2 days" /></label>
            </div>
            <label className="field"><span className="field-label">Availability / schedule</span>
              <input className="input" value={form.availability} onChange={(e) => set('availability', e.target.value)} placeholder="e.g. Weekdays after 4pm" /></label>
          </div>
        )}

        {step === 4 && (
          <div className="form-grid">
            <label className="upload-drop">
              <input type="file" multiple accept="image/*,application/pdf" onChange={(e) => onFiles(e.target.files)} disabled={uploading || form.attachments.length >= 8} />
              {uploading ? <Loader2 className="spin" /> : <Paperclip />}
              <b>{uploading ? 'Uploading…' : 'Add photos or documents'}</b>
              <small>Up to 8 files, 10MB each. Photos help pros quote accurately.</small>
            </label>
            {form.attachments.length > 0 && (
              <div className="portfolio-grid">
                {form.attachments.map((url) => (
                  <div className="portfolio-item" key={url}>
                    <div className="thumb" style={/\.(png|jpe?g|webp|gif)$/i.test(url) ? { backgroundImage: `url(${url})` } : undefined}>{!/\.(png|jpe?g|webp|gif)$/i.test(url) && <FileText />}</div>
                    <div><small className="muted" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{url.split('/').pop()}</small>
                      <button type="button" className="row-action" aria-label="Remove" onClick={() => set('attachments', form.attachments.filter((a) => a !== url))}><Trash2 /></button></div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {step === 5 && (
          <div className="plan-grid">
            {PROMOS.map((p) => (
              <button type="button" key={p.value} className="plan-card" data-current={form.promotion === p.value} onClick={() => set('promotion', p.value)} style={{ textAlign: 'left' }}>
                <span className="metric-icon"><p.Icon /></span>
                <h3>{p.label}</h3>
                <span className="plan-price">{p.value ? naira(promoPrices[p.value]) : 'Free'}{p.value && <small> / {settings.data?.promotionDays || 7} days</small>}</span>
                <small className="muted">{p.body}</small>
              </button>
            ))}
          </div>
        )}

        {step === 6 && (
          <DetailList rows={[
            ['Title', form.title],
            ['Category', [category?.name, categories.find((c) => c.id === form.subcategoryId)?.name].filter(Boolean).join(' › ') || '—'],
            ['Skills', skills.filter((s) => form.skillIds.includes(s.id)).map((s) => s.name).join(', ') || 'Any'],
            ['Location', form.location.label || (form.location.lgaId ? 'Selected' : '—')],
            ['Budget', budget({ minBudget: Number(form.minBudget) || null, maxBudget: Number(form.maxBudget) || null })],
            ['Payment', `${labelize(form.paymentType)}${form.negotiable ? ' · open to offers' : ''}`],
            ['Pros needed', form.workersNeeded],
            ['Start by', form.deadline || 'Flexible'],
            ['Attachments', `${form.attachments.length} file${form.attachments.length === 1 ? '' : 's'}`],
            ['Promotion', form.promotion ? `${labelize(form.promotion)} — ${naira(promoPrices[form.promotion])}, paid by card after publishing` : 'Standard (free)'],
          ]} />
        )}

        {error && <p className="field-error" role="alert" style={{ marginTop: 14 }}>{error}</p>}

        <div className="wizard-actions">
          <button type="button" className="btn btn-outline" onClick={() => (step ? setStep(step - 1) : router.back())} disabled={!!saving}>
            {step ? <><ArrowLeft /> Back</> : <><X /> Cancel</>}
          </button>
          <span style={{ flex: 1 }} />
          <button type="button" className="btn btn-ghost" onClick={() => save(false)} disabled={!!saving}>
            {saving === 'draft' ? <Loader2 className="spin" /> : <Save />} Save draft
          </button>
          {step < STEPS.length - 1 ? (
            <button type="button" className="btn btn-primary" onClick={next}>Continue <ArrowRight /></button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={() => save(true)} disabled={!!saving}>
              {saving === 'publish' ? <Loader2 className="spin" /> : <Rocket />} {form.promotion ? 'Publish & pay' : 'Publish job'}
            </button>
          )}
        </div>
      </article>
    </div>
  )
}
