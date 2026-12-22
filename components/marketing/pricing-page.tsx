'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { ArrowRight, Check, Minus } from 'lucide-react'
import { DualCta, Faq, MarketingFrame } from './chrome'
import { Reveal } from './motion'

type Pricing = { prices: Record<string, number>; freeApplicationLimit: number; commissionRate: number; reducedCommissionRate: number; promotionPrices: Record<string, number>; promotionDays: number }

const pctOf = (r: number) => `${+(r * 100).toFixed(1)}%`

/** Plans and comparison rows built from the live prices and fees an admin sets. */
function buildPlans(x: Pricing) {
  const plans = [
    { name: 'Starter', monthly: 0, for: 'For getting started with local work.', cta: 'Start free', href: '/register', features: ['Verified profile and badges', `Apply to ${x.freeApplicationLimit} jobs each month`, 'Post jobs and hire with escrow', `${pctOf(x.commissionRate)} fee on your earnings`] },
    { name: 'Professional', monthly: x.prices.PROFESSIONAL ?? 0, for: 'For skilled pros ready to grow.', cta: 'Go Professional', href: '/register?as=worker', popular: true, features: ['Unlimited job applications', 'Listed first in worker search', `Lower ${pctOf(x.reducedCommissionRate)} fee on your earnings`, 'Everything in Starter'] },
    { name: 'Business', monthly: x.prices.BUSINESS ?? 0, for: 'For established businesses that take on lots of work.', cta: 'Choose Business', href: '/register?as=worker', features: ['Everything in Professional', 'Unlimited job applications', 'Listed first in worker search', `Lower ${pctOf(x.reducedCommissionRate)} fee on your earnings`] },
  ]
  const compare: [string, boolean | string, boolean | string, boolean | string][] = [
    ['Verified profile & badges', true, true, true],
    ['Job applications per month', String(x.freeApplicationLimit), 'Unlimited', 'Unlimited'],
    ['Post jobs', 'Unlimited', 'Unlimited', 'Unlimited'],
    ['In-app messaging', true, true, true],
    ['Escrow payment protection', true, true, true],
    ['Job alerts and saved searches', true, true, true],
    ['Listed first in worker search', false, true, true],
    ['Fee on worker earnings', pctOf(x.commissionRate), pctOf(x.reducedCommissionRate), pctOf(x.reducedCommissionRate)],
  ]
  return { plans, compare }
}

const FAQ: [string, string][] = [
  ['Can I change plans later?', 'Yes. Upgrade or downgrade any time from Subscriptions in your dashboard.'],
  ['How do I pay?', 'Subscriptions are paid securely by card, bank transfer or USSD through Paystack, or from your Trovia wallet balance.'],
  ['Is there a fee on jobs?', 'A small service fee is taken when escrow is released to the worker. Professional and Business plans pay a lower rate; see the table above for current rates.'],
  ['Can I promote a job?', 'Yes. Clients can make a job Featured, Urgent or Sponsored so it shows above others for a set number of days.'],
]

const naira = (n: number) => `₦${n.toLocaleString('en-NG')}`

export function PricingPage() {
  const [pricing, setPricing] = useState<Pricing | null>(null)
  useEffect(() => { api.get('/public/pricing').then((d) => setPricing(d as unknown as Pricing)).catch(() => {}) }, [])
  const { plans: PLANS, compare: COMPARE } = pricing ? buildPlans(pricing) : { plans: [], compare: [] }
  const promos = pricing ? Object.entries(pricing.promotionPrices || {}) : []
  const cell = (v: boolean | string) => typeof v === 'string' ? v : v ? <Check className="yes" aria-label="Included" /> : <Minus className="no" aria-label="Not included" />

  return (
    <MarketingFrame>
      <section className="mk-page-hero" style={{ paddingBottom: 24 }}>
        <div className="mk-wrap">
          <Reveal><span className="mk-kicker"><i /> Pricing</span></Reveal>
          <Reveal delay={0.06}><h1 className="mk-h1">A plan for every <em>kind of work.</em></h1></Reveal>
          <Reveal delay={0.12}><p className="mk-lead">Start free, grow at your own pace and keep more of what you earn. No surprises, just good work.</p></Reveal>
        </div>
      </section>

      <section className="mk-section tight">
        <div className="mk-wrap">
          <div className="mk-plans" style={{ marginTop: 0 }}>
            {PLANS.map((p, i) => (
              <Reveal key={p.name} delay={i * 0.08} className={`mk-plan ${p.popular ? 'popular' : ''}`}>
                {p.popular && <span className="mk-plan-tag">Most popular</span>}
                <h3>{p.name}</h3>
                <p className="mk-plan-for">{p.for}</p>
                <div className="mk-price">
                  <b>{naira(p.monthly)}</b>
                  <span>/month</span>
                </div>
                <div className="mk-price-note">{p.monthly === 0 ? 'Free forever' : 'Billed monthly'}</div>
                <ul>{p.features.map((f) => <li key={f}><Check /> {f}</li>)}</ul>
                <Link href={p.href} className={`btn btn-block ${p.popular ? 'btn-white' : 'btn-outline'}`}>{p.cta} <ArrowRight /></Link>
              </Reveal>
            ))}
          </div>

          <Reveal>
            <div className="mk-compare">
              <table>
                <thead>
                  <tr><th>Compare plans</th>{PLANS.map((p) => <th key={p.name}>{p.name}</th>)}</tr>
                </thead>
                <tbody>
                  {COMPARE.map(([label, ...vals]) => (
                    <tr key={label}><td>{label}</td>{vals.map((v, i) => <td key={i}>{cell(v)}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
        </div>
      </section>

      {promos.length > 0 && (
        <section className="mk-section tight">
          <div className="mk-wrap">
            <Reveal>
              <span className="mk-kicker"><i /> For clients</span>
              <h2 className="mk-h2">Promote a job, <span>pay once.</span></h2>
              <p className="mk-lead">Put a job above the rest for {pricing?.promotionDays} days. No subscription needed.</p>
              <div className="mk-compare" style={{ marginTop: 24 }}>
                <table>
                  <thead><tr><th>Promotion</th><th>Price</th></tr></thead>
                  <tbody>{promos.map(([k, v]) => <tr key={k}><td>{k.charAt(0) + k.slice(1).toLowerCase()}</td><td>{naira(v)}</td></tr>)}</tbody>
                </table>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      <section className="mk-section mk-canvas">
        <div className="mk-wrap mk-faq-grid">
          <Reveal>
            <span className="mk-kicker"><i /> Billing FAQ</span>
            <h2 className="mk-h2">Clear pricing, <span>clear answers.</span></h2>
            <p className="mk-lead">Questions about billing? Our help centre covers payments, refunds and payouts.</p>
          </Reveal>
          <Reveal delay={0.08}><Faq items={FAQ} /></Reveal>
        </div>
      </section>

      <DualCta />
    </MarketingFrame>
  )
}
