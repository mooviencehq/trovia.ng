'use client'

import { useState } from 'react'
import Link from 'next/link'
import { CreditCard, Loader2, ShieldCheck } from 'lucide-react'
import api from '@/lib/api'
import { useApi, itemsOf } from '@/lib/hooks'
import { naira } from '@/lib/format'
import { EmptyState, PageHeader, Panel, toast } from '@/components/app-ui'
import { BalanceCard } from '@/components/money'
import { fundEscrow } from '@/components/client-pages'

export default function FundPage() {
  const wallet = useApi<any>('/payments/wallet')
  const plans = useApi<any>('/payments/plans')
  const jobs = useApi<any>('/jobs/mine', { status: 'IN_PROGRESS', limit: 50 })
  const [amount, setAmount] = useState('')
  const [busy, setBusy] = useState(false)
  const min = plans.data?.minimumDeposit ?? 100

  const pay = async (e: React.FormEvent) => {
    e.preventDefault()
    const value = Number(amount)
    if (!value || value < min) return toast.error(`The minimum top-up is ${naira(min)}`)
    setBusy(true)
    try {
      const res: any = await api.post('/payments/initialize', { amount: Math.round(value), callbackUrl: `${window.location.origin}/payments/callback?next=/client/payments` })
      window.location.href = res.authorizationUrl
    } catch (err) {
      toast.error(err)
      setBusy(false)
    }
  }

  return (
    <div>
      <PageHeader title="Add funds" description="Top up your wallet, or fund escrow for a pro you’ve hired." />
      <div className="grid-2-even">
        <div className="stack">
          <BalanceCard role="client" wallet={wallet.data} minimumDeposit={min} />
          <Panel title="Top up your wallet" description="Card, bank transfer or USSD on our secure checkout.">
            <form className="form-grid" onSubmit={pay}>
              <label className="field"><span className="field-label">Amount (₦)</span>
                <input className="input" type="number" min={min} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={`At least ${naira(min)}`} /></label>
              <div className="chip-row">{[5000, 10000, 25000, 50000].map((v) => <button type="button" key={v} className="filter-chip" onClick={() => setAmount(String(v))}>{naira(v)}</button>)}</div>
              <button className="btn btn-primary" disabled={busy}>{busy ? <Loader2 className="spin" /> : <CreditCard />} Continue to payment</button>
            </form>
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
