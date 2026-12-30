'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Check, Copy, CreditCard, Landmark, Loader2, ShieldCheck } from 'lucide-react'
import api from '@/lib/api'
import { useApi, itemsOf } from '@/lib/hooks'
import { naira } from '@/lib/format'
import { EmptyState, PageHeader, Panel, toast } from '@/components/app-ui'
import { BalanceCard } from '@/components/money'
import { fundEscrow } from '@/components/client-pages'

type BankTransfer = {
  bankName: string
  accountNumber: string
  accountName?: string
  expiresAt?: string
  amount?: number
  fee?: number
}

type TransferInfo = {
  reference: string
  amount: number
  authorizationUrl?: string
  bankTransfer?: BankTransfer
}

export default function FundPage() {
  const wallet = useApi<any>('/payments/wallet')
  const plans = useApi<any>('/payments/plans')
  const jobs = useApi<any>('/jobs/mine', { status: 'IN_PROGRESS', limit: 50 })
  const [amount, setAmount] = useState('')
  const [busy, setBusy] = useState<'account' | 'card' | 'check' | null>(null)
  const [transfer, setTransfer] = useState<TransferInfo | null>(null)
  const [copied, setCopied] = useState(false)
  const min = plans.data?.minimumDeposit ?? 100

  const checkAmount = () => {
    const value = Number(amount)
    if (!value || value < min) {
      toast.error(`The minimum top-up is ${naira(min)}`)
      return null
    }
    return Math.round(value)
  }

  const getAccount = async (e: React.FormEvent) => {
    e.preventDefault()
    const value = checkAmount()
    if (!value) return
    setBusy('account')
    try {
      const res: any = await api.post('/payments/initialize/bank-transfer', {
        amount: value,
        callbackUrl: `${window.location.origin}/payments/callback?next=/client/payments`,
      })
      if (res.bankTransfer) {
        setTransfer({ reference: res.reference, amount: value, bankTransfer: res.bankTransfer, authorizationUrl: res.authorizationUrl })
        setCopied(false)
      } else if (res.authorizationUrl) {
        window.location.href = res.authorizationUrl
      } else {
        toast.error('Could not get an account number. Try again.')
      }
    } catch (err) {
      toast.error(err)
    }
    setBusy(null)
  }

  const payByCard = async () => {
    const value = checkAmount()
    if (!value) return
    setBusy('card')
    try {
      const res: any = await api.post('/payments/initialize', { amount: value, callbackUrl: `${window.location.origin}/payments/callback?next=/client/payments` })
      window.location.href = res.authorizationUrl
    } catch (err) {
      toast.error(err)
      setBusy(null)
    }
  }

  const checkPaid = async () => {
    if (!transfer) return
    setBusy('check')
    try {
      const res: any = await api.get(`/payments/verify/${encodeURIComponent(transfer.reference)}`)
      const status = res?.status || res?.transaction?.status
      if (status === 'SUCCESS') {
        toast.success('Wallet funded')
        setTransfer(null)
        setAmount('')
        wallet.reload()
      } else if (status === 'FAILED') {
        toast.error('This bank transfer account is no longer active. Get a new account number.')
        setTransfer(null)
      } else {
        toast.error('Payment is still pending. Send the exact amount shown, including the fee, then check again.')
      }
    } catch (err) {
      toast.error(err)
    }
    setBusy(null)
  }

  const copyAccount = async () => {
    if (!transfer?.bankTransfer) return
    try {
      await navigator.clipboard.writeText(transfer.bankTransfer.accountNumber)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Could not copy the account number')
    }
  }

  return (
    <div>
      <PageHeader title="Add funds" description="Top up your wallet, or fund escrow for a pro you’ve hired." />
      <div className="grid-2-even">
        <div className="stack">
          <BalanceCard role="client" wallet={wallet.data} minimumDeposit={min} />
          <Panel
            title={transfer ? 'Transfer to this account' : 'Add money to your wallet'}
            description={transfer ? 'Transfer the exact amount to this one-time account. We credit your wallet when the payment arrives.' : 'Enter an amount to get a bank account number for your transfer.'}
          >
            {transfer ? (
              <div className="stack">
                <div className="list-rows">
                  <div className="list-row">
                    <span className="grow"><small>Bank</small><br /><b>{transfer.bankTransfer?.bankName || 'Bank'}</b></span>
                  </div>
                  <div className="list-row">
                    <span className="grow"><small>Account number</small><br /><b style={{ fontSize: 22, letterSpacing: 1 }}>{transfer.bankTransfer?.accountNumber}</b></span>
                    <button type="button" className="btn btn-outline btn-sm" onClick={copyAccount}>
                      {copied ? <Check /> : <Copy />} {copied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  {transfer.bankTransfer?.accountName && (
                    <div className="list-row">
                      <span className="grow"><small>Account name</small><br /><b>{transfer.bankTransfer.accountName}</b></span>
                    </div>
                  )}
                  <div className="list-row">
                    <span className="grow"><small>Wallet credit</small><br /><b>{naira(transfer.amount)}</b></span>
                  </div>
                  {!!transfer.bankTransfer?.fee && (
                    <div className="list-row">
                      <span className="grow"><small>Transfer fee</small><br /><b>{naira(transfer.bankTransfer.fee)}</b></span>
                    </div>
                  )}
                  <div className="list-row">
                    <span className="grow">
                      <small>Total to pay</small><br /><b>{naira(transfer.bankTransfer?.amount ?? transfer.amount + (transfer.bankTransfer?.fee || 0))}</b>
                      <br /><small>Send this exact total, including the fee.</small>
                    </span>
                  </div>
                  {transfer.bankTransfer?.expiresAt && (
                    <div className="list-row">
                      <span className="grow"><small>Expires</small><br /><b>{new Date(transfer.bankTransfer.expiresAt).toLocaleString()}</b></span>
                    </div>
                  )}
                </div>
                <div className="chip-row">
                  <button type="button" className="btn btn-primary" onClick={checkPaid} disabled={busy === 'check'}>
                    {busy === 'check' ? <Loader2 className="spin" /> : <Landmark />} I have paid
                  </button>
                  {transfer.authorizationUrl && (
                    <button type="button" className="btn btn-outline" onClick={() => { window.location.href = transfer.authorizationUrl! }} disabled={!!busy}>
                      <CreditCard /> Pay by card instead
                    </button>
                  )}
                  <button type="button" className="btn btn-outline" onClick={() => setTransfer(null)} disabled={!!busy}>
                    Start over
                  </button>
                </div>
              </div>
            ) : (
              <form className="form-grid" onSubmit={getAccount}>
                <label className="field"><span className="field-label">Amount (₦)</span>
                  <input className="input" type="number" min={min} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={`At least ${naira(min)}`} /></label>
                <div className="chip-row">{[5000, 10000, 25000, 50000].map((v) => <button type="button" key={v} className="filter-chip" onClick={() => setAmount(String(v))}>{naira(v)}</button>)}</div>
                <div className="chip-row">
                  <button className="btn btn-primary" disabled={!!busy}>
                    {busy === 'account' ? <Loader2 className="spin" /> : <Landmark />} Get account number
                  </button>
                  <button type="button" className="btn btn-outline" onClick={payByCard} disabled={!!busy}>
                    {busy === 'card' ? <Loader2 className="spin" /> : <CreditCard />} Pay by card or USSD
                  </button>
                </div>
              </form>
            )}
          </Panel>
        </div>
        <Panel title="Fund escrow" description="Jobs in progress. Pay into escrow so your pro knows the money is there.">
          {itemsOf(jobs.data).length === 0 ? (
            <EmptyState icon={ShieldCheck} title="No jobs in progress" body={<>Hire a pro from <Link className="link-btn" href="/client/applications">Applications</Link> first.</>} />
          ) : (
            <div className="list-rows">
              {itemsOf(jobs.data).map((j: any) => (
                <div className="list-row" key={j.id}>
                  <span className="grow"><b>{j.title}</b><small>{j.hired?.map((h: any) => h.worker?.fullName).join(', ') || 'Hired'}</small></span>
                  <button className="btn btn-outline btn-sm" onClick={async () => { if (await fundEscrow(j, '/client/payments/fund')) { toast.success('Escrow funded'); wallet.reload() } }}><ShieldCheck /> Fund</button>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </div>
  )
}
