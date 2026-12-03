'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight, Check, ChevronDown } from 'lucide-react'

const steps = ['Job information', 'Job location', 'Budget & compensation', 'Job requirements', 'Attachments', 'Visibility & promotion', 'Preview & publish']

export function PostJobPage() {
  const router = useRouter()
  const [current, setCurrent] = useState(0)
  const [form, setForm] = useState({
    title: '', category: '', subcategory: '', skills: '', description: '',
    state: '', lga: '', ward: '', community: '', radius: '10',
    minBudget: '', maxBudget: '', paymentType: 'Fixed', negotiable: false,
    experience: '', workers: '1', availability: '', deadline: '', duration: '',
    attachments: '', visibility: 'Standard',
  })

  const set = (k: string, v: any) => setForm((f) => ({ ...f, [k]: v }))
  const next = () => { if (current < steps.length - 1) setCurrent(current + 1); else router.push('/client/my-jobs') }
  const prev = () => { if (current > 0) setCurrent(current - 1) }

  const field = (label: string, key: string, type = 'text', placeholder = '') => (
    <div>
      <label className="auth-label">{label}</label>
      <input className="auth-input" type={type} value={(form as any)[key]} onChange={(e) => set(key, e.target.value)} placeholder={placeholder} />
    </div>
  )

  return (
    <div>
      <div className="dash-heading">
        <div><div className="date-line">Post a job</div><h1>Create a new job</h1><p>Follow the steps to publish your job.</p></div>
      </div>
      <div style={{ display: 'flex', gap: 6, marginBottom: 20 }}>
        {steps.map((_, i) => <span key={i} style={{ flex: 1, height: 6, borderRadius: 3, background: i <= current ? '#26a69a' : '#ccece8' }} />)}
      </div>
      <div style={{ background: '#fff', border: '1px solid var(--line)', borderRadius: 14, padding: 24 }}>
        <h2 style={{ fontSize: 16, marginBottom: 14 }}>{steps[current]}</h2>

        {current === 0 && (
          <div style={{ display: 'grid', gap: 12 }}>
            {field('Job title', 'title', 'text', 'e.g. Kitchen cabinet installation')}
            <div className="auth-role"><label>Job category</label><div><select className="auth-input" value={form.category} onChange={(e) => set('category', e.target.value)}><option value="">Select category</option><option>Home services</option><option>Skilled trades</option><option>Creative work</option></select><ChevronDown /></div></div>
            <div className="auth-role"><label>Subcategory</label><div><select className="auth-input" value={form.subcategory} onChange={(e) => set('subcategory', e.target.value)}><option value="">Select subcategory</option><option>Carpentry</option><option>Plumbing</option><option>Electrical</option></select><ChevronDown /></div></div>
            {field('Required skills (comma separated)', 'skills', 'text', 'Cabinet making, finishing')}
            <div><label className="auth-label">Job description</label><textarea className="auth-input" style={{ height: 120, padding: 12, resize: 'vertical' }} value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Describe the job..." /></div>
          </div>
        )}

        {current === 1 && (
          <div style={{ display: 'grid', gap: 12 }}>
            <div className="auth-role"><label>State</label><div><select className="auth-input" value={form.state} onChange={(e) => set('state', e.target.value)}><option value="">Select state</option><option>Lagos</option><option>Abuja</option><option>Ibadan</option></select><ChevronDown /></div></div>
            <div className="auth-role"><label>LGA</label><div><select className="auth-input" value={form.lga} onChange={(e) => set('lga', e.target.value)}><option value="">Select LGA</option><option>Ikeja</option><option>Yaba</option></select><ChevronDown /></div></div>
            <div className="auth-role"><label>Ward</label><div><select className="auth-input" value={form.ward} onChange={(e) => set('ward', e.target.value)}><option value="">Select ward</option><option>Ikeja GRA</option><option>Opebi</option></select><ChevronDown /></div></div>
            <div className="auth-role"><label>Community</label><div><select className="auth-input" value={form.community} onChange={(e) => set('community', e.target.value)}><option value="">Select community</option><option>Ikeja GRA</option><option>Opebi</option></select><ChevronDown /></div></div>
            {field('Job location radius (km)', 'radius', 'number', '10')}
          </div>
        )}

        {current === 2 && (
          <div style={{ display: 'grid', gap: 12 }}>
            {field('Minimum budget (₦)', 'minBudget', 'number', '50000')}
            {field('Maximum budget (₦)', 'maxBudget', 'number', '200000')}
            <div className="auth-role"><label>Payment type</label><div><select className="auth-input" value={form.paymentType} onChange={(e) => set('paymentType', e.target.value)}><option>Fixed</option><option>Hourly</option><option>Negotiable</option></select><ChevronDown /></div></div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}><input type="checkbox" checked={form.negotiable} onChange={(e) => set('negotiable', e.target.checked)} /> Budget is negotiable</label>
          </div>
        )}

        {current === 3 && (
          <div style={{ display: 'grid', gap: 12 }}>
            <div className="auth-role"><label>Required experience</label><div><select className="auth-input" value={form.experience} onChange={(e) => set('experience', e.target.value)}><option value="">Select</option><option>Entry level</option><option>Intermediate</option><option>Expert</option></select><ChevronDown /></div></div>
            {field('Number of workers', 'workers', 'number', '1')}
            {field('Availability requirements', 'availability', 'text', 'Weekends only')}
            {field('Deadline', 'deadline', 'date', '')}
            {field('Job duration', 'duration', 'text', '2 weeks')}
          </div>
        )}

        {current === 4 && (
          <div style={{ display: 'grid', gap: 12 }}>
            <div style={{ border: '1px dashed var(--line)', borderRadius: 10, padding: 20, textAlign: 'center', color: '#777382', fontSize: 12 }}>
              Drag & drop images, videos or documents here (demo)
            </div>
            {field('Attachment URLs (comma separated)', 'attachments', 'text', 'https://...')}
          </div>
        )}

        {current === 5 && (
          <div style={{ display: 'grid', gap: 12 }}>
            <div className="auth-role"><label>Visibility & promotion</label><div><select className="auth-input" value={form.visibility} onChange={(e) => set('visibility', e.target.value)}><option>Standard Listing</option><option>Featured Job</option><option>Urgent Job</option><option>Sponsored Placement</option></select><ChevronDown /></div></div>
            <div style={{ padding: 12, background: '#f0fdfa', borderRadius: 10, fontSize: 11, color: '#777382' }}>
              Applicable charges will be shown before confirmation. Featured jobs cost ₦5,000, urgent ₦3,000, sponsored ₦10,000.
            </div>
          </div>
        )}

        {current === 6 && (
          <div style={{ display: 'grid', gap: 10, fontSize: 12 }}>
            <div><b>Title:</b> {form.title || '—'}</div>
            <div><b>Category:</b> {form.category || '—'} / {form.subcategory || '—'}</div>
            <div><b>Location:</b> {form.community || '—'}, {form.lga || '—'}, {form.state || '—'}</div>
            <div><b>Budget:</b> ₦{form.minBudget || '0'} – ₦{form.maxBudget || '0'} ({form.paymentType})</div>
            <div><b>Workers:</b> {form.workers} · <b>Experience:</b> {form.experience || '—'}</div>
            <div><b>Deadline:</b> {form.deadline || '—'} · <b>Duration:</b> {form.duration || '—'}</div>
            <div><b>Visibility:</b> {form.visibility}</div>
            <div><b>Description:</b> {form.description || '—'}</div>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 18 }}>
        <button className="button button-outline button-small" onClick={prev} disabled={current === 0}>Back</button>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="button button-outline button-small" onClick={() => router.push('/client/my-jobs')}>Save draft</button>
          <button className="button button-primary button-small" onClick={next}>
            {current === steps.length - 1 ? 'Publish job' : 'Continue'} <ArrowRight />
          </button>
        </div>
      </div>
    </div>
  )
}