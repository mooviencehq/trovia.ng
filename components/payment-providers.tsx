'use client'

import { useEffect, useState } from 'react'
import { Copy, ExternalLink, Loader2, Plug, RefreshCw, Save } from 'lucide-react'
import api from '@/lib/api'
import { useApi } from '@/lib/hooks'
import { dateTime, labelize, naira } from '@/lib/format'
import { ErrorState, Loading, PageHeader, Panel, StatusPill, MetricGrid, toast } from './app-ui'

function rowsOf(res: any): any[] {
  const data = res?.data ?? res
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.items)) return data.items
  if (Array.isArray(data?.transactions)) return data.transactions
  if (Array.isArray(data?.withdrawals)) return data.withdrawals
  if (Array.isArray(data?.accounts)) return data.accounts
  return []
}

export function PaymentProvidersPanel() {
  const config = useApi<any>('/admin/payments/providers')
  const overview = useApi<any>('/admin/payments/cloove/overview')
  const [activeProvider, setActiveProvider] = useState('cloove')
  const [cloove, setCloove] = useState<any>({ apiKey: '', webhookSecret: '', baseUrl: '', checkoutBaseUrl: '', enabled: true, testMode: false })
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [testResult, setTestResult] = useState<any>(null)

  useEffect(() => {
    if (!config.data) return
    setActiveProvider(config.data.activeProvider || 'cloove')
    setCloove({
      apiKey: '',
      webhookSecret: '',
      baseUrl: config.data.providers?.cloove?.baseUrl || 'https://api.clooveai.com',
      checkoutBaseUrl: config.data.providers?.cloove?.checkoutBaseUrl || 'https://app.clooveai.com/checkout',
      enabled: config.data.providers?.cloove?.enabled !== false,
      testMode: !!config.data.providers?.cloove?.testMode,
    })
  }, [config.data])

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.patch('/admin/payments/providers', {
        activeProvider,
        cloove: {
          apiKey: cloove.apiKey || undefined,
          webhookSecret: cloove.webhookSecret || undefined,
          baseUrl: cloove.baseUrl,
          checkoutBaseUrl: cloove.checkoutBaseUrl,
          enabled: cloove.enabled,
          testMode: cloove.testMode,
        },
      })
      toast.success('Payment provider settings saved')
      config.reload()
      overview.reload()
    } catch (err) {
      toast.error(err)
    } finally {
      setSaving(false)
    }
  }

  const test = async () => {
    setTesting(true)
    setTestResult(null)
    try {
      const res = await api.post('/admin/payments/providers/cloove/test', {})
      setTestResult(res)
      toast.success('Cloove key responded')
      overview.reload()
    } catch (err) {
      toast.error(err)
    } finally {
      setTesting(false)
    }
  }

  const sync = async () => {
    setSyncing(true)
    try {
      const res: any = await api.post('/admin/payments/cloove/sync', {})
      toast.success(`Checked ${res.checked || 0} pending records · settled ${res.depositsSettled || 0} deposits · updated ${res.withdrawalsUpdated || 0} withdrawals`)
      config.reload()
      overview.reload()
    } catch (err) {
      toast.error(err)
    } finally {
      setSyncing(false)
    }
  }

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success('Copied')
    } catch {
      toast.error('Copy failed')
    }
  }

  if (config.error) return <ErrorState message={config.error} onRetry={config.reload} />
  if (config.loading && !config.data) return <Loading rows={6} />

  const providers = config.data?.providers || {}
  const balance = overview.data?.balance
  const clooveTransactions = rowsOf(overview.data?.transactions)
  const clooveWithdrawals = rowsOf(overview.data?.withdrawals)
  const payoutAccounts = rowsOf(overview.data?.payoutAccounts)
  const depositAccounts = rowsOf(overview.data?.depositAccounts)
  const configCloove = providers.cloove || {}

  return (
    <div>
      <PageHeader
        title="Payment providers"
        description="Wallet balances and transaction history stay in Trovia. Providers only handle funding and withdrawals, so you can switch at any time."
      />

      <Panel title="Active provider" description="Used for new wallet top-ups, invoice payments, plan payments and withdrawals.">
        <form className="form-grid" onSubmit={save}>
          <label className="field">
            <span className="field-label">Processor</span>
            <select className="input" value={activeProvider} onChange={(e) => setActiveProvider(e.target.value)}>
              <option value="cloove">Cloove AI {providers.cloove?.configured ? '' : '(not configured)'}</option>
              <option value="paystack">Paystack {providers.paystack?.configured ? '' : '(not configured)'}</option>
              <option value="manual">Manual bank transfers (admin approved)</option>
            </select>
          </label>

          <div className="stack" style={{ gap: 12, marginTop: 8 }}>
            <b>Cloove AI credentials</b>
            <label className="field">
              <span className="field-label">API key {configCloove.apiKeySet && <StatusPill value="info" label="Saved" />}</span>
              <input
                className="input"
                type="password"
                autoComplete="off"
                placeholder={configCloove.apiKey || 'clv_live_sk_...'}
                value={cloove.apiKey}
                onChange={(e) => setCloove({ ...cloove, apiKey: e.target.value })}
              />
              <span className="field-hint">Secret key from Cloove Developer → API keys. Leave blank to keep the current key. Needs scopes: wallet:read, payouts:read, payouts:write, wallet:withdrawals:read, wallet:withdrawals:create, finance:read, payment_links:read, payment_links:write.</span>
            </label>
            <label className="field">
              <span className="field-label">Webhook signing secret {configCloove.webhookSecretSet && <StatusPill value="info" label="Saved" />}</span>
              <input
                className="input"
                type="password"
                autoComplete="off"
                placeholder={configCloove.webhookSecret || 'whsec_...'}
                value={cloove.webhookSecret}
                onChange={(e) => setCloove({ ...cloove, webhookSecret: e.target.value })}
              />
              <span className="field-hint">Used to verify Cloove webhooks (payment.received, wallet.withdrawal.completed, wallet.withdrawal.failed).</span>
            </label>
            <label className="field">
              <span className="field-label">Webhook URL (add this in Cloove)</span>
              <span style={{ display: 'flex', gap: 8 }}>
                <input className="input" readOnly value={config.data?.webhookUrl || ''} />
                <button type="button" className="btn btn-outline btn-sm" onClick={() => copy(config.data?.webhookUrl || '')}><Copy /></button>
              </span>
            </label>
            <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
              <label className="field">
                <span className="field-label">API base URL</span>
                <input className="input" value={cloove.baseUrl} onChange={(e) => setCloove({ ...cloove, baseUrl: e.target.value })} />
              </label>
              <label className="field">
                <span className="field-label">Checkout base URL (fallback)</span>
                <input className="input" value={cloove.checkoutBaseUrl} onChange={(e) => setCloove({ ...cloove, checkoutBaseUrl: e.target.value })} />
              </label>
            </div>
            <div className="chip-row">
              <button type="button" className="filter-chip" aria-pressed={cloove.enabled} onClick={() => setCloove({ ...cloove, enabled: !cloove.enabled })}>
                Provider enabled
              </button>
              <button type="button" className="filter-chip" aria-pressed={cloove.testMode} onClick={() => setCloove({ ...cloove, testMode: !cloove.testMode })}>
                Test mode
              </button>
            </div>
          </div>

          <div className="chip-row" style={{ marginTop: 8 }}>
            <button className="btn btn-primary" disabled={saving}>{saving ? <Loader2 className="spin" /> : <Save />} Save provider settings</button>
            <button type="button" className="btn btn-outline" disabled={testing} onClick={test}>
              {testing ? <Loader2 className="spin" /> : <Plug />} Test Cloove connection
            </button>
          </div>
        </form>
        {testResult && (
          <div style={{ marginTop: 12 }}>
            <p className="field-hint">
              Health: {testResult.health?.error ? testResult.health.error : 'OK'} · Cloove wallet:{' '}
              {testResult.balance?.error ? testResult.balance.error : `${naira(testResult.balance?.availableBalance ?? testResult.balance?.balance ?? 0)} available`}
            </p>
          </div>
        )}
      </Panel>

      <div style={{ height: 16 }} />

      <Panel
        title="Cloove account"
        description="Records on the Cloove side. Member wallets and Trovia transactions are separate and stay in the system."
        actions={<button className="btn btn-outline btn-sm" onClick={() => overview.reload()} disabled={overview.loading}><RefreshCw /> Refresh</button>}
      >
        {overview.error ? <ErrorState message={overview.error} onRetry={overview.reload} /> : overview.loading && !overview.data ? <Loading rows={4} /> : (
          <>
            <MetricGrid
              metrics={[
                { label: 'Cloove wallet balance', value: balance?.error ? 'Unavailable' : naira(balance?.balance ?? 0), icon: ExternalLink },
                { label: 'Available on Cloove', value: balance?.error ? '—' : naira(balance?.availableBalance ?? 0), hint: balance?.error || undefined },
                { label: 'Pending withdrawals', value: balance?.error ? '—' : naira(balance?.pendingWithdrawals ?? 0) },
              ]}
            />
            <div className="chip-row" style={{ margin: '12px 0' }}>
              <button className="btn btn-primary btn-sm" onClick={sync} disabled={syncing}>
                {syncing ? <Loader2 className="spin" /> : <RefreshCw />} Sync pending transactions with Cloove
              </button>
            </div>

            <h4>Deposit accounts on Cloove</h4>
            {overview.data?.depositAccounts?.error ? (
              <p className="muted">{overview.data.depositAccounts.error}</p>
            ) : depositAccounts.length === 0 ? (
              <p className="muted">No deposit accounts. Complete BVN verification on Cloove to create virtual accounts.</p>
            ) : (
              <div className="list-rows">
                {depositAccounts.map((a: any) => (
                  <div className="list-row" key={a.id || a.accountNumber}>
                    <span className="grow"><b>{a.bankName}</b><small>{a.accountName} · {a.accountNumber}</small></span>
                  </div>
                ))}
              </div>
            )}

            <h4 style={{ marginTop: 16 }}>Payout accounts on Cloove</h4>
            {overview.data?.payoutAccounts?.error ? (
              <p className="muted">{overview.data.payoutAccounts.error}</p>
            ) : payoutAccounts.length === 0 ? (
              <p className="muted">No payout accounts yet. They are created when a member saves a bank account.</p>
            ) : (
              <div className="list-rows">
                {payoutAccounts.map((a: any) => (
                  <div className="list-row" key={a.id || a.accountNumber}>
                    <span className="grow"><b>{a.bankName}</b><small>{a.accountName} · {a.accountNumber}</small></span>
                    {a.isDefault && <StatusPill value="success" label="Default" />}
                  </div>
                ))}
              </div>
            )}

            <h4 style={{ marginTop: 16 }}>Recent Cloove transactions</h4>
            {overview.data?.transactions?.error ? (
              <p className="muted">{overview.data.transactions.error}</p>
            ) : clooveTransactions.length === 0 ? (
              <p className="muted">No Cloove transactions yet.</p>
            ) : (
              <div className="list-rows">
                {clooveTransactions.map((t: any) => (
                  <div className="list-row" key={t.id || t.reference}>
                    <span className="grow">
                      <b>{t.reference || t.id}</b>
                      <small>{t.customer || t.customerEmail || '—'} · {labelize(t.type || t.category || '')} · {t.method || ''}</small>
                    </span>
                    <span style={{ textAlign: 'right' }}>
                      <b>{naira(t.amount ?? 0)}</b>
                      <small><StatusPill value={t.status} /> {t.fullDate || t.date ? dateTime(t.fullDate || t.date) : ''}</small>
                    </span>
                  </div>
                ))}
              </div>
            )}

            <h4 style={{ marginTop: 16 }}>Recent Cloove withdrawals</h4>
            {overview.data?.withdrawals?.error ? (
              <p className="muted">{overview.data.withdrawals.error}</p>
            ) : clooveWithdrawals.length === 0 ? (
              <p className="muted">No withdrawals on Cloove yet.</p>
            ) : (
              <div className="list-rows">
                {clooveWithdrawals.map((w: any) => (
                  <div className="list-row" key={w.id || w.externalReference}>
                    <span className="grow">
                      <b>{w.externalReference || w.id}</b>
                      <small>{w.createdAt ? dateTime(w.createdAt) : '—'}</small>
                    </span>
                    <span style={{ textAlign: 'right' }}>
                      <b>{naira(w.amount ?? 0)}</b>
                      <small><StatusPill value={w.status} /></small>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </Panel>
    </div>
  )
}
