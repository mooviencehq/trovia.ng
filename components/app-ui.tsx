'use client'

import { ReactNode, useEffect, useState } from 'react'
import { AlertTriangle, CheckCircle2, Inbox, Info, Loader2, RefreshCw, X, XCircle, type LucideIcon } from 'lucide-react'
import { Modal } from './modal'
import { statusTone } from '@/lib/status'
import { initials, labelize } from '@/lib/format'
import { errorMessage } from '@/lib/api'

/* ------------------------------------------------------------------ toasts */

type Toast = { id: number; tone: 'success' | 'error' | 'info'; text: string }
let toastListeners: ((t: Toast[]) => void)[] = []
let toasts: Toast[] = []
let toastId = 0

function pushToast(tone: Toast['tone'], text: string) {
  const t = { id: ++toastId, tone, text }
  toasts = [...toasts.slice(-2), t]
  toastListeners.forEach((l) => l(toasts))
  setTimeout(() => {
    toasts = toasts.filter((x) => x.id !== t.id)
    toastListeners.forEach((l) => l(toasts))
  }, tone === 'error' ? 6000 : 3500)
}

export const toast = {
  success: (text: string) => pushToast('success', text),
  error: (err: unknown) => pushToast('error', typeof err === 'string' ? err : errorMessage(err)),
  info: (text: string) => pushToast('info', text),
}

function ToastHost() {
  const [list, setList] = useState<Toast[]>([])
  useEffect(() => {
    toastListeners.push(setList)
    return () => { toastListeners = toastListeners.filter((l) => l !== setList) }
  }, [])
  if (!list.length) return null
  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {list.map((t) => (
        <div key={t.id} className={`toast toast-${t.tone}`}>
          {t.tone === 'success' ? <CheckCircle2 /> : t.tone === 'error' ? <XCircle /> : <Info />}
          <span>{t.text}</span>
          <button aria-label="Dismiss" onClick={() => { toasts = toasts.filter((x) => x.id !== t.id); toastListeners.forEach((l) => l(toasts)) }}><X /></button>
        </div>
      ))}
    </div>
  )
}

/* ----------------------------------------------------------------- dialogs */

export type Field = {
  name: string
  label: string
  type?: 'text' | 'number' | 'textarea' | 'select' | 'checkbox' | 'email' | 'password' | 'date' | 'url'
  options?: { value: string; label: string }[]
  required?: boolean
  placeholder?: string
  hint?: string
  defaultValue?: unknown
  min?: number
  max?: number
  step?: number
}

export type AskOptions = {
  title: string
  body?: ReactNode
  fields?: Field[]
  confirmLabel?: string
  danger?: boolean
  icon?: LucideIcon
  /** Runs before the dialog closes; a thrown error is shown in the dialog and keeps it open. */
  onSubmit?: (values: Record<string, any>) => Promise<unknown> | unknown
}

type Pending = AskOptions & { resolve: (v: Record<string, any> | null) => void }
let dialogListener: ((p: Pending | null) => void) | null = null

/** Opens a confirm or form dialog. Resolves with the values, or null when cancelled. */
export function ask(opts: AskOptions): Promise<Record<string, any> | null> {
  return new Promise((resolve) => {
    if (!dialogListener) return resolve(window.confirm(opts.title) ? {} : null)
    dialogListener({ ...opts, resolve })
  })
}

function DialogHost() {
  const [pending, setPending] = useState<Pending | null>(null)
  const [values, setValues] = useState<Record<string, any>>({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    dialogListener = (p) => {
      setPending(p)
      setError('')
      setBusy(false)
      const init: Record<string, any> = {}
      p?.fields?.forEach((f) => { init[f.name] = f.defaultValue ?? (f.type === 'checkbox' ? false : '') })
      setValues(init)
    }
    return () => { dialogListener = null }
  }, [])

  const close = (result: Record<string, any> | null) => {
    if (busy) return
    pending?.resolve(result)
    setPending(null)
  }

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!pending) return
    const out: Record<string, any> = {}
    for (const f of pending.fields || []) {
      let v = values[f.name]
      if (f.type === 'number') v = v === '' || v === null ? undefined : Number(v)
      if (typeof v === 'string') v = v.trim()
      if (f.required && (v === undefined || v === '')) return setError(`${f.label} is required`)
      out[f.name] = v
    }
    if (pending.onSubmit) {
      setBusy(true)
      setError('')
      try {
        await pending.onSubmit(out)
      } catch (err) {
        setBusy(false)
        return setError(errorMessage(err))
      }
      setBusy(false)
    }
    pending.resolve(out)
    setPending(null)
  }

  const Icon = pending?.icon || (pending?.danger ? AlertTriangle : null)
  return (
    <Modal open={!!pending} onClose={() => close(null)} title={pending?.title} width={pending?.fields?.length ? 520 : 440}>
      {pending && (
        <form onSubmit={submit} className="ask-form">
          {Icon && <div className={`modal-icon ${pending.danger ? 'danger' : ''}`}><Icon /></div>}
          {pending.body && <div className="ask-body">{pending.body}</div>}
          {pending.fields?.map((f) => (
            <label key={f.name} className={f.type === 'checkbox' ? 'check-row' : 'field'}>
              {f.type === 'checkbox' ? (
                <>
                  <input type="checkbox" checked={!!values[f.name]} onChange={(e) => setValues({ ...values, [f.name]: e.target.checked })} />
                  <span>{f.label}</span>
                </>
              ) : (
                <>
                  <span className="field-label">{f.label}{f.required && <i className="req">*</i>}</span>
                  {f.type === 'textarea' ? (
                    <textarea className="input textarea" rows={4} value={values[f.name] ?? ''} placeholder={f.placeholder} onChange={(e) => setValues({ ...values, [f.name]: e.target.value })} />
                  ) : f.type === 'select' ? (
                    <select className="input" value={values[f.name] ?? ''} onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}>
                      {!f.required && <option value="">Select…</option>}
                      {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  ) : (
                    <input
                      className="input"
                      type={f.type || 'text'}
                      value={values[f.name] ?? ''}
                      placeholder={f.placeholder}
                      min={f.min}
                      max={f.max}
                      step={f.step}
                      onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
                    />
                  )}
                  {f.hint && <span className="field-hint">{f.hint}</span>}
                </>
              )}
            </label>
          ))}
          {error && <p className="field-error" role="alert">{error}</p>}
          <div className="modal-actions">
            <button type="button" className="btn btn-outline" onClick={() => close(null)} disabled={busy}>Cancel</button>
            <button type="submit" className={`btn ${pending.danger ? 'btn-danger' : 'btn-primary'}`} disabled={busy}>
              {busy && <Loader2 className="spin" />} {pending.confirmLabel || 'Confirm'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  )
}

/** Mount once per layout: renders toasts and dialogs opened with `toast` and `ask`. */
export function FeedbackHost() {
  return <><ToastHost /><DialogHost /></>
}

/** Runs an action with a success toast, and an error toast if it fails. Returns whether it worked. */
export async function act(fn: () => Promise<unknown>, success?: string) {
  try {
    await fn()
    if (success) toast.success(success)
    return true
  } catch (err) {
    toast.error(err)
    return false
  }
}

/* ------------------------------------------------------------- primitives */

export function StatusPill({ value, label }: { value: unknown; label?: string }) {
  const text = label ?? labelize(value)
  return <span className={`status-pill status-${statusTone(String(value ?? ''))}`}><i />{text}</span>
}

export function Avatar({ name, src, size = 34 }: { name?: string | null; src?: string | null; size?: number }) {
  return (
    <span className="avatar-chip" style={{ width: size, height: size, fontSize: size * 0.36 }}>
      {src ? <img src={src} alt="" /> : initials(name)}
    </span>
  )
}

export function PersonCell({ name, sub, src }: { name?: string | null; sub?: ReactNode; src?: string | null }) {
  return (
    <span className="person-cell">
      <Avatar name={name} src={src} />
      <span><b>{name || '—'}</b>{sub && <small>{sub}</small>}</span>
    </span>
  )
}

export type Metric = { label: string; value: ReactNode; hint?: ReactNode; icon?: LucideIcon; tone?: 'default' | 'alert' | 'success'; href?: string }

export function MetricGrid({ metrics, loading }: { metrics: Metric[]; loading?: boolean }) {
  return (
    <div className="metrics-grid">
      {metrics.map((m) => {
        const Body = (
          <>
            <div className="metric-top">
              <span>{m.label}</span>
              {m.icon && <span className={`metric-icon ${m.tone === 'alert' ? 'metric-alert' : ''}`}><m.icon /></span>}
            </div>
            <div className="metric-value">{loading ? <span className="skeleton" style={{ width: 72, height: 28 }} /> : m.value}</div>
            {m.hint && <div className="metric-change">{m.hint}</div>}
          </>
        )
        return m.href ? <a className="metric-card metric-link" href={m.href} key={m.label}>{Body}</a> : <article className="metric-card" key={m.label}>{Body}</article>
      })}
    </div>
  )
}

export function PageHeader({ title, description, eyebrow, actions }: { title: ReactNode; description?: ReactNode; eyebrow?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="dash-heading">
      <div>
        {eyebrow && <div className="date-line">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div>{actions}</div>}
    </div>
  )
}

export function EmptyState({ icon: Icon = Inbox, title, body, action }: { icon?: LucideIcon; title: string; body?: ReactNode; action?: ReactNode }) {
  return (
    <div className="empty-state">
      <span className="empty-icon"><Icon /></span>
      <b>{title}</b>
      {body && <p>{body}</p>}
      {action}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="empty-state error-state" role="alert">
      <span className="empty-icon"><AlertTriangle /></span>
      <b>We couldn’t load this</b>
      <p>{message}</p>
      {onRetry && <button className="btn btn-outline btn-sm" onClick={onRetry}><RefreshCw /> Try again</button>}
    </div>
  )
}

export function Loading({ rows = 4 }: { rows?: number }) {
  return (
    <div className="loading-rows" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => <span key={i} className="skeleton" style={{ height: 44 }} />)}
    </div>
  )
}

export function Panel({ title, description, actions, children, className = '' }: { title?: ReactNode; description?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <article className={`panel ${className}`}>
      {(title || actions) && (
        <div className="panel-heading">
          <div>{title && <h2>{title}</h2>}{description && <p>{description}</p>}</div>
          {actions}
        </div>
      )}
      <div className={title || actions ? 'panel-body' : ''}>{children}</div>
    </article>
  )
}

export function DetailList({ rows }: { rows: [ReactNode, ReactNode][] }) {
  return (
    <dl className="detail-list">
      {rows.map(([k, v], i) => (
        <div key={i}><dt>{k}</dt><dd>{v ?? '—'}</dd></div>
      ))}
    </dl>
  )
}

export function Stars({ value }: { value?: number | null }) {
  const v = Math.round(Number(value) || 0)
  return <span className="stars" aria-label={`${Number(value || 0).toFixed(1)} out of 5`}>{'★★★★★'.slice(0, v)}<i>{'★★★★★'.slice(v)}</i></span>
}
