'use client'

import { useEffect, useState } from 'react'
import { Loader2, RotateCcw, Save } from 'lucide-react'
import api from '@/lib/api'
import { useApi } from '@/lib/hooks'
import { labelize, naira } from '@/lib/format'
import { ErrorState, Loading, PageHeader, Panel, StatusPill, act, ask } from './app-ui'

/** What each platform setting means, how to edit it, and how to show its value. */
export const SETTING_META: Record<string, { label: string; hint: string; kind: 'money' | 'number' | 'percent' | 'km' | 'days' | 'hours' | 'bool' | 'words' | 'moneyMap' | 'numberMap' | 'boolMap' | 'textMap' }> = {
  'plans.prices': { label: 'Monthly plan prices', hint: 'What workers and clients pay per month for each paid plan.', kind: 'moneyMap' },
  'plans.freeApplicationLimit': { label: 'Free plan applications per month', hint: 'Workers on the free plan can send this many applications each calendar month.', kind: 'number' },
  'plans.trialDays': { label: 'Free trial length (days)', hint: 'New workers get this many days on a paid plan before dropping to the free plan. Set 0 to disable trials.', kind: 'days' },
  'fees.commissionRate': { label: 'Platform fee', hint: 'Kept from each escrow release on the free plan.', kind: 'percent' },
  'fees.reducedCommissionRate': { label: 'Platform fee on paid plans', hint: 'Kept from each escrow release for Professional and Business subscribers.', kind: 'percent' },
  'fees.promotionPrices': { label: 'Job promotion prices', hint: 'What clients pay to promote a job.', kind: 'moneyMap' },
  'fees.promotionDays': { label: 'Promotion length', hint: 'How long a paid promotion lasts.', kind: 'days' },
  'payments.minimumDeposit': { label: 'Minimum wallet top-up', hint: 'Smallest card payment into a wallet.', kind: 'money' },
  'payments.minimumWithdrawal': { label: 'Minimum withdrawal', hint: 'Smallest bank payout.', kind: 'money' },
  'payments.receivingAccount': { label: 'Receiving account (manual top-ups)', hint: 'Bank account users transfer money to for wallet top-ups. Admin credits wallets after verifying the transfer.', kind: 'textMap' },
  'locations.verificationRadiusKm': { label: 'Location verification radius', hint: 'A GPS fix must be this close to the chosen community to verify a location.', kind: 'km' },
  'locations.defaultJobRadiusKm': { label: 'Default job radius', hint: 'Used when a client doesn’t set a radius on a job.', kind: 'km' },
  'matching.weights': { label: 'Matching weights', hint: 'Points added for each signal when ranking workers for jobs and jobs for workers. Rating is multiplied by the star average.', kind: 'numberMap' },
  'matching.minimumScore': { label: 'Minimum match score', hint: 'Matches scoring below this are not recommended.', kind: 'number' },
  'moderation.requireJobApproval': { label: 'Approve jobs before they go live', hint: 'New jobs wait in Pending approval until an admin approves them.', kind: 'bool' },
  'moderation.blockedWords': { label: 'Blocked words', hint: 'Jobs containing any of these words are rejected when posted. One per line.', kind: 'words' },
  'auth.requireEmailVerification': { label: 'Require email verification', hint: 'New accounts must enter a one-time code before signing in.', kind: 'bool' },
  'auth.allowSelfRegistration': { label: 'Allow new sign-ups', hint: 'Turn off to pause public registration.', kind: 'bool' },
  'notifications.defaults': { label: 'Default notifications', hint: 'Which notification types people get until they change their own preferences.', kind: 'boolMap' },
  'integrations.autoSyncHours': { label: 'External feed sync interval', hint: 'Active feeds are fetched automatically this often.', kind: 'hours' },
}

export function formatSetting(key: string, value: any) {
  const m = SETTING_META[key]
  if (!m) return JSON.stringify(value)
  switch (m.kind) {
    case 'money': return naira(value)
    case 'percent': return `${(Number(value) * 100).toFixed(1).replace(/\.0$/, '')}%`
    case 'km': return `${value} km`
    case 'days': return `${value} days`
    case 'hours': return `${value} hours`
    case 'bool': return value ? 'On' : 'Off'
    case 'words': return (value || []).length ? (value as string[]).join(', ') : 'None'
    case 'moneyMap': return Object.entries(value || {}).map(([k, v]) => `${labelize(k)} ${naira(v)}`).join(' · ')
    case 'numberMap': return Object.entries(value || {}).map(([k, v]) => `${labelize(k)} ${v}`).join(' · ')
    case 'boolMap': return Object.entries(value || {}).filter(([, v]) => v).map(([k]) => labelize(k)).join(', ') || 'None'
    case 'textMap': return Object.entries(value || {}).map(([k, v]) => `${labelize(k)}: ${v || '—'}`).join(' · ')
    default: return String(value)
  }
}

function SettingEditor({ k, entry, onSaved }: { k: string; entry: { value: any; default: any; custom: boolean }; onSaved: () => void }) {
  const meta = SETTING_META[k] || { label: k, hint: '', kind: 'number' as const }
  const toDraft = (v: any) => meta.kind === 'percent' ? String(+(Number(v) * 100).toFixed(2)) : meta.kind === 'words' ? (v || []).join('\n') : v
  const [draft, setDraft] = useState<any>(toDraft(entry.value))
  const [saving, setSaving] = useState(false)
  useEffect(() => setDraft(toDraft(entry.value)), [entry.value])

  const value = () => {
    switch (meta.kind) {
      case 'percent': return Number(draft) / 100
      case 'words': return String(draft).split(/[\n,]/).map((w) => w.trim()).filter(Boolean)
      case 'bool': return !!draft
      case 'moneyMap': case 'numberMap': return Object.fromEntries(Object.entries(draft).map(([a, b]) => [a, Number(b)]))
      case 'boolMap': return draft
      case 'textMap': return Object.fromEntries(Object.entries(draft || {}).map(([a, b]) => [a, String(b ?? '')]))
      default: return Number(draft)
    }
  }
  const save = async () => {
    const ok = await ask({ title: `Change “${meta.label}”?`, body: <p>New value: <b>{formatSetting(k, value())}</b>. This applies across the platform immediately.</p>, confirmLabel: 'Save' })
    if (!ok) return
    setSaving(true)
    if (await act(() => api.patch(`/admin/settings/${k}`, { value: value() }), 'Setting saved')) onSaved()
    setSaving(false)
  }
  const reset = async () => {
    const ok = await ask({ title: 'Reset to default?', body: <p>Default: <b>{formatSetting(k, entry.default)}</b></p>, confirmLabel: 'Reset' })
    if (ok && (await act(() => api.delete(`/admin/settings/${k}`), 'Reset to default'))) onSaved()
  }

  return (
    <div className="toggle-row" style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
      <span style={{ flex: '1 1 260px' }}>
        <b>{meta.label} {entry.custom && <StatusPill value="info" label="Custom" />}</b>
        <small>{meta.hint}</small>
        <small>Default: {formatSetting(k, entry.default)}</small>
      </span>
      <span style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', flex: '1 1 260px', justifyContent: 'flex-end' }}>
        {meta.kind === 'bool' ? (
          <span className="switch"><input type="checkbox" checked={!!draft} onChange={(e) => setDraft(e.target.checked)} aria-label={meta.label} /><span /></span>
        ) : meta.kind === 'words' ? (
          <textarea className="input textarea" rows={3} value={draft} onChange={(e) => setDraft(e.target.value)} style={{ minWidth: 220 }} />
        ) : meta.kind === 'moneyMap' || meta.kind === 'numberMap' ? (
          <span style={{ display: 'grid', gap: 6, gridTemplateColumns: 'auto 110px', alignItems: 'center' }}>
            {Object.entries(draft || {}).map(([a, b]) => (
              <label key={a} style={{ display: 'contents' }}>
                <small className="muted" style={{ textAlign: 'right' }}>{labelize(a)}</small>
                <input className="input" type="number" min={0} value={b as any} onChange={(e) => setDraft({ ...draft, [a]: e.target.value })} />
              </label>
            ))}
          </span>
        ) : meta.kind === 'textMap' ? (
          <span style={{ display: 'grid', gap: 6, gridTemplateColumns: 'auto 180px', alignItems: 'center' }}>
            {Object.keys(draft || {}).map((a) => (
              <label key={a} style={{ display: 'contents' }}>
                <small className="muted" style={{ textAlign: 'right' }}>{labelize(a)}</small>
                <input className="input" type="text" value={draft?.[a] ?? ''} onChange={(e) => setDraft({ ...draft, [a]: e.target.value })} />
              </label>
            ))}
          </span>
        ) : meta.kind === 'boolMap' ? (
          <span className="chip-row" style={{ justifyContent: 'flex-end' }}>
            {Object.entries(draft || {}).map(([a, b]) => (
              <button type="button" key={a} className="filter-chip" aria-pressed={!!b} disabled={a === 'SYSTEM'} onClick={() => setDraft({ ...draft, [a]: !b })}>{labelize(a)}</button>
            ))}
          </span>
        ) : (
          <input className="input" type="number" min={0} step={meta.kind === 'percent' ? 0.1 : 1} value={draft} onChange={(e) => setDraft(e.target.value)} style={{ width: 130 }} aria-label={meta.label} />
        )}
        {meta.kind === 'percent' && <small className="muted">%</small>}
        <button className="btn btn-primary btn-sm" onClick={save} disabled={saving}>{saving ? <Loader2 className="spin" /> : <Save />} Save</button>
        {entry.custom && <button className="btn btn-ghost btn-sm" onClick={reset} aria-label="Reset to default"><RotateCcw /></button>}
      </span>
    </div>
  )
}

/** A panel of platform settings, read from and saved to /admin/settings. */
export function SettingsGroup({ title, description, keys, header = true }: { title: string; description?: string; keys: string[]; header?: boolean }) {
  const { data, loading, error, reload } = useApi<Record<string, any>>('/admin/settings')
  return (
    <div>
      {header && <PageHeader title={title} description={description} />}
      <Panel title={header ? undefined : title} description={header ? undefined : description}>
        {error ? <ErrorState message={error} onRetry={reload} /> : loading && !data ? <Loading rows={keys.length} /> : (
          keys.filter((k) => data?.[k]).map((k) => <SettingEditor key={k} k={k} entry={data![k]} onSaved={reload} />)
        )}
      </Panel>
    </div>
  )
}
