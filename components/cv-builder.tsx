'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, Check, Download, FileText, Plus, Printer, Save, Trash2, Upload } from 'lucide-react'
import api from '@/lib/api'
import { itemsOf, useApi } from '@/lib/hooks'
import { toast, PageHeader, Panel, EmptyState, Loading } from './app-ui'
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx'

type Personal = {
  fullName: string
  title: string
  email: string
  phone: string
  location: string
  website: string
  linkedin: string
  summary: string
}

type Experience = { company: string; role: string; start: string; end: string; current: boolean; description: string }
type Education = { school: string; degree: string; field: string; start: string; end: string; description: string }
type Certification = { name: string; issuer: string; year: string }
type Project = { name: string; description: string; link: string }
type Language = { name: string; level: string }

type CvData = {
  personal: Personal
  experience: Experience[]
  education: Education[]
  skills: string[]
  certifications: Certification[]
  projects: Project[]
  languages: Language[]
}

const emptyData: CvData = {
  personal: { fullName: '', title: '', email: '', phone: '', location: '', website: '', linkedin: '', summary: '' },
  experience: [],
  education: [],
  skills: [],
  certifications: [],
  projects: [],
  languages: [],
}

const LAYOUT_FAMILY: Record<string, string> = {
  classic: 'classic', professional: 'classic', finance: 'classic', healthcare: 'classic', legal: 'classic',
  soft: 'classic', entry: 'classic', education: 'classic', executive: 'classic', academic: 'classic', elegant: 'classic',
  modern: 'modern', 'bold-header': 'modern', 'green-accent': 'modern', rose: 'modern', creative: 'modern', marketing: 'modern',
  minimal: 'minimal', compact: 'minimal', 'simple-ats': 'minimal', tech: 'minimal', engineering: 'minimal',
  sidebar: 'sidebar', navy: 'sidebar', 'two-column': 'sidebar',
}

function familyOf(layout?: string) {
  return LAYOUT_FAMILY[layout || 'classic'] || 'classic'
}

export function CvBuilder() {
  const { data: tplData, loading: tplLoading } = useApi<any[]>('/cv/templates')
  const templates = itemsOf<any>(tplData)
  const [resumes, setResumes] = useState<any[]>([])
  const [loadingResumes, setLoadingResumes] = useState(true)
  const [view, setView] = useState<'list' | 'editor'>('list')
  const [currentId, setCurrentId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [templateId, setTemplateId] = useState('')
  const [data, setData] = useState<CvData>(emptyData)
  const [saving, setSaving] = useState(false)
  const [tab, setTab] = useState<'personal' | 'experience' | 'education' | 'skills' | 'certs' | 'projects' | 'languages'>('personal')
  const printRef = useRef<HTMLDivElement>(null)

  const loadResumes = useCallback(async () => {
    setLoadingResumes(true)
    try {
      const r: any = await api.get('/cv/resumes')
      setResumes(itemsOf(r))
    } catch (e: any) {
      toast.error(e?.message || 'Failed to load CVs')
    } finally {
      setLoadingResumes(false)
    }
  }, [])

  useEffect(() => { loadResumes() }, [loadResumes])

  const openEditor = (resume?: any) => {
    if (resume) {
      setCurrentId(resume.id)
      setTitle(resume.title || '')
      setTemplateId(resume.templateId || resume.template?.id || '')
      setData({ ...emptyData, ...(resume.data || {}) })
    } else {
      setCurrentId(null)
      setTitle('My CV')
      setTemplateId(templates[0]?.id || '')
      setData(emptyData)
    }
    setTab('personal')
    setView('editor')
  }

  const selectedTemplate = templates.find((t) => t.id === templateId) || templates[0]

  const save = async () => {
    setSaving(true)
    try {
      if (currentId) {
        await api.patch(`/cv/resumes/${currentId}`, { title, templateId, data })
      } else {
        const r: any = await api.post('/cv/resumes', { title, templateId, data })
        setCurrentId(r?.id || r?.data?.id)
      }
      toast.success('Saved')
      await loadResumes()
    } catch (e: any) {
      toast.error(e?.message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (id: string) => {
    try {
      await api.delete(`/cv/resumes/${id}`)
      toast.success('Deleted')
      await loadResumes()
    } catch (e: any) {
      toast.error(e?.message || 'Delete failed')
    }
  }

  const updatePersonal = (k: keyof Personal, v: string) => setData((d) => ({ ...d, personal: { ...d.personal, [k]: v } }))

  const addExp = () => setData((d) => ({ ...d, experience: [...d.experience, { company: '', role: '', start: '', end: '', current: false, description: '' }] }))
  const updExp = (i: number, k: keyof Experience, v: any) => setData((d) => { const arr = [...d.experience]; arr[i] = { ...arr[i], [k]: v }; return { ...d, experience: arr } })
  const delExp = (i: number) => setData((d) => ({ ...d, experience: d.experience.filter((_, idx) => idx !== i) }))

  const addEdu = () => setData((d) => ({ ...d, education: [...d.education, { school: '', degree: '', field: '', start: '', end: '', description: '' }] }))
  const updEdu = (i: number, k: keyof Education, v: any) => setData((d) => { const arr = [...d.education]; arr[i] = { ...arr[i], [k]: v }; return { ...d, education: arr } })
  const delEdu = (i: number) => setData((d) => ({ ...d, education: d.education.filter((_, idx) => idx !== i) }))

  const addCert = () => setData((d) => ({ ...d, certifications: [...d.certifications, { name: '', issuer: '', year: '' }] }))
  const updCert = (i: number, k: keyof Certification, v: string) => setData((d) => { const arr = [...d.certifications]; arr[i] = { ...arr[i], [k]: v }; return { ...d, certifications: arr } })
  const delCert = (i: number) => setData((d) => ({ ...d, certifications: d.certifications.filter((_, idx) => idx !== i) }))

  const addProj = () => setData((d) => ({ ...d, projects: [...d.projects, { name: '', description: '', link: '' }] }))
  const updProj = (i: number, k: keyof Project, v: string) => setData((d) => { const arr = [...d.projects]; arr[i] = { ...arr[i], [k]: v }; return { ...d, projects: arr } })
  const delProj = (i: number) => setData((d) => ({ ...d, projects: d.projects.filter((_, idx) => idx !== i) }))

  const addLang = () => setData((d) => ({ ...d, languages: [...d.languages, { name: '', level: '' }] }))
  const updLang = (i: number, k: keyof Language, v: string) => setData((d) => { const arr = [...d.languages]; arr[i] = { ...arr[i], [k]: v }; return { ...d, languages: arr } })
  const delLang = (i: number) => setData((d) => ({ ...d, languages: d.languages.filter((_, idx) => idx !== i) }))

  const printPdf = () => {
    window.print()
  }

  const downloadWord = async () => {
    const d = data
    const p = d.personal
    const children: Paragraph[] = []
    children.push(new Paragraph({ text: p.fullName || 'Your Name', heading: HeadingLevel.TITLE }))
    if (p.title) children.push(new Paragraph({ text: p.title }))
    const contact = [p.email, p.phone, p.location, p.website, p.linkedin].filter(Boolean).join(' | ')
    if (contact) children.push(new Paragraph({ text: contact }))
    if (p.summary) {
      children.push(new Paragraph({ text: 'Professional Summary', heading: HeadingLevel.HEADING_2 }))
      children.push(new Paragraph({ text: p.summary }))
    }
    if (d.experience.length) {
      children.push(new Paragraph({ text: 'Work Experience', heading: HeadingLevel.HEADING_2 }))
      for (const e of d.experience) {
        children.push(new Paragraph({ text: `${e.role} — ${e.company}`, heading: HeadingLevel.HEADING_3 }))
        children.push(new Paragraph({ text: `${e.start} – ${e.current ? 'Present' : e.end}` }))
        if (e.description) children.push(new Paragraph({ text: e.description }))
      }
    }
    if (d.education.length) {
      children.push(new Paragraph({ text: 'Education', heading: HeadingLevel.HEADING_2 }))
      for (const e of d.education) {
        children.push(new Paragraph({ text: `${e.degree} in ${e.field} — ${e.school}`, heading: HeadingLevel.HEADING_3 }))
        children.push(new Paragraph({ text: `${e.start} – ${e.end}` }))
        if (e.description) children.push(new Paragraph({ text: e.description }))
      }
    }
    if (d.skills.length) {
      children.push(new Paragraph({ text: 'Skills', heading: HeadingLevel.HEADING_2 }))
      children.push(new Paragraph({ text: d.skills.join(', ') }))
    }
    if (d.certifications.length) {
      children.push(new Paragraph({ text: 'Certifications', heading: HeadingLevel.HEADING_2 }))
      for (const c of d.certifications) children.push(new Paragraph({ text: `${c.name} — ${c.issuer} (${c.year})` }))
    }
    if (d.projects.length) {
      children.push(new Paragraph({ text: 'Projects', heading: HeadingLevel.HEADING_2 }))
      for (const pr of d.projects) {
        children.push(new Paragraph({ text: pr.name, heading: HeadingLevel.HEADING_3 }))
        if (pr.description) children.push(new Paragraph({ text: pr.description }))
        if (pr.link) children.push(new Paragraph({ text: pr.link }))
      }
    }
    if (d.languages.length) {
      children.push(new Paragraph({ text: 'Languages', heading: HeadingLevel.HEADING_2 }))
      children.push(new Paragraph({ text: d.languages.map((l) => `${l.name} (${l.level})`).join(', ') }))
    }

    const doc = new Document({ sections: [{ children }] })
    const blob = await Packer.toBlob(doc)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${(title || 'cv').replace(/\s+/g, '_')}.docx`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const accent = selectedTemplate?.accentColor || '#1f2937'
  const font = selectedTemplate?.fontFamily || 'Calibri'
  const family = familyOf(selectedTemplate?.layout)

  if (view === 'list') {
    return (
      <div>
        <PageHeader title="CV builder" description="Create, edit and export your CV as PDF or Word." actions={<button className="btn btn-primary" onClick={() => openEditor()}><Plus /> New CV</button>} />
        {loadingResumes ? <Loading /> : resumes.length === 0 ? (
          <EmptyState icon={FileText} title="No CVs yet" body="Create your first CV from a template." action={<button className="btn btn-primary" onClick={() => openEditor()}><Plus /> Create CV</button>} />
        ) : (
          <div className="grid-2" style={{ marginTop: 16 }}>
            {resumes.map((r) => (
              <Panel key={r.id} title={r.title} description={r.template?.name || 'Template'} actions={
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="btn btn-sm btn-outline" onClick={() => openEditor(r)}><FileText size={14} /> Edit</button>
                  <button className="btn btn-sm btn-danger" onClick={() => remove(r.id)}><Trash2 size={14} /></button>
                </div>
              }>
                <small className="muted">Updated {new Date(r.updatedAt).toLocaleDateString()}</small>
              </Panel>
            ))}
          </div>
        )}
      </div>
    )
  }

  // Editor
  return (
    <div>
      <style>{`
        @media print {
          body * { visibility: hidden; }
          .cv-print-area, .cv-print-area * { visibility: visible; }
          .cv-print-area { position: absolute; left: 0; top: 0; width: 100%; }
        }
      `}</style>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        <button className="btn btn-outline btn-sm" onClick={() => setView('list')}><ArrowLeft /> Back</button>
        <input className="input" style={{ flex: '1 1 200px', maxWidth: 260 }} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="CV title" />
        <select className="input" style={{ maxWidth: 220 }} value={templateId} onChange={(e) => setTemplateId(e.target.value)}>
          {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <button className="btn btn-primary" onClick={save} disabled={saving}><Save /> {saving ? 'Saving…' : 'Save'}</button>
        <button className="btn btn-outline" onClick={printPdf}><Printer /> PDF</button>
        <button className="btn btn-outline" onClick={downloadWord}><Download /> Word</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 420px) 1fr', gap: 16, alignItems: 'start' }}>
        {/* Editor panel */}
        <div>
          <div className="filter-chips" style={{ marginBottom: 12 }}>
            {(['personal','experience','education','skills','certs','projects','languages'] as const).map((t) => (
              <button key={t} className="filter-chip" aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>
            ))}
          </div>

          <Panel>
            {tab === 'personal' && (
              <div style={{ display: 'grid', gap: 10 }}>
                {(['fullName','title','email','phone','location','website','linkedin'] as (keyof Personal)[]).map((k) => (
                  <label key={k} className="field">
                    <span className="field-label">{k}</span>
                    <input className="input" value={data.personal[k]} onChange={(e) => updatePersonal(k, e.target.value)} />
                  </label>
                ))}
                <label className="field">
                  <span className="field-label">summary</span>
                  <textarea className="input" rows={4} value={data.personal.summary} onChange={(e) => updatePersonal('summary', e.target.value)} />
                </label>
              </div>
            )}

            {tab === 'experience' && (
              <div style={{ display: 'grid', gap: 12 }}>
                {data.experience.map((e, i) => (
                  <div key={i} style={{ border: '1px solid var(--border,#e5e7eb)', borderRadius: 8, padding: 10, display: 'grid', gap: 8 }}>
                    <input className="input" placeholder="Role" value={e.role} onChange={(ev) => updExp(i, 'role', ev.target.value)} />
                    <input className="input" placeholder="Company" value={e.company} onChange={(ev) => updExp(i, 'company', ev.target.value)} />
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input className="input" placeholder="Start (e.g. Jan 2020)" value={e.start} onChange={(ev) => updExp(i, 'start', ev.target.value)} />
                      <input className="input" placeholder="End" value={e.end} onChange={(ev) => updExp(i, 'end', ev.target.value)} disabled={e.current} />
                    </div>
                    <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <input type="checkbox" checked={e.current} onChange={(ev) => updExp(i, 'current', ev.target.checked)} /> Current role
                    </label>
                    <textarea className="input" rows={3} placeholder="Description / achievements" value={e.description} onChange={(ev) => updExp(i, 'description', ev.target.value)} />
                    <button className="btn btn-sm btn-danger" onClick={() => delExp(i)}><Trash2 size={12} /> Remove</button>
                  </div>
                ))}
                <button className="btn btn-outline btn-sm" onClick={addExp}><Plus /> Add experience</button>
              </div>
            )}

            {tab === 'education' && (
              <div style={{ display: 'grid', gap: 12 }}>
                {data.education.map((e, i) => (
                  <div key={i} style={{ border: '1px solid var(--border,#e5e7eb)', borderRadius: 8, padding: 10, display: 'grid', gap: 8 }}>
                    <input className="input" placeholder="School / University" value={e.school} onChange={(ev) => updEdu(i, 'school', ev.target.value)} />
                    <input className="input" placeholder="Degree" value={e.degree} onChange={(ev) => updEdu(i, 'degree', ev.target.value)} />
                    <input className="input" placeholder="Field of study" value={e.field} onChange={(ev) => updEdu(i, 'field', ev.target.value)} />
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input className="input" placeholder="Start" value={e.start} onChange={(ev) => updEdu(i, 'start', ev.target.value)} />
                      <input className="input" placeholder="End" value={e.end} onChange={(ev) => updEdu(i, 'end', ev.target.value)} />
                    </div>
                    <textarea className="input" rows={2} placeholder="Notes" value={e.description} onChange={(ev) => updEdu(i, 'description', ev.target.value)} />
                    <button className="btn btn-sm btn-danger" onClick={() => delEdu(i)}><Trash2 size={12} /> Remove</button>
                  </div>
                ))}
                <button className="btn btn-outline btn-sm" onClick={addEdu}><Plus /> Add education</button>
              </div>
            )}

            {tab === 'skills' && (
              <div style={{ display: 'grid', gap: 8 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {data.skills.map((s, i) => (
                    <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 8px', border: '1px solid var(--border,#e5e7eb)', borderRadius: 999, fontSize: 13 }}>
                      {s}
                      <button onClick={() => setData((d) => ({ ...d, skills: d.skills.filter((_, idx) => idx !== i) }))} style={{ border: 0, background: 'transparent', cursor: 'pointer' }}>×</button>
                    </span>
                  ))}
                </div>
                <input className="input" placeholder="Type a skill and press Enter" onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    const v = (e.target as HTMLInputElement).value.trim()
                    if (v) { setData((d) => ({ ...d, skills: [...d.skills, v] })); (e.target as HTMLInputElement).value = '' }
                  }
                }} />
              </div>
            )}

            {tab === 'certs' && (
              <div style={{ display: 'grid', gap: 12 }}>
                {data.certifications.map((c, i) => (
                  <div key={i} style={{ border: '1px solid var(--border,#e5e7eb)', borderRadius: 8, padding: 10, display: 'grid', gap: 8 }}>
                    <input className="input" placeholder="Certification name" value={c.name} onChange={(ev) => updCert(i, 'name', ev.target.value)} />
                    <input className="input" placeholder="Issuer" value={c.issuer} onChange={(ev) => updCert(i, 'issuer', ev.target.value)} />
                    <input className="input" placeholder="Year" value={c.year} onChange={(ev) => updCert(i, 'year', ev.target.value)} />
                    <button className="btn btn-sm btn-danger" onClick={() => delCert(i)}><Trash2 size={12} /> Remove</button>
                  </div>
                ))}
                <button className="btn btn-outline btn-sm" onClick={addCert}><Plus /> Add certification</button>
              </div>
            )}

            {tab === 'projects' && (
              <div style={{ display: 'grid', gap: 12 }}>
                {data.projects.map((pr, i) => (
                  <div key={i} style={{ border: '1px solid var(--border,#e5e7eb)', borderRadius: 8, padding: 10, display: 'grid', gap: 8 }}>
                    <input className="input" placeholder="Project name" value={pr.name} onChange={(ev) => updProj(i, 'name', ev.target.value)} />
                    <textarea className="input" rows={2} placeholder="Description" value={pr.description} onChange={(ev) => updProj(i, 'description', ev.target.value)} />
                    <input className="input" placeholder="Link" value={pr.link} onChange={(ev) => updProj(i, 'link', ev.target.value)} />
                    <button className="btn btn-sm btn-danger" onClick={() => delProj(i)}><Trash2 size={12} /> Remove</button>
                  </div>
                ))}
                <button className="btn btn-outline btn-sm" onClick={addProj}><Plus /> Add project</button>
              </div>
            )}

            {tab === 'languages' && (
              <div style={{ display: 'grid', gap: 12 }}>
                {data.languages.map((l, i) => (
                  <div key={i} style={{ display: 'flex', gap: 8 }}>
                    <input className="input" placeholder="Language" value={l.name} onChange={(ev) => updLang(i, 'name', ev.target.value)} />
                    <input className="input" placeholder="Level (e.g. Fluent)" value={l.level} onChange={(ev) => updLang(i, 'level', ev.target.value)} />
                    <button className="btn btn-sm btn-danger" onClick={() => delLang(i)}><Trash2 size={12} /></button>
                  </div>
                ))}
                <button className="btn btn-outline btn-sm" onClick={addLang}><Plus /> Add language</button>
              </div>
            )}
          </Panel>
        </div>

        {/* Preview */}
        <div className="cv-print-area" ref={printRef}>
          <CvPreview template={selectedTemplate} data={data} accent={accent} font={font} family={family} />
        </div>
      </div>
    </div>
  )
}

function CvPreview({ template, data, accent, font, family }: { template: any; data: CvData; accent: string; font: string; family: string }) {
  const p = data.personal
  const baseStyle: React.CSSProperties = { fontFamily: font, color: '#1f2937', background: '#fff', padding: 28, borderRadius: 8, boxShadow: '0 2px 12px rgba(0,0,0,.08)', minHeight: 600 }

  const headerBlock = (
    <div>
      <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, color: family === 'minimal' ? '#111' : accent }}>{p.fullName || 'Your Name'}</h1>
      {p.title && <div style={{ fontSize: 14, color: '#4b5563', marginTop: 2 }}>{p.title}</div>}
      <div style={{ fontSize: 12, color: '#6b7280', marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        {[p.email, p.phone, p.location, p.website, p.linkedin].filter(Boolean).map((c, i) => <span key={i}>{c}</span>)}
      </div>
      {p.summary && <p style={{ marginTop: 10, fontSize: 13, lineHeight: 1.5 }}>{p.summary}</p>}
    </div>
  )

  const section = (title: string, children: React.ReactNode) => (
    <div style={{ marginTop: 16 }}>
      <h2 style={{ fontSize: 15, fontWeight: 700, color: accent, borderBottom: `2px solid ${accent}`, paddingBottom: 4, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>{title}</h2>
      {children}
    </div>
  )

  const expBlock = data.experience.length > 0 && section('Experience', data.experience.map((e, i) => (
    <div key={i} style={{ marginBottom: 10 }}>
      <div style={{ fontWeight: 600, fontSize: 14 }}>{e.role} {e.company && <span style={{ fontWeight: 400, color: '#6b7280' }}>— {e.company}</span>}</div>
      <div style={{ fontSize: 12, color: '#6b7280' }}>{e.start} – {e.current ? 'Present' : e.end}</div>
      {e.description && <p style={{ fontSize: 13, marginTop: 4, whiteSpace: 'pre-wrap' }}>{e.description}</p>}
    </div>
  )))

  const eduBlock = data.education.length > 0 && section('Education', data.education.map((e, i) => (
    <div key={i} style={{ marginBottom: 8 }}>
      <div style={{ fontWeight: 600, fontSize: 14 }}>{e.degree} {e.field && <span style={{ fontWeight: 400 }}>in {e.field}</span>}</div>
      <div style={{ fontSize: 12, color: '#6b7280' }}>{e.school} · {e.start} – {e.end}</div>
      {e.description && <p style={{ fontSize: 13, marginTop: 2 }}>{e.description}</p>}
    </div>
  )))

  const skillsBlock = data.skills.length > 0 && section('Skills', (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
      {data.skills.map((s, i) => <span key={i} style={{ fontSize: 12, padding: '2px 8px', background: `${accent}15`, color: accent, borderRadius: 4 }}>{s}</span>)}
    </div>
  ))

  const certBlock = data.certifications.length > 0 && section('Certifications', data.certifications.map((c, i) => (
    <div key={i} style={{ fontSize: 13, marginBottom: 4 }}>{c.name} — {c.issuer} {c.year && `(${c.year})`}</div>
  )))

  const projBlock = data.projects.length > 0 && section('Projects', data.projects.map((pr, i) => (
    <div key={i} style={{ marginBottom: 8 }}>
      <div style={{ fontWeight: 600, fontSize: 14 }}>{pr.name}</div>
      {pr.description && <p style={{ fontSize: 13, marginTop: 2 }}>{pr.description}</p>}
      {pr.link && <div style={{ fontSize: 12, color: accent }}>{pr.link}</div>}
    </div>
  )))

  const langBlock = data.languages.length > 0 && section('Languages', (
    <div style={{ fontSize: 13 }}>{data.languages.map((l) => `${l.name} (${l.level})`).join(' · ')}</div>
  ))

  if (family === 'sidebar') {
    return (
      <div style={{ ...baseStyle, display: 'grid', gridTemplateColumns: '220px 1fr', gap: 0, padding: 0, overflow: 'hidden' }}>
        <div style={{ background: accent, color: '#fff', padding: 24 }}>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>{p.fullName || 'Your Name'}</h1>
          {p.title && <div style={{ fontSize: 12, opacity: 0.9, marginTop: 2 }}>{p.title}</div>}
          <div style={{ marginTop: 16, fontSize: 12, display: 'grid', gap: 6, opacity: 0.95 }}>
            {[p.email, p.phone, p.location, p.website, p.linkedin].filter(Boolean).map((c, i) => <div key={i}>{c}</div>)}
          </div>
          {data.skills.length > 0 && (
            <div style={{ marginTop: 18 }}>
              <div style={{ fontWeight: 700, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, opacity: 0.8 }}>Skills</div>
              <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {data.skills.map((s, i) => <span key={i} style={{ fontSize: 11, padding: '2px 6px', background: 'rgba(255,255,255,.15)', borderRadius: 3 }}>{s}</span>)}
              </div>
            </div>
          )}
          {data.languages.length > 0 && (
            <div style={{ marginTop: 18 }}>
              <div style={{ fontWeight: 700, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, opacity: 0.8 }}>Languages</div>
              <div style={{ marginTop: 6, fontSize: 12, opacity: 0.95 }}>{data.languages.map((l) => `${l.name} (${l.level})`).join(', ')}</div>
            </div>
          )}
          {data.certifications.length > 0 && (
            <div style={{ marginTop: 18 }}>
              <div style={{ fontWeight: 700, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, opacity: 0.8 }}>Certifications</div>
              <div style={{ marginTop: 6, fontSize: 12, opacity: 0.95 }}>{data.certifications.map((c) => c.name).join(', ')}</div>
            </div>
          )}
        </div>
        <div style={{ padding: 24 }}>
          {p.summary && <p style={{ fontSize: 13, lineHeight: 1.5, marginTop: 0 }}>{p.summary}</p>}
          {expBlock}
          {eduBlock}
          {projBlock}
        </div>
      </div>
    )
  }

  if (family === 'modern') {
    return (
      <div style={{ ...baseStyle, padding: 0, overflow: 'hidden' }}>
        <div style={{ background: accent, color: '#fff', padding: 28 }}>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700 }}>{p.fullName || 'Your Name'}</h1>
          {p.title && <div style={{ fontSize: 14, opacity: 0.9, marginTop: 2 }}>{p.title}</div>}
          <div style={{ fontSize: 12, opacity: 0.9, marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            {[p.email, p.phone, p.location, p.website, p.linkedin].filter(Boolean).map((c, i) => <span key={i}>{c}</span>)}
          </div>
        </div>
        <div style={{ padding: 28 }}>
          {p.summary && <p style={{ fontSize: 13, lineHeight: 1.5 }}>{p.summary}</p>}
          {expBlock}
          {eduBlock}
          {skillsBlock}
          {certBlock}
          {projBlock}
          {langBlock}
        </div>
      </div>
    )
  }

  if (family === 'minimal') {
    return (
      <div style={{ ...baseStyle, boxShadow: 'none', border: '1px solid #e5e7eb' }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: '#111' }}>{p.fullName || 'Your Name'}</h1>
        {p.title && <div style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>{p.title}</div>}
        <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 6 }}>{[p.email, p.phone, p.location, p.website, p.linkedin].filter(Boolean).join(' · ')}</div>
        {p.summary && <p style={{ marginTop: 10, fontSize: 13, lineHeight: 1.5 }}>{p.summary}</p>}
        {expBlock}
        {eduBlock}
        {skillsBlock}
        {certBlock}
        {projBlock}
        {langBlock}
      </div>
    )
  }

  // classic default
  return (
    <div style={{ ...baseStyle }}>
      <div style={{ textAlign: 'center', borderBottom: `1px solid ${accent}`, paddingBottom: 10 }}>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, color: accent, fontFamily: 'Georgia, serif' }}>{p.fullName || 'Your Name'}</h1>
        {p.title && <div style={{ fontSize: 13, color: '#4b5563', marginTop: 2 }}>{p.title}</div>}
        <div style={{ fontSize: 11, color: '#6b7280', marginTop: 6 }}>{[p.email, p.phone, p.location, p.website, p.linkedin].filter(Boolean).join(' | ')}</div>
      </div>
      {p.summary && <p style={{ marginTop: 12, fontSize: 13, lineHeight: 1.5, fontStyle: 'italic' }}>{p.summary}</p>}
      {expBlock}
      {eduBlock}
      {skillsBlock}
      {certBlock}
      {projBlock}
      {langBlock}
    </div>
  )
}
