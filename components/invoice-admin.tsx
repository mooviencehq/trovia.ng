'use client'

import { useState } from 'react'
import { Plus, Trash2, Edit2 } from 'lucide-react'
import api from '@/lib/api'
import { itemsOf, useApi } from '@/lib/hooks'
import { toast, PageHeader, Panel, EmptyState, Loading, ask } from './app-ui'

export function AdminInvoiceTemplates() {
  const { data, loading, reload } = useApi<any[]>('/invoices/templates', { all: 'true' })
  const templates = itemsOf<any>(data)
  const [busy, setBusy] = useState(false)

  const create = async () => {
    const out = await ask({
      title: 'New invoice template',
      fields: [
        { name: 'name', label: 'Name', required: true },
        { name: 'slug', label: 'Slug', required: true },
        { name: 'category', label: 'Category' },
        { name: 'layout', label: 'Layout', type: 'select', options: ['classic','modern','minimal','corporate','elegant','compact','creative','professional','simple','bold'].map((v) => ({ value: v, label: v })) },
        { name: 'accentColor', label: 'Accent color', placeholder: '#0f766e' },
        { name: 'fontFamily', label: 'Font family' },
        { name: 'description', label: 'Description', type: 'textarea' },
      ],
      confirmLabel: 'Create',
      onSubmit: (v: any) => api.post('/invoices/templates', { ...v, isActive: true }),
    })
    if (out) { toast.success('Template created'); reload() }
  }

  const edit = async (t: any) => {
    const out = await ask({
      title: `Edit ${t.name}`,
      fields: [
        { name: 'name', label: 'Name', required: true, defaultValue: t.name },
        { name: 'slug', label: 'Slug', required: true, defaultValue: t.slug },
        { name: 'category', label: 'Category', defaultValue: t.category },
        { name: 'layout', label: 'Layout', type: 'select', options: ['classic','modern','minimal','corporate','elegant','compact','creative','professional','simple','bold'].map((v) => ({ value: v, label: v })), defaultValue: t.layout },
        { name: 'accentColor', label: 'Accent color', defaultValue: t.accentColor },
        { name: 'fontFamily', label: 'Font family', defaultValue: t.fontFamily },
        { name: 'description', label: 'Description', type: 'textarea', defaultValue: t.description },
        { name: 'isActive', label: 'Active', type: 'checkbox', defaultValue: t.isActive },
      ],
      confirmLabel: 'Save',
      onSubmit: (v: any) => api.patch(`/invoices/templates/${t.id}`, v),
    })
    if (out) { toast.success('Saved'); reload() }
  }

  const remove = async (t: any) => {
    const ok = await ask({ title: `Delete ${t.name}?`, danger: true, body: 'This removes the template.', confirmLabel: 'Delete' })
    if (!ok) return
    setBusy(true)
    try { await api.delete(`/invoices/templates/${t.id}`); toast.success('Deleted'); reload() }
    catch (e: any) { toast.error(e?.message || 'Failed') }
    finally { setBusy(false) }
  }

  return (
    <div>
      <PageHeader title="Invoice templates (CMS)" description="Manage the premade invoice templates users can choose from." actions={<button className="btn btn-primary" onClick={create}><Plus /> New template</button>} />
      {loading ? <Loading /> : templates.length === 0 ? (
        <EmptyState title="No templates" />
      ) : (
        <div style={{ display: 'grid', gap: 12, marginTop: 16 }}>
          {templates.map((t) => (
            <Panel key={t.id} title={t.name} description={`${t.category || '—'} · ${t.layout} · ${t.slug}`} actions={
              <div style={{ display: 'flex', gap: 6 }}>
                <button className="btn btn-sm btn-outline" onClick={() => edit(t)} disabled={busy}><Edit2 size={14} /> Edit</button>
                <button className="btn btn-sm btn-danger" onClick={() => remove(t)} disabled={busy}><Trash2 size={14} /> Delete</button>
              </div>
            }>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 16, height: 16, borderRadius: 4, background: t.accentColor || '#999', display: 'inline-block' }} />
                <small className="muted">{t.description}</small>
              </div>
            </Panel>
          ))}
        </div>
      )}
    </div>
  )
}