'use client'

import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, Plus, Save, Trash2, Globe, Copy } from 'lucide-react'
import api from '@/lib/api'
import { itemsOf, useApi } from '@/lib/hooks'
import { toast, PageHeader, Panel, EmptyState, Loading } from './app-ui'

type PageData = {
  title: string
  slug: string
  tagline: string
  about: string
  logoUrl: string
  coverUrl: string
  accentColor: string
  layout: string
  isPublished: boolean
  services: { name: string; description: string; price: string }[]
  contact: { email: string; phone: string; whatsapp: string; website: string; location: string }
}

const empty: PageData = {
  title: '',
  slug: '',
  tagline: '',
  about: '',
  logoUrl: '',
  coverUrl: '',
  accentColor: '#0f766e',
  layout: 'classic',
  isPublished: false,
  services: [],
  contact: { email: '', phone: '', whatsapp: '', website: '', location: '' },
}

export function BusinessPageBuilder() {
  const [pages, setPages] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<'list' | 'editor'>('list')
  const [currentId, setCurrentId] = useState<string | null>(null)
  const [data, setData] = useState<PageData>(empty)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const r: any = await api.get('/business-pages/mine')
      setPages(itemsOf(r))
    } catch (e: any) {
      toast.error(e?.message || 'Failed to load pages')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const openEditor = (p?: any) => {
    if (p) {
      setCurrentId(p.id)
      setData({ ...empty, ...p, services: p.services || [], contact: p.contact || empty.contact })
    } else {
      setCurrentId(null)
      setData(empty)
    }
    setView('editor')
  }

  const save = async () => {
    setSaving(true)
    try {
      if (currentId) {
        await api.patch(`/business-pages/${currentId}`, data)
      } else {
        const r: any = await api.post('/business-pages', data)
        setCurrentId(r?.id)
      }
      toast.success('Saved')
      await load()
    } catch (e: any) {
      toast.error(e?.message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (id: string) => {
    try {
      await api.delete(`/business-pages/${id}`)
      toast.success('Deleted')
      await load()
    } catch (e: any) {
      toast.error(e?.message || 'Delete failed')
    }
  }

  const addService = () => setData((d) => ({ ...d, services: [...d.services, { name: '', description: '', price: '' }] }))
  const updService = (i: number, k: string, v: string) => setData((d) => { const arr = [...d.services]; arr[i] = { ...arr[i], [k]: v }; return { ...d, services: arr } })
  const delService = (i: number) => setData((d) => ({ ...d, services: d.services.filter((_, idx) => idx !== i) }))

  const publicUrl = currentId ? `${typeof window !== 'undefined' ? window.location.origin : ''}/b/${data.slug || ''}` : ''

  if (view === 'list') {
    return (
      <div>
        <PageHeader title="Business page" description="Create a beautiful, shareable page for your business." actions={<button className="btn btn-primary" onClick={() => openEditor()}><Plus /> New page</button>} />
        {loading ? <Loading /> : pages.length === 0 ? (
          <EmptyState icon={Globe} title="No business pages yet" body="Create your first page and share the link with clients." action={<button className="btn btn-primary" onClick={() => openEditor()}><Plus /> Create page</button>} />
        ) : (
          <div className="grid-2" style={{ marginTop: 16 }}>
            {pages.map((p) => (
              <Panel key={p.id} title={p.title} description={p.slug} actions={
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="btn btn-sm btn-outline" onClick={() => openEditor(p)}><Globe size={14} /> Edit</button>
                  <button className="btn btn-sm btn-danger" onClick={() => remove(p.id)}><Trash2 size={14} /></button>
                </div>
              }>
                <small className="muted">{p.isPublished ? 'Published' : 'Draft'} · /b/{p.slug}</small>
              </Panel>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        <button className="btn btn-outline btn-sm" onClick={() => setView('list')}><ArrowLeft /> Back</button>
        <input className="input" style={{ flex: '1 1 200px', maxWidth: 260 }} value={data.title} onChange={(e) => setData((d) => ({ ...d, title: e.target.value }))} placeholder="Business name" />
        <button className="btn btn-primary" onClick={save} disabled={saving}><Save /> {saving ? 'Saving…' : 'Save'}</button>
        {data.isPublished && data.slug && (
          <button className="btn btn-outline" onClick={() => { navigator.clipboard.writeText(publicUrl); toast.success('Link copied') }}><Copy /> Copy link</button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 460px) 1fr', gap: 16, alignItems: 'start' }}>
        <div style={{ display: 'grid', gap: 12 }}>
          <Panel title="Basics">
            <label className="field"><span className="field-label">Title</span><input className="input" value={data.title} onChange={(e) => setData((d) => ({ ...d, title: e.target.value }))} /></label>
            <label className="field"><span className="field-label">Slug (URL)</span><input className="input" value={data.slug} onChange={(e) => setData((d) => ({ ...d, slug: e.target.value }))} placeholder="my-business" /></label>
            <label className="field"><span className="field-label">Tagline</span><input className="input" value={data.tagline} onChange={(e) => setData((d) => ({ ...d, tagline: e.target.value }))} /></label>
            <label className="field"><span className="field-label">About</span><textarea className="input" rows={4} value={data.about} onChange={(e) => setData((d) => ({ ...d, about: e.target.value }))} /></label>
            <label className="field"><span className="field-label">Logo URL</span><input className="input" value={data.logoUrl} onChange={(e) => setData((d) => ({ ...d, logoUrl: e.target.value }))} /></label>
            <label className="field"><span className="field-label">Cover URL</span><input className="input" value={data.coverUrl} onChange={(e) => setData((d) => ({ ...d, coverUrl: e.target.value }))} /></label>
            <label className="field"><span className="field-label">Accent color</span><input className="input" value={data.accentColor} onChange={(e) => setData((d) => ({ ...d, accentColor: e.target.value }))} /></label>
            <label className="field"><span className="field-label">Layout</span>
              <select className="input" value={data.layout} onChange={(e) => setData((d) => ({ ...d, layout: e.target.value }))}>
                <option value="classic">Classic</option><option value="modern">Modern</option><option value="minimal">Minimal</option>
              </select>
            </label>
            <label className="check-row"><input type="checkbox" checked={data.isPublished} onChange={(e) => setData((d) => ({ ...d, isPublished: e.target.checked }))} /> Published (visible to public)</label>
          </Panel>

          <Panel title="Services">
            <div style={{ display: 'grid', gap: 8 }}>
              {data.services.map((s, i) => (
                <div key={i} style={{ border: '1px solid var(--border,#e5e7eb)', borderRadius: 8, padding: 10, display: 'grid', gap: 6 }}>
                  <input className="input" placeholder="Service name" value={s.name} onChange={(e) => updService(i, 'name', e.target.value)} />
                  <textarea className="input" rows={2} placeholder="Description" value={s.description} onChange={(e) => updService(i, 'description', e.target.value)} />
                  <input className="input" placeholder="Price" value={s.price} onChange={(e) => updService(i, 'price', e.target.value)} />
                  <button className="btn btn-sm btn-danger" onClick={() => delService(i)}><Trash2 size={12} /> Remove</button>
                </div>
              ))}
              <button className="btn btn-outline btn-sm" onClick={addService}><Plus /> Add service</button>
            </div>
          </Panel>

          <Panel title="Contact">
            {(['email', 'phone', 'whatsapp', 'website', 'location'] as const).map((k) => (
              <label key={k} className="field">
                <span className="field-label">{k}</span>
                <input className="input" value={data.contact[k]} onChange={(e) => setData((d) => ({ ...d, contact: { ...d.contact, [k]: e.target.value } }))} />
              </label>
            ))}
          </Panel>
        </div>

        {/* Preview */}
        <div style={{ fontFamily: 'inherit', background: '#fff', borderRadius: 8, boxShadow: '0 2px 12px rgba(0,0,0,.08)', overflow: 'hidden', color: '#1f2937' }}>
          {data.coverUrl && <div style={{ height: 160, backgroundImage: `url(${data.coverUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />}
          <div style={{ padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {data.logoUrl && <img src={data.logoUrl} alt="" style={{ width: 56, height: 56, borderRadius: 8, objectFit: 'cover' }} />}
              <div>
                <h1 style={{ margin: 0, color: data.accentColor }}>{data.title || 'Your Business'}</h1>
                {data.tagline && <div style={{ color: '#6b7280', fontSize: 13 }}>{data.tagline}</div>}
              </div>
            </div>
            {data.about && <p style={{ marginTop: 12, fontSize: 14, lineHeight: 1.6 }}>{data.about}</p>}
            {data.services.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <h2 style={{ color: data.accentColor, fontSize: 16 }}>Services</h2>
                <div style={{ display: 'grid', gap: 8 }}>
                  {data.services.map((s, i) => (
                    <div key={i} style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 10 }}>
                      <div style={{ fontWeight: 600 }}>{s.name} {s.price && <span style={{ color: data.accentColor }}>· {s.price}</span>}</div>
                      <div style={{ fontSize: 13, color: '#6b7280' }}>{s.description}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div style={{ marginTop: 16, fontSize: 13, color: '#6b7280' }}>
              {data.contact.location && <div>📍 {data.contact.location}</div>}
              {data.contact.email && <div>✉ {data.contact.email}</div>}
              {data.contact.phone && <div>📞 {data.contact.phone}</div>}
              {data.contact.website && <div>🌐 {data.contact.website}</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}