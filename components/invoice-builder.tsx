'use client'

import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, Plus, Save, Trash2, Printer, Download } from 'lucide-react'
import api from '@/lib/api'
import { itemsOf, useApi } from '@/lib/hooks'
import { toast, PageHeader, Panel, EmptyState, Loading } from './app-ui'

type Item = { description: string; qty: number; price: number }
type InvData = {
  company: { name: string; address: string; email: string; phone: string }
  client: { name: string; address: string; email: string; phone: string }
  invoiceNumber: string
  date: string
  dueDate: string
  items: Item[]
  tax: number
  discount: number
  notes: string
  currency: string
}

const emptyData: InvData = {
  company: { name: '', address: '', email: '', phone: '' },
  client: { name: '', address: '', email: '', phone: '' },
  invoiceNumber: 'INV-001',
  date: new Date().toISOString().slice(0, 10),
  dueDate: '',
  items: [{ description: '', qty: 1, price: 0 }],
  tax: 0,
  discount: 0,
  notes: '',
  currency: '₦',
}

export function InvoiceBuilder() {
  const { data: tplData, loading: tplLoading } = useApi<any[]>('/invoices/templates')
  const templates = itemsOf<any>(tplData)
  const [invoices, setInvoices] = useState<any[]>([])
  const [loadingInvoices, setLoadingInvoices] = useState(true)
  const [view, setView] = useState<'list' | 'editor'>('list')
  const [currentId, setCurrentId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [templateId, setTemplateId] = useState('')
  const [data, setData] = useState<InvData>(emptyData)
  const [saving, setSaving] = useState(false)

  const loadInvoices = useCallback(async () => {
    setLoadingInvoices(true)
    try {
      const r: any = await api.get('/invoices')
      setInvoices(itemsOf(r))
    } catch (e: any) {
      toast.error(e?.message || 'Failed to load invoices')
    } finally {
      setLoadingInvoices(false)
    }
  }, [])

  useEffect(() => { loadInvoices() }, [loadInvoices])

  const openEditor = (inv?: any) => {
    if (inv) {
      setCurrentId(inv.id)
      setTitle(inv.title || '')
      setTemplateId(inv.templateId || inv.template?.id || '')
      setData({ ...emptyData, ...(inv.data || {}) })
    } else {
      setCurrentId(null)
      setTitle('New invoice')
      setTemplateId(templates[0]?.id || '')
      setData(emptyData)
    }
    setView('editor')
  }

  const selectedTemplate = templates.find((t) => t.id === templateId) || templates[0]
  const accent = selectedTemplate?.accentColor || '#1f2937'
  const font = selectedTemplate?.fontFamily || 'Calibri'

  const save = async () => {
    setSaving(true)
    try {
      if (currentId) {
        await api.patch(`/invoices/${currentId}`, { title, templateId, data })
      } else {
        const r: any = await api.post('/invoices', { title, templateId, data })
        setCurrentId(r?.id || r?.data?.id)
      }
      toast.success('Saved')
      await loadInvoices()
    } catch (e: any) {
      toast.error(e?.message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (id: string) => {
    try {
      await api.delete(`/invoices/${id}`)
      toast.success('Deleted')
      await loadInvoices()
    } catch (e: any) {
      toast.error(e?.message || 'Delete failed')
    }
  }

  const subtotal = data.items.reduce((n, it) => n + (Number(it.qty) || 0) * (Number(it.price) || 0), 0)
  const total = subtotal + (Number(data.tax) || 0) - (Number(data.discount) || 0)

  const updateItem = (i: number, k: keyof Item, v: any) => {
    setData((d) => {
      const arr = [...d.items]
      arr[i] = { ...arr[i], [k]: v }
      return { ...d, items: arr }
    })
  }
  const addItem = () => setData((d) => ({ ...d, items: [...d.items, { description: '', qty: 1, price: 0 }] }))
  const delItem = (i: number) => setData((d) => ({ ...d, items: d.items.filter((_, idx) => idx !== i) }))

  if (view === 'list') {
    return (
      <div>
        <PageHeader title="Invoice maker" description="Create, customize and export invoices." actions={<button className="btn btn-primary" onClick={() => openEditor()}><Plus /> New invoice</button>} />
        {loadingInvoices ? <Loading /> : invoices.length === 0 ? (
          <EmptyState icon={Printer} title="No invoices yet" body="Create your first invoice from a template." action={<button className="btn btn-primary" onClick={() => openEditor()}><Plus /> Create invoice</button>} />
        ) : (
          <div className="grid-2" style={{ marginTop: 16 }}>
            {invoices.map((r) => (
              <Panel key={r.id} title={r.title} description={r.template?.name || 'Template'} actions={
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="btn btn-sm btn-outline" onClick={() => openEditor(r)}><Printer size={14} /> Edit</button>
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
      <style>{`@media print { body * { visibility: hidden; } .inv-print, .inv-print * { visibility: visible; } .inv-print { position: absolute; left: 0; top: 0; width: 100%; } }`}</style>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        <button className="btn btn-outline btn-sm" onClick={() => setView('list')}><ArrowLeft /> Back</button>
        <input className="input" style={{ flex: '1 1 200px', maxWidth: 260 }} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Invoice title" />
        <select className="input" style={{ maxWidth: 220 }} value={templateId} onChange={(e) => setTemplateId(e.target.value)}>
          {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <button className="btn btn-primary" onClick={save} disabled={saving}><Save /> {saving ? 'Saving…' : 'Save'}</button>
        <button className="btn btn-outline" onClick={() => window.print()}><Printer /> PDF</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 460px) 1fr', gap: 16, alignItems: 'start' }}>
        {/* Form */}
        <div style={{ display: 'grid', gap: 12 }}>
          <Panel title="Company">
            {(['name', 'address', 'email', 'phone'] as const).map((k) => (
              <label key={k} className="field">
                <span className="field-label">{k}</span>
                <input className="input" value={data.company[k]} onChange={(e) => setData((d) => ({ ...d, company: { ...d.company, [k]: e.target.value } }))} />
              </label>
            ))}
          </Panel>
          <Panel title="Client">
            {(['name', 'address', 'email', 'phone'] as const).map((k) => (
              <label key={k} className="field">
                <span className="field-label">{k}</span>
                <input className="input" value={data.client[k]} onChange={(e) => setData((d) => ({ ...d, client: { ...d.client, [k]: e.target.value } }))} />
              </label>
            ))}
          </Panel>
          <Panel title="Details">
            <label className="field"><span className="field-label">Invoice number</span><input className="input" value={data.invoiceNumber} onChange={(e) => setData((d) => ({ ...d, invoiceNumber: e.target.value }))} /></label>
            <div style={{ display: 'flex', gap: 8 }}>
              <label className="field" style={{ flex: 1 }}><span className="field-label">Date</span><input className="input" type="date" value={data.date} onChange={(e) => setData((d) => ({ ...d, date: e.target.value }))} /></label>
              <label className="field" style={{ flex: 1 }}><span className="field-label">Due date</span><input className="input" type="date" value={data.dueDate} onChange={(e) => setData((d) => ({ ...d, dueDate: e.target.value }))} /></label>
            </div>
            <label className="field"><span className="field-label">Currency</span><input className="input" value={data.currency} onChange={(e) => setData((d) => ({ ...d, currency: e.target.value }))} /></label>
          </Panel>
          <Panel title="Items">
            <div style={{ display: 'grid', gap: 8 }}>
              {data.items.map((it, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 60px 90px 32px', gap: 6, alignItems: 'end' }}>
                  <input className="input" placeholder="Description" value={it.description} onChange={(e) => updateItem(i, 'description', e.target.value)} />
                  <input className="input" type="number" placeholder="Qty" value={it.qty} onChange={(e) => updateItem(i, 'qty', e.target.value)} />
                  <input className="input" type="number" placeholder="Price" value={it.price} onChange={(e) => updateItem(i, 'price', e.target.value)} />
                  <button className="btn btn-sm btn-danger" onClick={() => delItem(i)}><Trash2 size={12} /></button>
                </div>
              ))}
              <button className="btn btn-outline btn-sm" onClick={addItem}><Plus /> Add item</button>
            </div>
          </Panel>
          <Panel title="Totals">
            <label className="field"><span className="field-label">Tax</span><input className="input" type="number" value={data.tax} onChange={(e) => setData((d) => ({ ...d, tax: Number(e.target.value) }))} /></label>
            <label className="field"><span className="field-label">Discount</span><input className="input" type="number" value={data.discount} onChange={(e) => setData((d) => ({ ...d, discount: Number(e.target.value) }))} /></label>
            <label className="field"><span className="field-label">Notes</span><textarea className="input" rows={3} value={data.notes} onChange={(e) => setData((d) => ({ ...d, notes: e.target.value }))} /></label>
          </Panel>
        </div>

        {/* Preview */}
        <div className="inv-print" style={{ fontFamily: font, background: '#fff', padding: 28, borderRadius: 8, boxShadow: '0 2px 12px rgba(0,0,0,.08)', color: '#1f2937' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 16 }}>
            <div>
              <h1 style={{ margin: 0, color: accent, fontSize: 24 }}>{data.company.name || 'Your Company'}</h1>
              <div style={{ fontSize: 12, color: '#6b7280' }}>{data.company.address}</div>
              <div style={{ fontSize: 12, color: '#6b7280' }}>{data.company.email} {data.company.phone}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <h2 style={{ margin: 0, color: accent }}>INVOICE</h2>
              <div style={{ fontSize: 12 }}>#{data.invoiceNumber}</div>
              <div style={{ fontSize: 12 }}>Date: {data.date}</div>
              {data.dueDate && <div style={{ fontSize: 12 }}>Due: {data.dueDate}</div>}
            </div>
          </div>
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontWeight: 600, fontSize: 13, color: accent }}>Bill to</div>
            <div style={{ fontSize: 13 }}>{data.client.name || 'Client'}</div>
            <div style={{ fontSize: 12, color: '#6b7280' }}>{data.client.address}</div>
            <div style={{ fontSize: 12, color: '#6b7280' }}>{data.client.email} {data.client.phone}</div>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: accent, color: '#fff' }}>
                <th style={{ padding: 8, textAlign: 'left' }}>Description</th>
                <th style={{ padding: 8, textAlign: 'right' }}>Qty</th>
                <th style={{ padding: 8, textAlign: 'right' }}>Price</th>
                <th style={{ padding: 8, textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((it, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #e5e7eb' }}>
                  <td style={{ padding: 8 }}>{it.description}</td>
                  <td style={{ padding: 8, textAlign: 'right' }}>{it.qty}</td>
                  <td style={{ padding: 8, textAlign: 'right' }}>{data.currency}{Number(it.price).toLocaleString()}</td>
                  <td style={{ padding: 8, textAlign: 'right' }}>{data.currency}{((Number(it.qty) || 0) * (Number(it.price) || 0)).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ marginTop: 12, textAlign: 'right', fontSize: 13 }}>
            <div>Subtotal: {data.currency}{subtotal.toLocaleString()}</div>
            <div>Tax: {data.currency}{Number(data.tax).toLocaleString()}</div>
            <div>Discount: -{data.currency}{Number(data.discount).toLocaleString()}</div>
            <div style={{ fontWeight: 700, fontSize: 16, color: accent, marginTop: 4 }}>Total: {data.currency}{total.toLocaleString()}</div>
          </div>
          {data.notes && <div style={{ marginTop: 16, fontSize: 12, color: '#6b7280', whiteSpace: 'pre-wrap' }}>{data.notes}</div>}
        </div>
      </div>
    </div>
  )
}