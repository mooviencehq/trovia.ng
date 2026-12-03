'use client'
import { useState } from 'react'
import { ArrowRight, BriefcaseBusiness, Check, Download, Filter, MapPin, Search, ShieldCheck, Star } from 'lucide-react'
import { Modal } from '@/components/modal'
import { VerificationBadge } from '@/components/verification-badge'

const jobs = [
  ['#JOB-1048', 'Kitchen cabinet installation', 'Lagos', '₦180,000', 'Open', '12 apps', 'Carpentry', 'Adeola Home', '4.9'],
  ['#JOB-1032', 'Garden landscaping', 'Lagos', '₦90,000', 'Open', '8 apps', 'Landscaping', 'Adeola Home', '4.9'],
  ['#JOB-1051', 'Fix leaking roof', 'Abuja', '₦75,000', 'Open', '5 apps', 'Roofing', 'BrightSpark', '4.7'],
  ['#JOB-1055', 'Paint 3-bedroom flat', 'Ibadan', '₦120,000', 'Open', '3 apps', 'Painting', 'Urban Woodworks', '4.8'],
  ['#JOB-1060', 'Install ceiling fan', 'Lagos', '₦25,000', 'Open', '9 apps', 'Electrical', 'BrightSpark', '4.7'],
]

type Applied = { ref: string; title: string; code: string; date: string }

export default function ArtisanFindWork() {
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('All')
  const [location, setLocation] = useState('All')
  const [budget, setBudget] = useState('All')
  const [saved, setSaved] = useState<Set<string>>(new Set())
  const [selected, setSelected] = useState<typeof jobs[number] | null>(null)
  const [cover, setCover] = useState('')
  const [proposedBudget, setProposedBudget] = useState('')
  const [timeline, setTimeline] = useState('1 week')
  const [submitting, setSubmitting] = useState(false)
  const [applied, setApplied] = useState<Applied | null>(null)
  const [appliedRefs, setAppliedRefs] = useState<Set<string>>(new Set())

  const filtered = jobs.filter((j) => {
    const text = j.join(' ').toLowerCase().includes(q.toLowerCase())
    const cat = category === 'All' || j[6] === category
    const loc = location === 'All' || j[2] === location
    const bud = budget === 'All' || true
    return text && cat && loc && bud
  })

  const openApply = (job: typeof jobs[number]) => {
    setSelected(job)
    setCover('')
    setProposedBudget(job[3])
    setTimeline('1 week')
    setApplied(null)
  }
  const submit = () => {
    if (!selected) return
    setSubmitting(true)
    setTimeout(() => {
      const code = 'VER-' + Math.random().toString(36).slice(2, 8).toUpperCase()
      const rec: Applied = { ref: selected[0], title: selected[1], code, date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) }
      setApplied(rec)
      setAppliedRefs((s) => new Set(s).add(selected[0]))
      setSubmitting(false)
    }, 900)
  }
  const close = () => { setSelected(null); setApplied(null) }
  const toggleSave = (ref: string) => setSaved((s) => { const n = new Set(s); if (n.has(ref)) n.delete(ref); else n.add(ref); return n })

  return (
    <div>
      <div className="dash-heading"><div><div className="date-line">Find work</div><h1>Discover jobs</h1><p>Search, filter and apply to opportunities near you.</p></div></div>

      <div style={{ display: 'grid', gap: 10, marginBottom: 16 }}>
        <label className="search-field" style={{ maxWidth: '100%' }}><Search /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by job title or skill..." aria-label="Search jobs" /></label>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <select className="auth-input" style={{ width: 'auto', minWidth: 140 }} value={category} onChange={(e) => setCategory(e.target.value)}>
            <option>All</option><option>Carpentry</option><option>Landscaping</option><option>Roofing</option><option>Painting</option><option>Electrical</option>
          </select>
          <select className="auth-input" style={{ width: 'auto', minWidth: 120 }} value={location} onChange={(e) => setLocation(e.target.value)}>
            <option>All</option><option>Lagos</option><option>Abuja</option><option>Ibadan</option>
          </select>
          <select className="auth-input" style={{ width: 'auto', minWidth: 120 }} value={budget} onChange={(e) => setBudget(e.target.value)}>
            <option>All</option><option>Under ₦50k</option><option>₦50k–₦100k</option><option>Above ₦100k</option>
          </select>
          <button className="filter-button" onClick={() => { setQ(''); setCategory('All'); setLocation('All'); setBudget('All') }}><Filter /> Reset</button>
        </div>
      </div>

      <div style={{ display: 'grid', gap: 12 }}>
        {filtered.map(([ref, title, loc, bud, status, apps, cat, employer, rating]) => {
          const done = appliedRefs.has(ref)
          const isSaved = saved.has(ref)
          return (
            <article className="panel" key={ref} style={{ padding: 16, display: 'grid', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <span className="quick-icon"><BriefcaseBusiness /></span>
                  <div>
                    <b style={{ fontSize: 13 }}>{title}</b>
                    <small style={{ display: 'block', color: '#777382', fontSize: 11 }}>{employer} · {cat} · {ref}</small>
                    <small style={{ display: 'block', color: '#777382', fontSize: 11 }}><MapPin size={11} /> {loc} · {apps} · ⭐ {rating}</small>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={{ fontSize: 13, fontWeight: 700 }}>{bud}</span>
                  <button className="button button-outline button-small" onClick={() => toggleSave(ref)} aria-label="Save job">
                    <Star fill={isSaved ? 'currentColor' : 'none'} />
                  </button>
                  {done ? (
                    <span className="button button-outline button-small" style={{ cursor: 'default' }}><Check /> Applied</span>
                  ) : (
                    <button className="button button-primary button-small" onClick={() => openApply([ref, title, loc, bud, status, apps])}>Apply <ArrowRight /></button>
                  )}
                </div>
              </div>
              <div style={{ fontSize: 11, color: '#777382' }}>Job description preview: Skilled professional needed for {title.toLowerCase()}. Must be available in {loc}.</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <VerificationBadge nin email size="sm" />
                <span style={{ fontSize: 10, color: '#777382' }}>Posted 2 days ago · Deadline Jun 30</span>
              </div>
            </article>
          )
        })}
        {filtered.length === 0 && <div className="empty-table">No jobs match your filters.</div>}
      </div>

      <Modal open={!!selected} onClose={close} title={applied ? 'Application submitted' : `Apply to ${selected?.[1]}`} width={560}>
        {selected && !applied && (
          <div style={{ display: 'grid', gap: 12 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', padding: 10, background: '#f0fdfa', borderRadius: 10, border: '1px solid var(--line)' }}>
              <span className="quick-icon"><BriefcaseBusiness /></span>
              <div style={{ flex: 1 }}>
                <b style={{ fontSize: 12 }}>{selected[1]}</b>
                <small style={{ display: 'block', color: '#777382', fontSize: 11 }}>{selected[0]} · {selected[2]} · Budget {selected[3]}</small>
              </div>
              <VerificationBadge nin email size="sm" />
            </div>
            <div><label className="auth-label">Proposed budget</label><input className="auth-input" value={proposedBudget} onChange={(e) => setProposedBudget(e.target.value)} /></div>
            <div><label className="auth-label">Timeline</label><select className="auth-input" value={timeline} onChange={(e) => setTimeline(e.target.value)}><option>3 days</option><option>1 week</option><option>2 weeks</option><option>1 month</option></select></div>
            <div><label className="auth-label">Cover letter / proposal</label><textarea className="auth-input" style={{ height: 110, padding: 12, resize: 'vertical' }} value={cover} onChange={(e) => setCover(e.target.value)} placeholder="Describe your approach, experience and availability..." /></div>
            <div className="modal-actions">
              <button className="button button-outline button-small" onClick={close}>Cancel</button>
              <button className="button button-primary button-small" onClick={submit} disabled={submitting || !cover.trim()}>
                {submitting ? 'Submitting…' : 'Submit application'} <ArrowRight />
              </button>
            </div>
          </div>
        )}
        {selected && applied && (
          <div style={{ display: 'grid', gap: 16 }}>
            <div style={{ textAlign: 'center', padding: '8px 0' }}>
              <div style={{ width: 52, height: 52, borderRadius: '50%', background: '#e8f7ee', color: '#1f7a45', display: 'grid', placeItems: 'center', margin: '0 auto 10px' }}><Check size={26} /></div>
              <h3 style={{ margin: 0, fontSize: 16 }}>Application submitted</h3>
              <p style={{ color: '#777382', fontSize: 12, margin: '4px 0 0' }}>Your proposal for {applied.title} is in. A verification card has been generated.</p>
            </div>
            <div id="verification-card" style={{ border: '2px solid var(--purple)', borderRadius: 14, padding: 18, background: 'linear-gradient(135deg,#f0fdfa,#e0f2f1)', position: 'relative', overflow: 'hidden' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <span className="brand" style={{ fontSize: 14 }}><img src="/logo.png" alt="Trovia" style={{ width: 24, height: 24, borderRadius: 6 }} /> <span>Trovia</span></span>
                <VerificationBadge nin email size="md" />
              </div>
              <div style={{ fontSize: 10, color: '#777382', letterSpacing: 1, fontWeight: 700, marginBottom: 4 }}>JOB APPLICATION VERIFICATION CARD</div>
              <div style={{ fontSize: 16, fontWeight: 750, letterSpacing: -.4, marginBottom: 12 }}>{applied.title}</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 11 }}>
                <div><span style={{ color: '#777382' }}>Reference</span><b style={{ display: 'block' }}>{applied.ref}</b></div>
                <div><span style={{ color: '#777382' }}>Verification code</span><b style={{ display: 'block', color: 'var(--purple)' }}>{applied.code}</b></div>
                <div><span style={{ color: '#777382' }}>Applicant</span><b style={{ display: 'block' }}>Chinedu Okafor</b></div>
                <div><span style={{ color: '#777382' }}>Date applied</span><b style={{ display: 'block' }}>{applied.date}</b></div>
                <div><span style={{ color: '#777382' }}>Status</span><b style={{ display: 'block', color: '#1f7a45' }}>Submitted · Verified</b></div>
                <div><span style={{ color: '#777382' }}>NIN / Email</span><b style={{ display: 'block' }}>Verified</b></div>
              </div>
              <div style={{ marginTop: 12, padding: 10, background: '#fff', borderRadius: 8, border: '1px dashed var(--line)', fontSize: 10, color: '#777382', textAlign: 'center' }}>
                Present this card as proof of application. Code {applied.code} can be verified on Trovia.
              </div>
            </div>
            <div className="modal-actions">
              <button className="button button-outline button-small" onClick={() => window.print()}><Download /> Save card</button>
              <button className="button button-primary button-small" onClick={close}>Done</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}