'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, Download, FileText, Plus, Printer, Save, Trash2 } from 'lucide-react'
import { AlignmentType, BorderStyle, Document, Packer, Paragraph, TextRun } from 'docx'
import api from '@/lib/api'
import { itemsOf, useApi } from '@/lib/hooks'
import { toast, PageHeader, Panel, EmptyState, Loading } from './app-ui'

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

type CvStyle = {
  accentColor?: string
  fontFamily?: string
  fontSize?: number
  headingWeight?: number
  lineSpacing?: number
}

type CvData = {
  personal: Personal
  experience: Experience[]
  education: Education[]
  skills: string[]
  certifications: Certification[]
  projects: Project[]
  languages: Language[]
  style?: CvStyle
}

type ResolvedStyle = {
  accentColor: string
  fontFamily: string
  fontSize: number
  headingWeight: number
  lineSpacing: number
}

const emptyData: CvData = {
  personal: { fullName: '', title: '', email: '', phone: '', location: '', website: '', linkedin: '', summary: '' },
  experience: [],
  education: [],
  skills: [],
  certifications: [],
  projects: [],
  languages: [],
  style: {},
}

const DEFAULT_STYLE = { fontSize: 13, headingWeight: 700, lineSpacing: 1.5 }

const FONT_OPTIONS = ['Calibri', 'Arial', 'Helvetica', 'Georgia', 'Times New Roman', 'Garamond', 'Verdana', 'Tahoma', 'Trebuchet MS', 'Inter', 'Poppins', 'Consolas']

const PERSONAL_FIELDS: { key: keyof Personal; label: string; placeholder: string; type?: string }[] = [
  { key: 'fullName', label: 'Full name', placeholder: 'e.g. Chinedu Okafor' },
  { key: 'title', label: 'Professional title', placeholder: 'e.g. Licensed electrician' },
  { key: 'email', label: 'Email address', placeholder: 'e.g. name@example.com', type: 'email' },
  { key: 'phone', label: 'Phone number', placeholder: 'e.g. +234 801 234 5678', type: 'tel' },
  { key: 'location', label: 'Address or location', placeholder: 'e.g. Ikeja, Lagos' },
  { key: 'website', label: 'Website (optional)', placeholder: 'e.g. www.yoursite.com' },
  { key: 'linkedin', label: 'LinkedIn (optional)', placeholder: 'e.g. linkedin.com/in/yourname' },
]

const TABS: { id: 'personal' | 'experience' | 'education' | 'skills' | 'certs' | 'projects' | 'languages' | 'design'; label: string }[] = [
  { id: 'personal', label: 'Personal' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills' },
  { id: 'certs', label: 'Certifications' },
  { id: 'projects', label: 'Projects' },
  { id: 'languages', label: 'Languages' },
  { id: 'design', label: 'Design' },
]

const LAYOUT_FAMILY: Record<string, string> = {
  classic: 'classic', professional: 'classic', finance: 'classic', healthcare: 'classic', legal: 'classic',
  soft: 'classic', entry: 'classic', education: 'classic', executive: 'classic', academic: 'classic', elegant: 'classic',
  modern: 'modern', 'green-accent': 'modern', rose: 'modern', creative: 'modern', marketing: 'modern',
  'bold-header': 'bold-header',
  minimal: 'minimal', 'simple-ats': 'minimal', tech: 'minimal', engineering: 'minimal',
  sidebar: 'sidebar', navy: 'sidebar',
  'two-column': 'two-column',
  compact: 'compact',
}

function familyOf(layout?: string) {
  return LAYOUT_FAMILY[layout || 'classic'] || 'classic'
}

/* ------------------------------------------------------------- colour utils */

function hexToRgb(hex: string) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex.trim())
  if (!m) return { r: 31, g: 41, b: 55 }
  return { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16) }
}

function luminance(hex: string) {
  const { r, g, b } = hexToRgb(hex)
  const f = (v: number) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}

function contrastRatio(a: string, b: string) {
  const la = luminance(a)
  const lb = luminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

/** Picks white or dark text so text on an accent background stays readable. */
function contrastText(bg: string) {
  return contrastRatio(bg, '#ffffff') >= contrastRatio(bg, '#111827') ? '#ffffff' : '#111827'
}

/** Darkens very light accents so accent-coloured text on white stays readable. */
function accentInk(accent: string) {
  if (contrastRatio(accent, '#ffffff') >= 3) return accent
  return '#111827'
}

function docHex(hex: string) {
  const { r, g, b } = hexToRgb(hex)
  return [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()
}

function validHex(value: string) {
  return /^#[0-9a-f]{6}$/i.test(value.trim()) ? value.trim() : '#1f2937'
}

export function CvBuilder() {
  const { data: tplData } = useApi<any[]>('/cv/templates')
  const templates = itemsOf<any>(tplData)
  const [resumes, setResumes] = useState<any[]>([])
  const [loadingResumes, setLoadingResumes] = useState(true)
  const [view, setView] = useState<'list' | 'editor'>('list')
  const [currentId, setCurrentId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [templateId, setTemplateId] = useState('')
  const [data, setData] = useState<CvData>(emptyData)
  const [saving, setSaving] = useState(false)
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('personal')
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
      const raw = resume.data || {}
      setCurrentId(resume.id)
      setTitle(resume.title || '')
      setTemplateId(resume.templateId || resume.template?.id || '')
      setData({
        personal: { ...emptyData.personal, ...(raw.personal || {}) },
        experience: Array.isArray(raw.experience) ? raw.experience : [],
        education: Array.isArray(raw.education) ? raw.education : [],
        skills: Array.isArray(raw.skills) ? raw.skills : [],
        certifications: Array.isArray(raw.certifications) ? raw.certifications : [],
        projects: Array.isArray(raw.projects) ? raw.projects : [],
        languages: Array.isArray(raw.languages) ? raw.languages : [],
        style: raw.style || {},
      })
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
  const updateStyle = (patch: Partial<CvStyle>) => setData((d) => ({ ...d, style: { ...(d.style || {}), ...patch } }))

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

  const style: ResolvedStyle = {
    accentColor: validHex(data.style?.accentColor || selectedTemplate?.accentColor || '#1f2937'),
    fontFamily: data.style?.fontFamily || selectedTemplate?.fontFamily || 'Calibri',
    fontSize: Number(data.style?.fontSize) || DEFAULT_STYLE.fontSize,
    headingWeight: Number(data.style?.headingWeight) || DEFAULT_STYLE.headingWeight,
    lineSpacing: Number(data.style?.lineSpacing) || DEFAULT_STYLE.lineSpacing,
  }
  const family = familyOf(selectedTemplate?.layout)

  const printPdf = () => {
    window.print()
  }

  const downloadWord = async () => {
    const d = data
    const p = d.personal
    const accentHex = docHex(style.accentColor)
    const font = style.fontFamily
    const bodyHalf = Math.max(18, Math.round((style.fontSize - 2) * 2))
    const line = Math.round(240 * style.lineSpacing)
    const headingBold = style.headingWeight >= 600
    const centered = family === 'classic' || family === 'bold-header' || family === 'compact'
    const contacts = [
      ['Email', p.email], ['Phone', p.phone], ['Address', p.location], ['Website', p.website], ['LinkedIn', p.linkedin],
    ].filter(([, v]) => Boolean(v)) as [string, string][]
    const children: Paragraph[] = []

    const sectionHeading = (text: string) =>
      new Paragraph({
        keepNext: true,
        spacing: { before: 260, after: 110, line },
        border: { bottom: { color: accentHex, space: 3, style: BorderStyle.SINGLE, size: 8 } },
        children: [new TextRun({ text: text.toUpperCase(), bold: headingBold, size: bodyHalf + 2, color: accentHex, font })],
      })

    const body = (text: string, opts: { bold?: boolean; italic?: boolean; color?: string; after?: number; before?: number } = {}) =>
      new Paragraph({
        spacing: { after: opts.after ?? 70, before: opts.before ?? 0, line },
        children: [new TextRun({ text, bold: opts.bold, italics: opts.italic, color: opts.color || '1F2937', font, size: bodyHalf })],
      })

    const nameParagraph = new Paragraph({
      alignment: centered ? AlignmentType.CENTER : AlignmentType.LEFT,
      spacing: { after: 70, line },
      children: [new TextRun({ text: p.fullName || 'Your Name', bold: true, size: bodyHalf + 14, color: accentHex, font })],
    })
    children.push(nameParagraph)
    if (p.title) {
      children.push(new Paragraph({
        alignment: centered ? AlignmentType.CENTER : AlignmentType.LEFT,
        spacing: { after: 90, line },
        children: [new TextRun({ text: p.title, size: bodyHalf + 1, color: '374151', font })],
      }))
    }
    if (contacts.length) {
      const runs: TextRun[] = []
      contacts.forEach(([label, value], i) => {
        if (i > 0) runs.push(new TextRun({ text: '   |   ', color: '9CA3AF', font, size: bodyHalf - 1 }))
        runs.push(new TextRun({ text: `${label}: `, bold: true, color: '4B5563', font, size: bodyHalf - 1 }))
        runs.push(new TextRun({ text: value, color: '4B5563', font, size: bodyHalf - 1 }))
      })
      const contactPara = new Paragraph({
        alignment: centered ? AlignmentType.CENTER : AlignmentType.LEFT,
        spacing: { after: 160, line },
        border: centered ? undefined : { bottom: { color: accentHex, space: 6, style: BorderStyle.SINGLE, size: 6 } },
        children: runs,
      })
      children.push(contactPara)
    }

    if (p.summary) {
      children.push(sectionHeading('Professional Summary'))
      children.push(body(p.summary, { after: 120 }))
    }
    if (d.experience.length) {
      children.push(sectionHeading('Work Experience'))
      for (const e of d.experience) {
        const titleRuns: TextRun[] = [
          new TextRun({ text: [e.role, e.company].filter(Boolean).join(' — ') || 'Role', bold: true, color: '1F2937', font, size: bodyHalf }),
        ]
        children.push(new Paragraph({
          keepNext: true,
          spacing: { before: 120, after: 20, line },
          children: titleRuns,
        }))
        const dates = [e.start, e.current ? 'Present' : e.end].filter(Boolean).join(' – ')
        if (dates) children.push(body(dates, { color: '6B7280', after: 40 }))
        if (e.description) children.push(body(e.description, { after: 100 }))
      }
    }
    if (d.education.length) {
      children.push(sectionHeading('Education'))
      for (const e of d.education) {
        children.push(new Paragraph({
          keepNext: true,
          spacing: { before: 100, after: 20, line },
          children: [new TextRun({ text: [e.degree, e.field].filter(Boolean).join(' in ') || 'Qualification', bold: true, color: '1F2937', font, size: bodyHalf })],
        }))
        const line2 = [[e.school, [e.start, e.end].filter(Boolean).join(' – ')].filter(Boolean).join(' · ')].filter(Boolean).join('')
        if (line2) children.push(body(line2, { color: '6B7280', after: 40 }))
        if (e.description) children.push(body(e.description, { after: 90 }))
      }
    }
    if (d.skills.length) {
      children.push(sectionHeading('Skills'))
      children.push(body(d.skills.join('  •  '), { after: 110 }))
    }
    if (d.certifications.length) {
      children.push(sectionHeading('Certifications'))
      for (const c of d.certifications) {
        children.push(body([c.name, c.issuer, c.year && `(${c.year})`].filter(Boolean).join(' — '), { after: 60 }))
      }
    }
    if (d.projects.length) {
      children.push(sectionHeading('Projects'))
      for (const pr of d.projects) {
        children.push(new Paragraph({
          keepNext: true,
          spacing: { before: 100, after: 20, line },
          children: [new TextRun({ text: pr.name || 'Project', bold: true, color: '1F2937', font, size: bodyHalf })],
        }))
        if (pr.description) children.push(body(pr.description, { after: 30 }))
        if (pr.link) children.push(body(pr.link, { color: accentHex, after: 90 }))
      }
    }
    if (d.languages.length) {
      children.push(sectionHeading('Languages'))
      children.push(body(d.languages.map((l) => [l.name, l.level && `(${l.level})`].filter(Boolean).join(' ')).join('  •  '), { after: 100 }))
    }

    const doc = new Document({
      styles: {
        default: {
          document: {
            run: { font, size: bodyHalf, color: '1F2937' },
            paragraph: { spacing: { line, after: 80 } },
          },
        },
      },
      sections: [{
        properties: { page: { margin: { top: 900, right: 1000, bottom: 900, left: 1000 } } },
        children,
      }],
    })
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
          .cv-print-area, .cv-print-area * { visibility: visible; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .cv-print-area { position: absolute; left: 0; top: 0; width: 100%; }
        }
      `}</style>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        <button className="btn btn-outline btn-sm" onClick={() => setView('list')}><ArrowLeft /> Back</button>
        <input className="input" style={{ flex: '1 1 200px', maxWidth: 260 }} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="CV title" />
        <select className="input" style={{ maxWidth: 220 }} value={templateId} onChange={(e) => setTemplateId(e.target.value)} aria-label="Template">
          {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <button className="btn btn-primary" onClick={save} disabled={saving}><Save /> {saving ? 'Saving…' : 'Save'}</button>
        <button className="btn btn-outline" onClick={printPdf} title="Your browser's print window opens. Choose 'Save as PDF' as the destination."><Printer /> Save as PDF</button>
        <button className="btn btn-outline" onClick={downloadWord}><Download /> Word</button>
      </div>
      <p className="field-hint" style={{ margin: '-8px 0 14px' }}>PDF opens your browser print window. Choose &ldquo;Save as PDF&rdquo; as the destination. Word downloads a styled .docx file.</p>

      <div className="cv-editor-grid">
        {/* Editor panel */}
        <div>
          <div className="filter-chips" style={{ marginBottom: 12 }}>
            {TABS.map((t) => (
              <button key={t.id} className="filter-chip" aria-pressed={tab === t.id} onClick={() => setTab(t.id)}>{t.label}</button>
            ))}
          </div>

          <Panel>
            {tab === 'personal' && (
              <div style={{ display: 'grid', gap: 10 }}>
                {PERSONAL_FIELDS.map((f) => (
                  <label key={f.key} className="field">
                    <span className="field-label">{f.label}</span>
                    <input
                      className="input"
                      type={f.type || 'text'}
                      placeholder={f.placeholder}
                      value={data.personal[f.key]}
                      onChange={(e) => updatePersonal(f.key, e.target.value)}
                    />
                  </label>
                ))}
                <label className="field">
                  <span className="field-label">Professional summary</span>
                  <textarea className="input" rows={4} placeholder="Write 2 to 4 sentences about your experience, strengths and the work you want." value={data.personal.summary} onChange={(e) => updatePersonal('summary', e.target.value)} />
                  <span className="field-hint">Start with a capital letter. Example: &ldquo;Detail-oriented electrician with 6 years of experience in home wiring.&rdquo;</span>
                </label>
              </div>
            )}

            {tab === 'design' && (
              <div style={{ display: 'grid', gap: 14 }}>
                <label className="field">
                  <span className="field-label">Accent colour</span>
                  <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input
                      type="color"
                      aria-label="Pick accent colour"
                      value={style.accentColor}
                      onChange={(e) => updateStyle({ accentColor: e.target.value })}
                      style={{ width: 48, height: 42, padding: 3, border: '1px solid var(--line-strong)', borderRadius: 8, background: '#fff', flex: 'none' }}
                    />
                    <input
                      className="input"
                      value={data.style?.accentColor ?? style.accentColor}
                      onChange={(e) => updateStyle({ accentColor: e.target.value })}
                      placeholder="#1f2937"
                      maxLength={7}
                    />
                  </span>
                  <span className="field-hint">Used for headings, lines and header bands. Text colour adjusts automatically so it stays readable.</span>
                </label>
                <label className="field">
                  <span className="field-label">Font</span>
                  <select className="input" value={style.fontFamily} onChange={(e) => updateStyle({ fontFamily: e.target.value })}>
                    {FONT_OPTIONS.map((f) => <option key={f} value={f} style={{ fontFamily: f }}>{f}</option>)}
                  </select>
                </label>
                <div className="form-grid-2">
                  <label className="field">
                    <span className="field-label">Text size</span>
                    <select className="input" value={style.fontSize} onChange={(e) => updateStyle({ fontSize: Number(e.target.value) })}>
                      <option value={12}>Small</option>
                      <option value={13}>Medium</option>
                      <option value={14}>Large</option>
                      <option value={15}>Extra large</option>
                    </select>
                  </label>
                  <label className="field">
                    <span className="field-label">Heading weight</span>
                    <select className="input" value={style.headingWeight} onChange={(e) => updateStyle({ headingWeight: Number(e.target.value) })}>
                      <option value={600}>Semi-bold</option>
                      <option value={700}>Bold</option>
                      <option value={800}>Extra bold</option>
                    </select>
                  </label>
                </div>
                <label className="field">
                  <span className="field-label">Line spacing: {Number(style.lineSpacing).toFixed(1)}</span>
                  <input
                    type="range"
                    min={1.1}
                    max={2}
                    step={0.1}
                    value={style.lineSpacing}
                    onChange={(e) => updateStyle({ lineSpacing: Number(e.target.value) })}
                    style={{ width: '100%', accentColor: style.accentColor }}
                  />
                  <span className="field-hint">Lower = compact. Higher = more space between lines.</span>
                </label>
                <p className="field-hint">These settings are saved with this CV. Use the template list for preset styles.</p>
              </div>
            )}

            {tab === 'experience' && (
              <div style={{ display: 'grid', gap: 12 }}>
                {data.experience.map((e, i) => (
                  <div key={i} style={{ border: '1px solid var(--border,#e5e7eb)', borderRadius: 8, padding: 10, display: 'grid', gap: 8 }}>
                    <input className="input" placeholder="Role, e.g. Electrician" value={e.role} onChange={(ev) => updExp(i, 'role', ev.target.value)} />
                    <input className="input" placeholder="Company or client" value={e.company} onChange={(ev) => updExp(i, 'company', ev.target.value)} />
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input className="input" placeholder="Start (e.g. Jan 2020)" value={e.start} onChange={(ev) => updExp(i, 'start', ev.target.value)} />
                      <input className="input" placeholder="End" value={e.end} onChange={(ev) => updExp(i, 'end', ev.target.value)} disabled={e.current} />
                    </div>
                    <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <input type="checkbox" checked={e.current} onChange={(ev) => updExp(i, 'current', ev.target.checked)} /> Current role
                    </label>
                    <textarea className="input" rows={3} placeholder="What you did and what you achieved" value={e.description} onChange={(ev) => updExp(i, 'description', ev.target.value)} />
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
                    <input className="input" placeholder="School or university" value={e.school} onChange={(ev) => updEdu(i, 'school', ev.target.value)} />
                    <input className="input" placeholder="Degree" value={e.degree} onChange={(ev) => updEdu(i, 'degree', ev.target.value)} />
                    <input className="input" placeholder="Field of study" value={e.field} onChange={(ev) => updEdu(i, 'field', ev.target.value)} />
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input className="input" placeholder="Start" value={e.start} onChange={(ev) => updEdu(i, 'start', ev.target.value)} />
                      <input className="input" placeholder="End" value={e.end} onChange={(ev) => updEdu(i, 'end', ev.target.value)} />
                    </div>
                    <textarea className="input" rows={2} placeholder="Notes (optional)" value={e.description} onChange={(ev) => updEdu(i, 'description', ev.target.value)} />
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
                      <button onClick={() => setData((d) => ({ ...d, skills: d.skills.filter((_, idx) => idx !== i) }))} style={{ border: 0, background: 'transparent', cursor: 'pointer' }} aria-label={`Remove ${s}`}>×</button>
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
                    <button className="btn btn-sm btn-danger" onClick={() => delLang(i)} aria-label="Remove language"><Trash2 size={12} /></button>
                  </div>
                ))}
                <button className="btn btn-outline btn-sm" onClick={addLang}><Plus /> Add language</button>
              </div>
            )}
          </Panel>
        </div>

        {/* Preview */}
        <div className="cv-print-area" ref={printRef}>
          <CvPreview data={data} style={style} family={family} />
        </div>
      </div>
    </div>
  )
}

function CvPreview({ data, style, family }: { data: CvData; style: ResolvedStyle; family: string }) {
  const p = data.personal
  const accent = style.accentColor
  const onAccent = contrastText(accent)
  const ink = accentInk(accent)
  const lineHeight = style.lineSpacing
  const headingWeight = style.headingWeight
  const baseFont = style.fontSize
  const compact = family === 'compact'

  const baseStyle: React.CSSProperties = {
    fontFamily: style.fontFamily,
    fontSize: baseFont,
    lineHeight,
    color: '#1f2937',
    background: '#fff',
    padding: compact ? 20 : 28,
    borderRadius: 8,
    boxShadow: '0 2px 12px rgba(0,0,0,.08)',
    minHeight: 600,
  }

  const contacts = [
    { label: 'Email', value: p.email },
    { label: 'Phone', value: p.phone },
    { label: 'Address', value: p.location },
    { label: 'Website', value: p.website },
    { label: 'LinkedIn', value: p.linkedin },
  ].filter((c) => c.value)

  const contactLine = (color: string, stacked = false) =>
    stacked ? (
      <div style={{ display: 'grid', gap: 5, fontSize: '0.86em' }}>
        {contacts.map((c) => (
          <div key={c.label} style={{ color, overflowWrap: 'anywhere' }}>
            <span style={{ fontWeight: 600 }}>{c.label}:</span> {c.value}
          </div>
        ))}
      </div>
    ) : (
      <div style={{ fontSize: '0.84em', color, display: 'flex', flexWrap: 'wrap', gap: '4px 14px' }}>
        {contacts.map((c) => (
          <span key={c.label}>
            <span style={{ fontWeight: 600 }}>{c.label}:</span> {c.value}
          </span>
        ))}
      </div>
    )

  const section = (title: string, children: React.ReactNode) => (
    <div style={{ marginTop: compact ? 10 : 18 }}>
      <h2 style={{ fontSize: '1.12em', fontWeight: headingWeight, color: ink, borderBottom: `2px solid ${accent}`, paddingBottom: 4, marginBottom: compact ? 6 : 9, textTransform: 'uppercase', letterSpacing: 0.6 }}>{title}</h2>
      {children}
    </div>
  )

  const expBlock = data.experience.length > 0 && section('Experience', data.experience.map((e, i) => (
    <div key={i} style={{ marginBottom: compact ? 7 : 12 }}>
      <div style={{ fontWeight: headingWeight, fontSize: '1.05em' }}>{e.role} {e.company && <span style={{ fontWeight: 400, color: '#4b5563' }}>— {e.company}</span>}</div>
      <div style={{ fontSize: '0.88em', color: '#6b7280' }}>{[e.start, e.current ? 'Present' : e.end].filter(Boolean).join(' – ')}</div>
      {e.description && <p style={{ fontSize: '0.95em', marginTop: 4, marginBottom: 0, whiteSpace: 'pre-wrap', lineHeight }}>{e.description}</p>}
    </div>
  )))

  const eduBlock = data.education.length > 0 && section('Education', data.education.map((e, i) => (
    <div key={i} style={{ marginBottom: compact ? 6 : 10 }}>
      <div style={{ fontWeight: headingWeight, fontSize: '1.05em' }}>{e.degree} {e.field && <span style={{ fontWeight: 400 }}>in {e.field}</span>}</div>
      <div style={{ fontSize: '0.88em', color: '#6b7280' }}>{[e.school, [e.start, e.end].filter(Boolean).join(' – ')].filter(Boolean).join(' · ')}</div>
      {e.description && <p style={{ fontSize: '0.95em', marginTop: 3, marginBottom: 0, lineHeight }}>{e.description}</p>}
    </div>
  )))

  const skillsBlock = data.skills.length > 0 && section('Skills', (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
      {data.skills.map((s, i) => <span key={i} style={{ fontSize: '0.86em', padding: '3px 9px', background: `${accent}18`, color: ink, borderRadius: 4 }}>{s}</span>)}
    </div>
  ))

  const certBlock = data.certifications.length > 0 && section('Certifications', data.certifications.map((c, i) => (
    <div key={i} style={{ fontSize: '0.95em', marginBottom: 4 }}>{c.name}{c.issuer && ` — ${c.issuer}`}{c.year && ` (${c.year})`}</div>
  )))

  const projBlock = data.projects.length > 0 && section('Projects', data.projects.map((pr, i) => (
    <div key={i} style={{ marginBottom: compact ? 6 : 10 }}>
      <div style={{ fontWeight: headingWeight, fontSize: '1.05em' }}>{pr.name}</div>
      {pr.description && <p style={{ fontSize: '0.95em', marginTop: 2, marginBottom: 0, lineHeight }}>{pr.description}</p>}
      {pr.link && <div style={{ fontSize: '0.88em', color: ink }}>{pr.link}</div>}
    </div>
  )))

  const langBlock = data.languages.length > 0 && section('Languages', (
    <div style={{ fontSize: '0.95em' }}>{data.languages.map((l) => [l.name, l.level && `(${l.level})`].filter(Boolean).join(' ')).join(' · ')}</div>
  ))

  if (family === 'bold-header') {
    return (
      <div style={{ ...baseStyle, padding: 0, overflow: 'hidden' }}>
        <div style={{ background: accent, color: onAccent, padding: '32px 30px 26px' }}>
          <h1 style={{ margin: 0, fontSize: '1.85em', fontWeight: Math.max(800, headingWeight), color: onAccent, textTransform: 'uppercase', letterSpacing: 1 }}>{p.fullName || 'Your Name'}</h1>
          {p.title && <div style={{ fontSize: '1.05em', fontWeight: 600, marginTop: 4, color: onAccent }}>{p.title}</div>}
          {contacts.length > 0 && <div style={{ marginTop: 12 }}>{contactLine(onAccent)}</div>}
        </div>
        <div style={{ padding: '4px 30px 30px' }}>
          {p.summary && <p style={{ fontSize: '0.97em', lineHeight, marginTop: 14 }}>{p.summary}</p>}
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

  if (family === 'two-column') {
    return (
      <div style={{ ...baseStyle, padding: 0, display: 'grid', gridTemplateColumns: 'minmax(0, 1.65fr) minmax(0, 1fr)' }}>
        <div style={{ padding: 28, minWidth: 0 }}>
          <h1 style={{ margin: 0, fontSize: '1.85em', fontWeight: headingWeight, color: ink }}>{p.fullName || 'Your Name'}</h1>
          {p.title && <div style={{ fontSize: '1.05em', color: '#4b5563', marginTop: 3 }}>{p.title}</div>}
          {p.summary && <p style={{ fontSize: '0.97em', lineHeight, marginTop: 12 }}>{p.summary}</p>}
          {expBlock}
          {projBlock}
        </div>
        <aside style={{ padding: '28px 24px', background: '#f8fafc', borderLeft: `3px solid ${accent}`, display: 'grid', alignContent: 'start', gap: 4, minWidth: 0 }}>
          {contacts.length > 0 && (
            <div>
              <div style={{ fontSize: '0.86em', fontWeight: headingWeight, color: ink, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 8 }}>Contact</div>
              {contactLine('#374151', true)}
            </div>
          )}
          {eduBlock}
          {skillsBlock}
          {certBlock}
          {langBlock}
        </aside>
      </div>
    )
  }

  if (family === 'sidebar') {
    return (
      <div style={{ ...baseStyle, display: 'grid', gridTemplateColumns: '240px minmax(0, 1fr)', gap: 0, padding: 0, overflow: 'hidden' }}>
        <div style={{ background: accent, color: onAccent, padding: 28 }}>
          <h1 style={{ margin: 0, fontSize: '1.45em', fontWeight: headingWeight, color: onAccent }}>{p.fullName || 'Your Name'}</h1>
          {p.title && <div style={{ fontSize: '0.92em', marginTop: 4, color: onAccent }}>{p.title}</div>}
          {contacts.length > 0 && (
            <div style={{ marginTop: 18 }}>
              <div style={{ fontWeight: headingWeight, fontSize: '0.82em', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>Contact</div>
              {contactLine(onAccent, true)}
            </div>
          )}
          {data.skills.length > 0 && (
            <div style={{ marginTop: 20 }}>
              <div style={{ fontWeight: headingWeight, fontSize: '0.82em', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>Skills</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {data.skills.map((s, i) => <span key={i} style={{ fontSize: '0.82em', padding: '2px 7px', background: 'rgba(255,255,255,.18)', borderRadius: 3, color: onAccent }}>{s}</span>)}
              </div>
            </div>
          )}
          {data.languages.length > 0 && (
            <div style={{ marginTop: 20 }}>
              <div style={{ fontWeight: headingWeight, fontSize: '0.82em', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>Languages</div>
              <div style={{ fontSize: '0.88em', color: onAccent }}>{data.languages.map((l) => [l.name, l.level && `(${l.level})`].filter(Boolean).join(' ')).join(', ')}</div>
            </div>
          )}
          {data.certifications.length > 0 && (
            <div style={{ marginTop: 20 }}>
              <div style={{ fontWeight: headingWeight, fontSize: '0.82em', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>Certifications</div>
              <div style={{ fontSize: '0.88em', color: onAccent }}>{data.certifications.map((c) => c.name).join(', ')}</div>
            </div>
          )}
        </div>
        <div style={{ padding: 28, minWidth: 0 }}>
          {p.summary && <p style={{ fontSize: '0.97em', lineHeight, marginTop: 0 }}>{p.summary}</p>}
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
        <div style={{ background: accent, color: onAccent, padding: '28px 30px' }}>
          <h1 style={{ margin: 0, fontSize: '1.95em', fontWeight: headingWeight, color: onAccent }}>{p.fullName || 'Your Name'}</h1>
          {p.title && <div style={{ fontSize: '1.02em', marginTop: 3, color: onAccent }}>{p.title}</div>}
          {contacts.length > 0 && <div style={{ marginTop: 10 }}>{contactLine(onAccent)}</div>}
        </div>
        <div style={{ padding: 28 }}>
          {p.summary && <p style={{ fontSize: '0.97em', lineHeight, marginTop: 0 }}>{p.summary}</p>}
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
        <h1 style={{ margin: 0, fontSize: '1.75em', fontWeight: headingWeight, color: '#111' }}>{p.fullName || 'Your Name'}</h1>
        {p.title && <div style={{ fontSize: '1em', color: '#4b5563', marginTop: 2 }}>{p.title}</div>}
        {contacts.length > 0 && <div style={{ marginTop: 8 }}>{contactLine('#4b5563')}</div>}
        {p.summary && <p style={{ marginTop: 12, fontSize: '0.97em', lineHeight }}>{p.summary}</p>}
        {expBlock}
        {eduBlock}
        {skillsBlock}
        {certBlock}
        {projBlock}
        {langBlock}
      </div>
    )
  }

  // classic / compact default
  return (
    <div style={{ ...baseStyle }}>
      <div style={{ textAlign: 'center', borderBottom: `1px solid ${accent}`, paddingBottom: 10 }}>
        <h1 style={{ margin: 0, fontSize: compact ? '1.6em' : '1.9em', fontWeight: headingWeight, color: ink, fontFamily: `Georgia, ${style.fontFamily}, serif` }}>{p.fullName || 'Your Name'}</h1>
        {p.title && <div style={{ fontSize: '0.98em', color: '#4b5563', marginTop: 3 }}>{p.title}</div>}
        {contacts.length > 0 && <div style={{ marginTop: 8, display: 'flex', justifyContent: 'center' }}>{contactLine('#4b5563')}</div>}
      </div>
      {p.summary && <p style={{ marginTop: 12, fontSize: '0.97em', lineHeight, fontStyle: 'italic' }}>{p.summary}</p>}
      {expBlock}
      {eduBlock}
      {skillsBlock}
      {certBlock}
      {projBlock}
      {langBlock}
    </div>
  )
}
