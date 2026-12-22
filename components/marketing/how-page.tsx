'use client'

import Link from 'next/link'
import { useState } from 'react'
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import {
  ArrowRight, BadgeCheck, BriefcaseBusiness, CheckCircle2, ClipboardList, Hammer, KeyRound, MailCheck, MapPin,
  MessageCircle, ShieldCheck, Star, UserPlus, Wallet,
} from 'lucide-react'
import { DualCta, MarketingFrame } from './chrome'
import { Reveal } from './motion'

type Step = { Icon: typeof UserPlus; title: string; text: string; tags: string[] }

const FLOWS: Record<'hiring' | 'working', { label: string; Icon: typeof Hammer; img: string; alt: string; steps: Step[] }> = {
  hiring: {
    label: 'For clients', Icon: BriefcaseBusiness, img: '/images/site/kitchen.jpg', alt: 'A newly fitted kitchen',
    steps: [
      { Icon: UserPlus, title: 'Create your free account', text: 'Choose “I want to hire”, add your details and confirm the 6-digit code we send to your email.', tags: ['2 minutes', 'Free forever'] },
      { Icon: ClipboardList, title: 'Post what you need', text: 'Describe the job, add photos, set a budget and pin the location. Choose standard, urgent or featured visibility.', tags: ['Photos', 'Budget', 'Location'] },
      { Icon: BadgeCheck, title: 'Compare verified pros', text: 'Applicants show up with ratings, badges, portfolios and quotes. Shortlist, chat and interview in-app.', tags: ['Shortlist', 'Chat', 'Reviews'] },
      { Icon: Wallet, title: 'Fund the job securely', text: 'Payment goes into escrow when you hire. The pro sees it’s secured; you keep control until it’s done.', tags: ['Escrow', 'Paystack'] },
      { Icon: Star, title: 'Approve, release, review', text: 'Mark the job complete to release payment, then leave an honest review for the next person.', tags: ['Release', 'Rate'] },
    ],
  },
  working: {
    label: 'For professionals', Icon: Hammer, img: '/images/worker-carpenter.jpg', alt: 'A carpenter in a workshop',
    steps: [
      { Icon: UserPlus, title: 'Create your free account', text: 'Choose “I want to find work”, then verify your email with a one-time code to activate your account.', tags: ['2 minutes', 'Free plan'] },
      { Icon: MapPin, title: 'Verify your location', text: 'Pick your state, LGA, ward and community, and confirm with GPS. It unlocks nearby jobs and lifts your trust score.', tags: ['GPS', 'Trust score'] },
      { Icon: BadgeCheck, title: 'Build a standout profile', text: 'Add skills, experience, portfolio photos and availability. Each verification adds a badge clients can see.', tags: ['Skills', 'Portfolio', 'Badges'] },
      { Icon: MessageCircle, title: 'Apply and win jobs', text: 'Get alerts for matching work, send a proposal with your price and timeline, and chat with clients.', tags: ['Alerts', 'Proposals'] },
      { Icon: Wallet, title: 'Get paid on completion', text: 'Funds are secured before you start and land in your wallet when the job is approved. Withdraw to your bank.', tags: ['Wallet', 'Withdraw'] },
    ],
  },
}

const ACCOUNT_STEPS = [
  { Icon: UserPlus, title: 'Sign up', text: 'Choose worker, client or both.' },
  { Icon: MailCheck, title: 'Verify', text: 'Enter the 6-digit code we email you.' },
  { Icon: ShieldCheck, title: 'You’re in', text: 'Land straight in your own dashboard.' },
  { Icon: KeyRound, title: 'Forgot password?', text: 'Reset any time with a one-time code.' },
]

export function HowItWorksPage() {
  const [tab, setTab] = useState<'hiring' | 'working'>('hiring')
  const flow = FLOWS[tab]

  return (
    <MarketingFrame>
      <section className="mk-page-hero">
        <div className="mk-wrap">
          <Reveal><span className="mk-kicker"><i /> How it works</span></Reveal>
          <Reveal delay={0.06}><h1 className="mk-h1">Good work. Good people. <em>No guesswork.</em></h1></Reveal>
          <Reveal delay={0.12}><p className="mk-lead">Whether you need a hand or you&apos;re the one lending it, we keep the whole process clear, safe and local.</p></Reveal>
          <Reveal delay={0.18}>
            <div className="mk-page-hero-actions">
              <LayoutGroup>
                <div className="mk-segment" role="tablist" aria-label="Choose your side">
                  {(Object.keys(FLOWS) as ('hiring' | 'working')[]).map((k) => {
                    const Icon = FLOWS[k].Icon
                    return (
                      <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} id={k}>
                        {tab === k && <motion.span layoutId="how-seg" className="pill" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                        <Icon /> {FLOWS[k].label}
                      </button>
                    )
                  })}
                </div>
              </LayoutGroup>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mk-section tight" style={{ paddingTop: 0 }}>
        <div className="mk-wrap">
          <AnimatePresence mode="wait">
            <motion.div key={tab} className="mk-steps-grid" style={{ alignItems: 'start', marginTop: 0 }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35 }}>
              <div className="mk-timeline" style={{ marginTop: 0 }}>
                {flow.steps.map((s, i) => (
                  <Reveal key={s.title} delay={i * 0.06} className="mk-tl-item">
                    <span className="mk-tl-dot"><s.Icon /></span>
                    <div className="mk-tl-card">
                      <small>Step {i + 1}</small>
                      <h3>{s.title}</h3>
                      <p>{s.text}</p>
                      <ul>{s.tags.map((t) => <li key={t}><CheckCircle2 /> {t}</li>)}</ul>
                    </div>
                  </Reveal>
                ))}
              </div>
              <div style={{ position: 'sticky', top: 100 }}>
                <div className="mk-steps-visual">
                  <img src={flow.img} alt={flow.alt} />
                  <div className="mk-float">
                    <span className="mk-float-icon solid"><CheckCircle2 /></span>
                    <span><b>{tab === 'hiring' ? 'Average time to first applicant' : 'Average payout time'}</b><small>{tab === 'hiring' ? 'Under 30 minutes in Lagos & Abuja' : 'Same day after approval'}</small></span>
                  </div>
                </div>
                <Link href={tab === 'hiring' ? '/register?as=client' : '/register?as=worker'} className="btn btn-primary btn-block" style={{ marginTop: 16 }}>
                  {tab === 'hiring' ? 'Post your first job' : 'Start your profile'} <ArrowRight />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      <section className="mk-section mk-canvas">
        <div className="mk-wrap">
          <div className="mk-head mk-center">
            <Reveal>
              <span className="mk-kicker"><i /> Your account</span>
              <h2 className="mk-h2">Secure from <span>the first tap.</span></h2>
              <p className="mk-lead">Every account is verified with a one-time code, and you land straight in the right workspace.</p>
            </Reveal>
          </div>
          <div className="mk-features">
            {ACCOUNT_STEPS.map(({ Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.06} className="mk-feature">
                <span className="mk-feature-icon"><Icon /></span>
                <h3 className="mk-h3">{title}</h3>
                <p>{text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mk-section">
        <div className="mk-wrap mk-split">
          <Reveal className="mk-split-media"><img src="/images/site/business-team.jpg" alt="Two colleagues celebrating at a desk" /></Reveal>
          <Reveal delay={0.08}>
            <span className="mk-kicker"><i /> Both sides</span>
            <h2 className="mk-h2">Hire <span>and</span> get hired.</h2>
            <p className="mk-lead">Plenty of Trovia members do both. A dual-role account gives you a worker workspace and a hiring workspace under one login.</p>
            <ul className="mk-checks">
              <li><CheckCircle2 /><span><b>One sign-in,</b> two workspaces, switch from the sidebar.</span></li>
              <li><CheckCircle2 /><span><b>Shared reputation,</b> so reviews from both sides build your trust score.</span></li>
            </ul>
            <Link href="/register?as=both" className="btn btn-primary">Create a dual account <ArrowRight /></Link>
          </Reveal>
        </div>
      </section>

      <DualCta />
    </MarketingFrame>
  )
}
