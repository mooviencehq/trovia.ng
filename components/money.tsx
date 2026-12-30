'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ArrowDownLeft, ArrowUpRight, Banknote, Check, CreditCard, Landmark, Loader2, Plus, Receipt, Wallet } from 'lucide-react'
import api, { errorMessage } from '@/lib/api'
import { useApi } from '@/lib/hooks'
import { date, dateTime, labelize, naira, nairaShort, pct } from '@/lib/format'
import { ResourcePage } from './resource-page'
import { DetailList, ErrorState, Loading, MetricGrid, PageHeader, Panel, StatusPill, ask, toast } from './app-ui'
import { TxAmount, txLabel } from './domain'

type Role = 'client' | 'artisan'
const BASE: Record<Role, string> = { client: '/client', artisan: '/dashboard' }

function callback(next: string) {
  return `${window.location.origin}/payments/callback?next=${encodeURIComponent(next)}`
}

/**
 * Shows a one-time bank transfer account and verifies the payment when the user says
 * they have paid. Returns true only when the payment is confirmed.
 */
async function showTransferModal(transfer: any, amount: number, creditLabel = 'Wallet credit') {
  const t = transfer.bankTransfer
  const rows: [string, string][] = [
    ['Bank', t.bankName || '—'],
    ['Account number', t.accountNumber || '—'],
  ]
  if (t.accountName) rows.push(['Account name', t.accountName])
  const credit = Number(transfer.amount) || amount || 0
  const fee = Number(t.fee) || 0
  const total = Number(t.amount) || credit + fee
  rows.push([creditLabel, naira(credit)])
  if (fee > 0) rows.push(['Transfer fee', naira(fee)])
  rows.push(['Total to pay', naira(total)])
  if (t.expiresAt) rows.push(['Expires', dateTime(t.expiresAt)])

  let verified = false
  const paid = await ask({
    title: 'Transfer to this account',
    body: (
      <div className="stack" style={{ gap: 8 }}>
        <p>Transfer the exact amount to this one-time account. We confirm your payment when it arrives.</p>
        <DetailList rows={rows} />
      </div>
    ),
    icon: Landmark,
    confirmLabel: 'I have paid',
    onSubmit: async () => {
      const res: any = await api.get(`/payments/verify/${encodeURIComponent(transfer.reference)}`)
      const status = res?.status || res?.transaction?.status
      if (status === 'SUCCESS') {
        verified = true
        return
      }
      if (status === 'FAILED') throw new Error('This account is no longer active. Start again to get a new account number.')
      throw new Error('Payment is still pending. Send the exact amount shown, including the fee, then check again.')
    },
  })
  return !!paid && verified
}

/**
 * Top-up: asks for an amount, gets a one-time bank transfer account from the payment provider,
 * and shows it so the user can transfer. The payment is confirmed by webhook or by "I have paid".
 */
export async function topUp(_next?: string, minimum = 100) {
  let transfer: any = null
  let asked = 0
  const first = await ask({
    title: 'Add money to your wallet',
    body: <p>Enter the amount. We will give you a bank account number to transfer to.</p>,
    icon: CreditCard,
    confirmLabel: 'Get account number',
    fields: [{ name: 'amount', label: 'Amount (₦)', type: 'number', required: true, min: minimum, placeholder: `At least ${naira(minimum)}` }],
    onSubmit: async (v) => {
      const amount = Number(v.amount)
      if (!amount || amount < minimum) throw new Error(`The minimum top-up is ${naira(minimum)}`)
      asked = amount
      const res: any = await api.post('/payments/initialize/bank-transfer', {
        amount: Math.round(amount),
        callbackUrl: callback('/client/payments'),
      })
      if (!res.bankTransfer && res.authorizationUrl) {
        window.location.href = res.authorizationUrl
        return
      }
      if (!res.bankTransfer) throw new Error('Could not get an account number. Try again.')
      transfer = res
    },
  })
  if (!first || !transfer) return
  if (await showTransferModal(transfer, asked)) {
    toast.success('Wallet funded')
    // Reload so the balance and transactions show the new payment.
    window.location.reload()
  }
}

export function MonthlyChart({ series, label = 'Amount' }: { series: { label: string; amount: number }[]; label?: string }) {
  if (!series?.length) return null
  return (
    <div className="chart-box">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={series} margin={{ top: 8, right: 4, left: -8, bottom: 0 }}>
          <CartesianGrid stroke="#eef3f3" vertical={false} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: '#8d8796', fontSize: 12 }} />
          <YAxis tickLine={false} axisLine={false} tick={{ fill: '#8d8796', fontSize: 11 }} tickFormatter={(v) => nairaShort(v)} width={56} />
          <Tooltip formatter={(v: any) => [naira(v), label]} contentStyle={{ borderRadius: 12, border: '1px solid #e2ebea', fontFamily: 'inherit' }} cursor={{ fill: 'rgba(0,128,128,.06)' }} />
          <Bar dataKey="amount" fill="#26a69a" radius={[6, 6, 0, 0]} maxBarSize={42} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function BalanceCard({ role, wallet, minimumDeposit }: { role: Role; wallet: any; minimumDeposit?: number }) {
  return (
    <div className="balance-card">
      <small>Available balance</small>
      <strong>{naira(wallet?.availableBalance ?? 0)}</strong>
      <span style={{ opacity: 0.85, fontSize: 13 }}>Wallet total {naira(wallet?.balance ?? 0)}</span>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button className="btn btn-white btn-sm" onClick={() => topUp(`${BASE[role]}/${role === 'client' ? 'payments' : 'earnings/summary'}`, minimumDeposit)}><Plus /> Add money</button>
        {role === 'artisan' ? (
          <Link className="btn btn-white btn-sm" href="/dashboard/earnings/withdraw"><Landmark /> Withdraw</Link>
        ) : (
          <Link className="btn btn-white btn-sm" href="/client/payments/billing"><Landmark /> Withdraw</Link>
        )}
      </div>
    </div>
  )
}

/** Worker earnings overview, or a client's spending overview. */
export function MoneyOverview({ role }: { role: Role }) {
  const summary = useApi<any>(role === 'artisan' ? '/payments/earnings' : '/payments/spending')
  const plans = useApi<any>('/payments/plans')
  const d = summary.data
  if (summary.error) return <ErrorState message={summary.error} onRetry={summary.reload} />
  const change = d && role === 'artisan' && d.lastMonth ? (d.thisMonth - d.lastMonth) / d.lastMonth : null
  return (
    <div>
      <PageHeader
        title={role === 'artisan' ? 'Earnings' : 'Payments'}
        description={role === 'artisan' ? 'What you’ve earned, what’s on the way, and your payouts.' : 'Your wallet, money held safely in escrow, and what you’ve spent.'}
        actions={<Link className="btn btn-outline" href={`${BASE[role]}/${role === 'artisan' ? 'earnings' : 'payments'}/transactions`}><Receipt /> All transactions</Link>}
      />
      <MetricGrid
        loading={!d}
        metrics={role === 'artisan' ? [
          { label: 'Earned this month', value: naira(d?.thisMonth), hint: change === null ? 'From completed jobs' : `${change >= 0 ? '+' : ''}${pct(change)} vs last month`, icon: ArrowDownLeft },
          { label: 'Lifetime earnings', value: nairaShort(d?.lifetime), hint: 'After platform fees', icon: Banknote },
          { label: 'On the way', value: naira(d?.pendingInEscrow), hint: 'Held in escrow for active jobs', icon: Wallet },
          { label: 'Withdrawn', value: nairaShort(d?.withdrawn), hint: `Fee on your plan: ${pct(d?.commissionRate)}`, icon: Landmark },
        ] : [
          { label: 'Spent this month', value: naira(d?.thisMonth), hint: 'Escrow, plans and promotions', icon: ArrowUpRight },
          { label: 'Lifetime spend', value: nairaShort(d?.lifetime), icon: Banknote },
          { label: 'In escrow', value: naira(d?.inEscrow), hint: 'Released when you confirm work', icon: Wallet },
          { label: 'Refunded', value: nairaShort(d?.refunded), icon: ArrowDownLeft },
        ]}
      />
      <div className="grid-2" style={{ marginTop: 16 }}>
        <Panel title={role === 'artisan' ? 'Earnings by month' : 'Spending by month'} description="Last 6 months">
          {d ? <MonthlyChart series={d.series} label={role === 'artisan' ? 'Earned' : 'Spent'} /> : <Loading rows={3} />}
        </Panel>
        <div className="stack">
          <BalanceCard role={role} wallet={d?.wallet} minimumDeposit={plans.data?.minimumDeposit} />
          {role === 'artisan' && d?.plan && (
            <Panel title="Your plan" description={d.plan === 'FREE' ? `Upgrade to cut your fee to ${pct(plans.data?.reducedCommissionRate)} and apply without limits.` : 'Thanks for being a subscriber.'}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <StatusPill value={d.plan === 'FREE' ? 'neutral' : 'ACTIVE'} label={labelize(d.plan)} />
                <Link className="btn btn-outline btn-sm" href="/dashboard/earnings/subscriptions">{d.plan === 'FREE' ? 'See plans' : 'Manage'}</Link>
              </div>
            </Panel>
          )}
        </div>
      </div>
      <div style={{ marginTop: 16 }}>
        <TransactionsTable role={role} compact />
      </div>
    </div>
  )
}

export function TransactionsTable({ role, compact }: { role: Role; compact?: boolean }) {
  return (
    <ResourcePage
      header={!compact}
      title="Transactions"
      description="Every naira in and out of your Trovia wallet."
      endpoint="/payments/transactions"
      search={false}
      pageSize={compact ? 8 : 20}
      filters={[
        { label: 'All', params: {} },
        ...(role === 'artisan'
          ? [{ label: 'Earnings', params: { type: 'ESCROW_RELEASE' } }, { label: 'Withdrawals', params: { type: 'WITHDRAWAL' } }]
          : [{ label: 'Escrow', params: { type: 'ESCROW_DEPOSIT' } }, { label: 'Refunds', params: { type: 'REFUND' } }, { label: 'Promotions', params: { type: 'FEATURED_LISTING' } }]),
        { label: 'Top-ups', params: { type: 'DEPOSIT' } },
        { label: 'Plans', params: { type: 'SUBSCRIPTION' } },
        { label: 'Pending', params: { status: 'PENDING' } },
      ]}
      emptyIcon={Receipt}
      emptyTitle="No transactions yet"
      columns={[
        { label: 'Description', primary: true, render: (t: any) => <span className="cell-title"><b>{txLabel(t.type)}</b><small>{t.job?.title || t.reference}</small></span> },
        { label: 'Amount', render: (t: any) => <TxAmount tx={t} /> },
        { label: 'Status', render: (t: any) => <StatusPill value={t.status} /> },
        { label: 'Method', desktopOnly: true, render: (t: any) => labelize(t.metadata?.source || t.provider) },
        { label: 'Date', render: (t: any) => dateTime(t.createdAt) },
      ]}
      detail={(t: any) => [
        ['Type', txLabel(t.type)],
        ['Amount', <TxAmount key="a" tx={t} />],
        ['Status', <StatusPill key="s" value={t.status} />],
        ['Reference', <span key="r" className="mono">{t.reference}</span>],
        ['Job', t.job?.title || '—'],
        ['Method', labelize(t.metadata?.source || t.provider)],
        ['Date', dateTime(t.createdAt)],
      ]}
    />
  )
}

/** Bank account on file plus the withdrawal form. */
export function WithdrawPanel() {
  const summary = useApi<any>('/payments/wallet')
  const plans = useApi<any>('/payments/plans')
  const banks = useApi<any[]>('/payments/banks')
  const [bank, setBank] = useState({ bankCode: '', accountNumber: '' })
  const [saving, setSaving] = useState(false)
  const [resolving, setResolving] = useState(false)
  const [resolved, setResolved] = useState<{ accountName: string; accountNumber: string } | null>(null)
  const [resolveError, setResolveError] = useState('')
  const [amount, setAmount] = useState('')
  const [sending, setSending] = useState(false)
  const wallet = summary.data?.wallet || summary.data
  const hasBankAccount = !!(wallet?.payoutAccountId || wallet?.recipientCode)

  useEffect(() => {
    if (wallet?.bankCode) setBank({ bankCode: wallet.bankCode, accountNumber: wallet.accountNumber || '' })
  }, [wallet?.bankCode, wallet?.accountNumber])

  // Look up the account name as soon as the bank and 10-digit account number are entered.
  useEffect(() => {
    setResolved(null)
    setResolveError('')
    if (!bank.bankCode || !/^\d{10}$/.test(bank.accountNumber)) {
      setResolving(false)
      return
    }
    let active = true
    setResolving(true)
    const timer = setTimeout(async () => {
      try {
        const res: any = await api.post('/payments/bank-account/resolve', bank)
        if (!active) return
        setResolved({ accountName: res.accountName, accountNumber: res.accountNumber || bank.accountNumber })
      } catch (err) {
        if (!active) return
        setResolveError(errorMessage(err))
      } finally {
        if (active) setResolving(false)
      }
    }, 400)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [bank.bankCode, bank.accountNumber])

  const saveBank = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^\d{10}$/.test(bank.accountNumber)) return toast.error('Enter your 10-digit NUBAN account number')
    setSaving(true)
    try {
      const res: any = await api.patch('/payments/bank-account', bank)
      toast.success(`Saved — ${res.accountName}`)
      summary.reload()
    } catch (err) {
      toast.error(err)
    } finally {
      setSaving(false)
    }
  }

  const withdraw = async (e: React.FormEvent) => {
    e.preventDefault()
    const value = Number(amount)
    const min = plans.data?.minimumWithdrawal ?? 1000
    if (!value || value < min) return toast.error(`The minimum withdrawal is ${naira(min)}`)
    const ok = await ask({ title: `Withdraw ${naira(value)}?`, body: <p>To {wallet?.accountName} · {wallet?.accountNumber}. Transfers usually arrive within minutes.</p>, confirmLabel: 'Withdraw', icon: Landmark })
    if (!ok) return
    setSending(true)
    try {
      await api.post('/payments/withdraw', { amount: value })
      toast.success('Withdrawal on its way')
      setAmount('')
      summary.reload()
    } catch (err) {
      toast.error(err)
    } finally {
      setSending(false)
    }
  }

  const cardEnabled = plans.data?.cardPaymentsEnabled !== false
  if (summary.loading && !summary.data) return <Loading />
  if (!cardEnabled) {
    return (
      <Panel title="Withdraw" description={`Available: ${naira(wallet?.availableBalance ?? 0)}`}>
        <p className="muted" style={{ margin: 0 }}>Bank payouts are not available yet. Your balance stays safe in your wallet until payouts are enabled.</p>
      </Panel>
    )
  }
  const bankName = wallet?.bankName || (banks.data || []).find((b: any) => String(b.code) === String(wallet?.bankCode))?.name
  const savedMatches = !!wallet?.accountName && bank.bankCode === wallet.bankCode && bank.accountNumber === wallet.accountNumber
  const shownName = resolved?.accountName || (savedMatches ? wallet.accountName : '')
  return (
    <div className="grid-2-even">
      <Panel title="Withdraw" description={`Available: ${naira(wallet?.availableBalance ?? 0)}`}>
        {!hasBankAccount ? (
          <p className="muted" style={{ margin: 0 }}>Add your bank account first, then you can withdraw.</p>
        ) : (
          <form className="form-grid" onSubmit={withdraw}>
            <label className="field"><span className="field-label">Amount (₦)</span>
              <input className="input" type="number" min={plans.data?.minimumWithdrawal ?? 1000} max={wallet?.availableBalance} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={`Minimum ${naira(plans.data?.minimumWithdrawal ?? 1000)}`} />
            </label>
            <div className="chip-row">
              {[0.25, 0.5, 1].map((f) => (
                <button type="button" key={f} className="filter-chip" onClick={() => setAmount(String(Math.floor((wallet?.availableBalance || 0) * f)))}>{f === 1 ? 'All' : `${f * 100}%`}</button>
              ))}
            </div>
            <DetailList rows={[['To', `${bankName || 'Bank'} · ${wallet.accountNumber}`], ['Account name', wallet.accountName]]} />
            <button className="btn btn-primary" disabled={sending || !amount}>{sending ? <Loader2 className="spin" /> : <Landmark />} Withdraw</button>
          </form>
        )}
      </Panel>
      <Panel title="Bank account" description="Payouts go to this account. We confirm the name with your bank.">
        <form className="form-grid" onSubmit={saveBank}>
          <label className="field"><span className="field-label">Bank</span>
            <select className="input" value={bank.bankCode} onChange={(e) => setBank({ ...bank, bankCode: e.target.value })} required>
              <option value="">{banks.loading ? 'Loading banks…' : 'Select your bank'}</option>
              {(banks.data || []).map((b: any) => <option key={`${b.code}-${b.id ?? b.name}`} value={b.code}>{b.name}</option>)}
            </select>
            {banks.error && <span className="field-error">{banks.error}</span>}
          </label>
          <label className="field"><span className="field-label">Account number</span>
            <input className="input" inputMode="numeric" maxLength={10} value={bank.accountNumber} onChange={(e) => setBank({ ...bank, accountNumber: e.target.value.replace(/\D/g, '') })} placeholder="10-digit NUBAN" required />
          </label>
          {resolving ? (
            <p className="field-hint"><Loader2 className="spin" size={13} style={{ verticalAlign: '-2px' }} /> Checking account name…</p>
          ) : shownName ? (
            <p className="field-hint"><Check size={13} style={{ verticalAlign: '-2px', color: 'var(--success)' }} /> {shownName}</p>
          ) : resolveError ? (
            <p className="field-error">{resolveError}</p>
          ) : null}
          <button className="btn btn-outline" disabled={saving || resolving || !shownName}>{saving ? <Loader2 className="spin" /> : <Check />} {hasBankAccount ? 'Update account' : 'Save account'}</button>
        </form>
      </Panel>
    </div>
  )
}

const PLAN_COPY: Record<string, { name: string; features: string[] }> = {
  FREE: { name: 'Free', features: ['Profile and job matching', 'Limited applications each month', 'Standard platform fee'] },
  PROFESSIONAL: { name: 'Professional', features: ['Unlimited applications', 'Listed first in worker search'] },
  BUSINESS: { name: 'Business', features: ['Everything in Professional', 'Listed first in worker search'] },
}

export function PlansPanel({ role }: { role: Role }) {
  const plans = useApi<any>('/payments/plans')
  const history = useApi<any[]>('/payments/subscriptions')
  const wallet = useApi<any>('/payments/wallet')

  if (plans.loading && !plans.data) return <Loading />
  if (plans.error) return <ErrorState message={plans.error} onRetry={plans.reload} />
  const current = plans.data?.current
  const cardEnabled = plans.data?.cardPaymentsEnabled !== false
  const choose = async (plan: string, price: number) => {
    const balance = (wallet.data?.wallet || wallet.data)?.availableBalance ?? 0
    let transfer: any = null
    const out = await ask({
      title: `Upgrade to ${PLAN_COPY[plan].name}`,
      body: <p>{naira(price)} for 30 days. {current?.plan === plan ? 'Renewing adds 30 days to your current plan.' : ''}</p>,
      icon: CreditCard,
      confirmLabel: 'Pay now',
      fields: [{ name: 'source', label: 'Pay with', type: 'select', required: true, defaultValue: balance >= price ? 'wallet' : (cardEnabled ? 'card' : 'wallet'), options: cardEnabled ? [
        { value: 'card', label: 'Direct bank transfer' },
        { value: 'wallet', label: `Wallet balance (${naira(balance)})` },
      ] : [
        { value: 'wallet', label: `Wallet balance (${naira(balance)})` },
      ] }],
      onSubmit: async (v) => {
        const res: any = await api.post('/payments/subscriptions', { plan, source: v.source, callbackUrl: callback(`${BASE[role]}/${role === 'client' ? 'payments' : 'earnings'}/subscriptions`) })
        if (res.bankTransfer) {
          transfer = res
          return
        }
        // Fallback for providers that have no in-app bank transfer account.
        if (res.authorizationUrl) {
          window.location.href = res.authorizationUrl
          await new Promise(() => {})
        }
      },
    })
    if (!out) return
    if (transfer) {
      const paid = await showTransferModal(transfer, price, 'Plan price')
      if (!paid) return
    }
    toast.success(`You’re on ${PLAN_COPY[plan].name}`)
    plans.reload(); history.reload(); wallet.reload()
  }
  return (
    <div className="stack">
      <PageHeader title="Subscription" description={current ? `You’re on ${labelize(current.plan)} until ${date(current.endsAt)}.` : `You’re on the Free plan. Platform fee ${pct(plans.data?.commissionRate)}, ${plans.data?.freeApplicationLimit} applications a month.`} />
      <div className="plan-grid">
        {(plans.data?.plans || []).map((p: any) => {
          const isCurrent = (current?.plan || 'FREE') === p.plan
          return (
            <div className="plan-card" key={p.plan} data-current={isCurrent}>
              <h3>{PLAN_COPY[p.plan]?.name || labelize(p.plan)}</h3>
              <span className="plan-price">{p.price ? naira(p.price) : 'Free'}{p.price ? <small> / month</small> : null}</span>
              <ul>
                {(PLAN_COPY[p.plan]?.features || []).map((f) => <li key={f}>{f}</li>)}
                {p.plan === 'FREE' && <li>{plans.data?.freeApplicationLimit} applications a month · {pct(plans.data?.commissionRate)} fee</li>}
                {p.plan !== 'FREE' && <li>{pct(plans.data?.reducedCommissionRate)} platform fee</li>}
              </ul>
              {p.plan === 'FREE' ? (
                isCurrent ? <StatusPill value="ACTIVE" label="Current plan" /> : <small className="muted">You return to Free when a paid plan ends.</small>
              ) : (
                <button className={`btn ${isCurrent ? 'btn-outline' : 'btn-primary'}`} onClick={() => choose(p.plan, p.price)}>{isCurrent ? 'Renew' : 'Upgrade'}</button>
              )}
            </div>
          )
        })}
      </div>
      <Panel title="Billing history">
        {history.loading && !history.data ? <Loading rows={2} /> : !history.data?.length ? <p className="muted" style={{ margin: 0 }}>No subscriptions yet.</p> : (
          <div className="list-rows">
            {history.data.map((s: any) => (
              <div className="list-row" key={s.id}>
                <span className="grow"><b>{labelize(s.plan)}</b><small>{s.startsAt ? `${date(s.startsAt)} – ${date(s.endsAt)}` : date(s.createdAt)}</small></span>
                <span className="amount">{naira(s.amount)}</span>
                <StatusPill value={s.status} />
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  )
}

export function errorText(e: unknown) { return errorMessage(e) }
